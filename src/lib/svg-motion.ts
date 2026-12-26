import gsap from "gsap";

export interface NormalizedSvg {
  viewBox: string;
  innerHtml: string;
}

export interface ParseSvgOptions {
  /** Strictly opt-in (MotionStageSection only): splits compound `<path>` into hole-preserving glyph clusters. */
  splitCompoundPaths?: boolean;
}

export interface SvgDrawOptions {
  startTime?: number;
  strokeColor?: string;
  duration?: number;
  stagger?: number;
  maxSpread?: number;
  fillDuration?: number;
  strokeWidth?: number;
  ease?: string;
  sortSpatial?: boolean;
}

export interface SvgDrawTiming {
  fillStartTime: number;
  endTime: number;
}

const ALLOWED_TAGS = new Set([
  "svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon",
  "defs", "lineargradient", "radialgradient", "stop", "clippath", "mask", "title", "desc",
]);

const ALLOWED_ATTRS = new Set([
  "viewbox", "width", "height", "xmlns", "d", "cx", "cy", "r", "rx", "ry", "fx", "fy",
  "x", "y", "x1", "y1", "x2", "y2", "points", "fill", "fill-opacity", "fill-rule", "clip-rule",
  "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit",
  "stroke-dasharray", "stroke-dashoffset", "stroke-opacity", "opacity", "transform", "id",
  "offset", "stop-color", "stop-opacity", "gradientunits", "gradienttransform", "spreadmethod",
  "clip-path", "mask", "preserveaspectratio", "vector-effect", "shape-rendering", "class",
]);

const STYLE_PROMOTE = new Set([
  "fill", "fill-opacity", "fill-rule", "clip-rule",
  "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-opacity", "opacity",
]);
const URL_ATTRS = new Set(["fill", "stroke", "clip-path", "mask"]);
const NON_DRAWABLE = "defs, clipPath, mask, symbol, pattern";

// Bounded cache to prevent redundant DOMParser + compound-path work across re-renders
const PARSE_CACHE = new Map<string, NormalizedSvg | null>();
const MAX_CACHE = 64;

function isSafeAttrValue(attr: string, raw: string): boolean {
  const v = raw.trim();
  const l = v.toLowerCase();
  if (l.includes("javascript:") || l.includes("vbscript:") || l.includes("data:") || l.includes("expression(")) {
    return false;
  }
  if (l.includes("url(")) {
    return URL_ATTRS.has(attr) && /^url\(\s*#[A-Za-z0-9_-]+\s*\)$/i.test(v);
  }
  return true;
}

export function sanitizeSvgMarkup(raw: string): string {
  if (!raw || typeof raw !== "string") return "";

  if (typeof DOMParser !== "undefined" && typeof XMLSerializer !== "undefined") {
    const doc = new DOMParser().parseFromString(raw, "image/svg+xml");
    const root = doc.documentElement;
    if (doc.querySelector("parsererror") || !root || root.tagName.toLowerCase() !== "svg") return "";

    for (const el of Array.from(root.querySelectorAll("*"))) {
      if (!ALLOWED_TAGS.has(el.tagName.toLowerCase())) el.remove();
    }

    for (const el of [root, ...Array.from(root.querySelectorAll("*"))]) {
      const style = el.getAttribute("style");
      if (style) {
        for (const decl of style.split(";")) {
          const i = decl.indexOf(":");
          if (i === -1) continue;
          const prop = decl.slice(0, i).trim().toLowerCase();
          const val = decl.slice(i + 1).trim();
          if (STYLE_PROMOTE.has(prop) && val && !el.hasAttribute(prop) && isSafeAttrValue(prop, val)) {
            el.setAttribute(prop, val);
          }
        }
      }
      for (const attr of Array.from(el.attributes)) {
        const lower = attr.name.toLowerCase();
        if (!ALLOWED_ATTRS.has(lower) || !isSafeAttrValue(lower, attr.value)) {
          el.removeAttribute(attr.name);
        }
      }
    }

    return new XMLSerializer().serializeToString(root);
  }

  return raw
    .replace(/<(script|iframe|object|embed|foreignObject|style|animate|animateTransform|set|a|use|image|feImage)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|iframe|object|embed|foreignObject|style|animate|animateTransform|set|a|use|image|feImage)\b[^>]*\/?>/gi, "")
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(javascript|vbscript|data)\s*:/gi, "");
}

function getInheritedAttr(el: Element, root: Element, prop: string): string | null {
  for (let curr: Element | null = el; curr; curr = curr === root ? null : curr.parentElement) {
    const val = curr.getAttribute(prop)?.trim();
    if (val && val.toLowerCase() !== "inherit") return val;
  }
  return null;
}

/* --- Compact, spec-compliant compound SVG path decomposer (hole-preserving) --- */

interface SubpathInfo {
  d: string;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  area: number;
  index: number;
}

const ARG_COUNTS: Record<string, number> = {
  M: 2, m: 2, L: 2, l: 2, H: 1, h: 1, V: 1, v: 1,
  C: 6, c: 6, S: 4, s: 4, Q: 4, q: 4, T: 2, t: 2, A: 7, a: 7, Z: 0, z: 0,
};
const NUM_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/;

function fmt(n: number): string {
  const r = Math.round(n * 1000) / 1000;
  return Object.is(r, -0) ? "0" : String(r);
}

function clusterCompoundPath(d: string): string[] | null {
  const len = d.length;
  let pos = 0;
  const skip = () => {
    while (pos < len) {
      const c = d.charCodeAt(pos);
      if (c === 32 || c === 9 || c === 10 || c === 13 || c === 44) pos++;
      else break;
    }
  };
  const readNum = (): number | null => {
    skip();
    const m = NUM_RE.exec(d.slice(pos));
    if (!m) return null;
    pos += m[0].length;
    return parseFloat(m[0]);
  };
  const readFlag = (): number | null => {
    skip();
    const ch = d[pos];
    if (ch !== "0" && ch !== "1") return null;
    pos++;
    return ch === "1" ? 1 : 0;
  };

  const subpaths: SubpathInfo[] = [];
  let cx = 0, cy = 0, sx = 0, sy = 0;
  let parts: string[] = [];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  const pt = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  const flush = () => {
    if (!parts.length || !Number.isFinite(minX)) return;
    subpaths.push({
      d: parts.join(" "),
      minX, minY, maxX, maxY,
      area: Math.max(0, maxX - minX) * Math.max(0, maxY - minY),
      index: subpaths.length,
    });
    parts = [];
    minX = Infinity; minY = Infinity; maxX = -Infinity; maxY = -Infinity;
  };

  let cmd = "";
  while (pos < len) {
    skip();
    if (pos >= len) break;
    const ch = d[pos];
    if ((ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z")) {
      if (!(ch in ARG_COUNTS)) return null;
      cmd = ch;
      pos++;
    } else if (!cmd) {
      return null;
    }

    const nArgs = ARG_COUNTS[cmd];
    if (nArgs === 0) {
      parts.push(cmd);
      cx = sx; cy = sy;
      cmd = "";
      continue;
    }

    const segStart = pos;
    const args: number[] = [];
    const isArc = cmd === "A" || cmd === "a";
    while (pos < len) {
      skip();
      if (pos >= len) break;
      const pk = d[pos];
      if ((pk >= "A" && pk <= "Z") || (pk >= "a" && pk <= "z")) break;
      for (let i = 0; i < nArgs; i++) {
        const v = isArc && (i === 3 || i === 4) ? readFlag() : readNum();
        if (v === null || !Number.isFinite(v)) return null;
        args.push(v);
      }
    }
    if (!args.length) return null;

    if (cmd === "M" || cmd === "m") {
      flush();
      const rel = cmd === "m";
      cx = rel ? cx + args[0] : args[0];
      cy = rel ? cy + args[1] : args[1];
      sx = cx; sy = cy;
      pt(cx, cy);
      if (args.length === 2) {
        parts.push(`M${fmt(cx)} ${fmt(cy)}`);
      } else {
        const rest: string[] = [];
        for (let i = 2; i < args.length; i += 2) {
          cx = rel ? cx + args[i] : args[i];
          cy = rel ? cy + args[i + 1] : args[i + 1];
          pt(cx, cy);
          rest.push(`${fmt(args[i])} ${fmt(args[i + 1])}`);
        }
        parts.push(`M${fmt(sx)} ${fmt(sy)} ${rel ? "l" : "L"}${rest.join(" ")}`);
      }
      continue;
    }

    parts.push(`${cmd}${d.slice(segStart, pos).trim()}`);
    const rel = cmd >= "a";
    const up = cmd.toUpperCase();
    for (let i = 0; i < args.length; i += nArgs) {
      if (up === "H") { cx = rel ? cx + args[i] : args[i]; pt(cx, cy); }
      else if (up === "V") { cy = rel ? cy + args[i] : args[i]; pt(cx, cy); }
      else if (up === "A") { cx = rel ? cx + args[i + 5] : args[i + 5]; cy = rel ? cy + args[i + 6] : args[i + 6]; pt(cx, cy); }
      else {
        for (let k = 0; k < nArgs - 2; k += 2) {
          pt(rel ? cx + args[i + k] : args[i + k], rel ? cy + args[i + k + 1] : args[i + k + 1]);
        }
        cx = rel ? cx + args[i + nArgs - 2] : args[i + nArgs - 2];
        cy = rel ? cy + args[i + nArgs - 1] : args[i + nArgs - 1];
        pt(cx, cy);
      }
    }
  }
  flush();
  if (subpaths.length <= 1) return null;

  // Group counter-holes into their tightest enclosing outer contour
  const clusters: { outer: SubpathInfo; members: SubpathInfo[] }[] = [];
  for (const sp of [...subpaths].sort((a, b) => b.area - a.area)) {
    let host: { outer: SubpathInfo; members: SubpathInfo[] } | null = null;
    for (const c of clusters) {
      if (c.outer.area <= sp.area * 1.02) continue;
      const ex = Math.max(0.5, (c.outer.maxX - c.outer.minX) * 0.005);
      const ey = Math.max(0.5, (c.outer.maxY - c.outer.minY) * 0.005);
      const inside =
        (sp.minX >= c.outer.minX - ex && sp.maxX <= c.outer.maxX + ex &&
         sp.minY >= c.outer.minY - ey && sp.maxY <= c.outer.maxY + ey) ||
        (sp.area > 0 &&
          (Math.max(0, Math.min(sp.maxX, c.outer.maxX) - Math.max(sp.minX, c.outer.minX)) *
           Math.max(0, Math.min(sp.maxY, c.outer.maxY) - Math.max(sp.minY, c.outer.minY))) /
            sp.area >= 0.92);
      if (inside && (!host || c.outer.area < host.outer.area)) host = c;
    }
    if (host) host.members.push(sp);
    else clusters.push({ outer: sp, members: [sp] });
  }

  if (clusters.length <= 1 || clusters.length > 72) return null;
  return clusters.map((c) => c.members.sort((a, b) => a.index - b.index).map((m) => m.d).join(" "));
}

export function parseAndNormalizeSvg(
  raw: string,
  monochromeColor?: string,
  options: ParseSvgOptions = {}
): NormalizedSvg | null {
  if (typeof window === "undefined" || typeof DOMParser === "undefined") return null;

  const split = Boolean(options.splitCompoundPaths);
  const cacheKey = `${monochromeColor ?? ""}|${split ? 1 : 0}|${raw}`;
  if (PARSE_CACHE.has(cacheKey)) return PARSE_CACHE.get(cacheKey) ?? null;

  const sanitized = sanitizeSvgMarkup(raw);
  const doc = sanitized ? new DOMParser().parseFromString(sanitized, "image/svg+xml") : null;
  const svgEl = doc && !doc.querySelector("parsererror") ? doc.querySelector("svg") : null;
  if (!svgEl || !doc) return null;

  let viewBox = svgEl.getAttribute("viewBox")?.trim() ?? "";
  if (!viewBox) {
    const w = parseFloat(svgEl.getAttribute("width") ?? "");
    const h = parseFloat(svgEl.getAttribute("height") ?? "");
    viewBox = Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0 ? `0 0 ${w} ${h}` : "0 0 64 64";
  }

  if (split) {
    for (const pathEl of Array.from(svgEl.querySelectorAll("path"))) {
      if (pathEl.closest(NON_DRAWABLE)) continue;
      const clusters = clusterCompoundPath(pathEl.getAttribute("d") ?? "");
      if (!clusters || !pathEl.parentNode) continue;
      const frag = doc.createDocumentFragment();
      for (const d of clusters) {
        const clone = pathEl.cloneNode(false) as Element;
        clone.removeAttribute("id");
        clone.setAttribute("d", d);
        frag.appendChild(clone);
      }
      pathEl.parentNode.replaceChild(frag, pathEl);
    }
  }

  svgEl.querySelectorAll("path, circle, rect, line, polyline, polygon, ellipse").forEach((shape) => {
    if (shape.closest(NON_DRAWABLE)) return;
    shape.classList.add("draw-part");

    const rawFill = getInheritedAttr(shape, svgEl, "fill");
    const rawStroke = getInheritedAttr(shape, svgEl, "stroke");
    const hasStroke = Boolean(rawStroke && rawStroke.toLowerCase() !== "none");
    const hasFill = rawFill !== null ? rawFill.toLowerCase() !== "none" : !hasStroke;

    if (hasFill) shape.setAttribute("data-has-fill", "true");
    else shape.removeAttribute("data-has-fill");
    if (hasStroke) shape.setAttribute("data-has-stroke", "true");
    else shape.removeAttribute("data-has-stroke");

    const fo = getInheritedAttr(shape, svgEl, "fill-opacity");
    const so = getInheritedAttr(shape, svgEl, "stroke-opacity");
    const op = shape.getAttribute("opacity")?.trim();
    if (fo) shape.setAttribute("data-orig-fill-opacity", fo);
    if (so) shape.setAttribute("data-orig-stroke-opacity", so);
    if (op) shape.setAttribute("data-orig-opacity", op);

    if (monochromeColor) {
      shape.setAttribute("fill", hasFill ? monochromeColor : "none");
      if (hasStroke) shape.setAttribute("stroke", monochromeColor);
    }
  });

  if (monochromeColor) {
    svgEl.querySelectorAll("g").forEach((g) => {
      if (g.closest(NON_DRAWABLE)) return;
      if (g.hasAttribute("fill") && g.getAttribute("fill") !== "none") g.setAttribute("fill", monochromeColor);
      if (g.hasAttribute("stroke") && g.getAttribute("stroke") !== "none") g.setAttribute("stroke", monochromeColor);
    });
  }

  const result: NormalizedSvg = { viewBox, innerHtml: svgEl.innerHTML };
  if (PARSE_CACHE.size >= MAX_CACHE) PARSE_CACHE.clear();
  PARSE_CACHE.set(cacheKey, result);
  return result;
}

export function sortSvgPartsSpatially<T extends SVGElement>(parts: T[]): T[] {
  if (parts.length <= 1) return parts;
  let maxH = 0;
  const items: { el: T; cx: number; cy: number; h: number; idx: number }[] = [];
  for (let i = 0; i < parts.length; i++) {
    try {
      const b = (parts[i] as unknown as SVGGraphicsElement).getBBox();
      if (b.height > maxH) maxH = b.height;
      items.push({ el: parts[i], cx: b.x + b.width * 0.5, cy: b.y + b.height * 0.5, h: b.height, idx: i });
    } catch {
      return parts;
    }
  }
  if (maxH <= 0) return parts;
  const subThresh = maxH * 0.24;
  return items
    .sort((a, b) => {
      const tier = (a.h < subThresh ? 1 : 0) - (b.h < subThresh ? 1 : 0);
      if (tier !== 0) return tier;
      if (Math.abs(a.cx - b.cx) > maxH * 0.04) return a.cx - b.cx;
      if (Math.abs(a.cy - b.cy) > maxH * 0.04) return a.cy - b.cy;
      return a.idx - b.idx;
    })
    .map((m) => m.el);
}

function origOp(el: Element, attr: string): number {
  const n = parseFloat(el.getAttribute(attr) ?? "");
  return Number.isFinite(n) ? n : 1;
}

function measureLen(el: SVGGeometryElement): number {
  try {
    const l = el.getTotalLength();
    return Number.isFinite(l) && l > 0 ? Math.max(16, Math.ceil(l) + 2) : 180;
  } catch {
    return 180;
  }
}

export function resetSvgDrawState(container: Element) {
  container.querySelectorAll<SVGGeometryElement>(".draw-part").forEach((el) => {
    gsap.killTweensOf(el);
    if (el.getAttribute("data-temp-stroke") === "true") {
      el.removeAttribute("stroke");
      el.removeAttribute("stroke-width");
      el.removeAttribute("stroke-linecap");
      el.removeAttribute("stroke-linejoin");
      el.removeAttribute("vector-effect");
      el.removeAttribute("data-temp-stroke");
    }
    el.removeAttribute("data-svg-origin");
    gsap.set(el, {
      strokeDasharray: "none",
      strokeDashoffset: 0,
      fillOpacity: origOp(el, "data-orig-fill-opacity"),
      strokeOpacity: origOp(el, "data-orig-stroke-opacity"),
      opacity: origOp(el, "data-orig-opacity"),
      x: 0, y: 0, scale: 1, rotation: 0,
      clearProps: "transform,filter,clipPath,willChange",
    });
  });

  container.querySelectorAll<SVGElement>(".brand-dot").forEach((dot) => {
    gsap.killTweensOf(dot);
    gsap.set(dot, { scale: 1, opacity: 1, x: 0, y: 0, clearProps: "filter,willChange" });
  });

  container.querySelectorAll<HTMLElement | SVGImageElement>("img, image").forEach((node) => {
    gsap.killTweensOf(node);
    gsap.set(node, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scale: 1, clearProps: "filter,willChange" });
  });
}

export function animateSvgDraw(
  tl: gsap.core.Timeline,
  container: Element,
  options: SvgDrawOptions = {}
): SvgDrawTiming {
  const {
    startTime = 0,
    strokeColor = "#FFFFFF",
    duration = 1.4,
    stagger = 0.075,
    maxSpread = 0.78,
    fillDuration = 0.58,
    strokeWidth = 1.35,
    ease = "power3.inOut",
    sortSpatial = true,
  } = options;

  const rawParts = Array.from(container.querySelectorAll<SVGGeometryElement>(".draw-part"));
  if (!rawParts.length) {
    const rasters = Array.from(container.querySelectorAll<HTMLElement | SVGImageElement>("img, image"));
    if (rasters.length) {
      const dur = Math.max(1.2, duration);
      gsap.set(rasters, { clipPath: "inset(0% 100% 0% 0%)", opacity: 0.94, scale: 0.96, transformOrigin: "center center" });
      tl.to(rasters, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scale: 1, duration: dur, ease: "expo.out", clearProps: "clipPath" }, startTime);
      return { fillStartTime: startTime + dur * 0.55, endTime: startTime + dur };
    }
    return { fillStartTime: startTime, endTime: startTime };
  }

  const parts = sortSpatial ? sortSvgPartsSpatially(rawParts) : rawParts;
  const lengths = parts.map(measureLen);
  const median = [...lengths].sort((a, b) => a - b)[Math.floor(lengths.length / 2)] || 180;
  const spread = parts.length > 1 ? Math.min(maxSpread, stagger * (parts.length - 1)) : 0;

  let firstFill = Infinity;
  let lastEnd = startTime;

  parts.forEach((el, i) => {
    const len = lengths[i];
    const partDur = Number((duration * Math.max(0.72, Math.min(1.22, Math.sqrt(len / median)))).toFixed(3));
    const t = parts.length > 1 ? i / (parts.length - 1) : 0;
    const partStart = startTime + (1 - Math.pow(1 - t, 1.35)) * spread;

    const hasFill = el.getAttribute("data-has-fill") === "true";
    const hasStroke = el.getAttribute("data-has-stroke") === "true";
    const origFill = origOp(el, "data-orig-fill-opacity");
    const origStroke = origOp(el, "data-orig-stroke-opacity");

    if (hasFill && !hasStroke) {
      el.setAttribute("stroke", strokeColor);
      el.setAttribute("stroke-width", String(strokeWidth));
      el.setAttribute("stroke-linecap", "round");
      el.setAttribute("stroke-linejoin", "round");
      el.setAttribute("vector-effect", "non-scaling-stroke");
      el.setAttribute("data-temp-stroke", "true");
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, strokeOpacity: 0.94, fillOpacity: 0 });
      const fillAt = partStart + partDur * 0.58;
      tl.to(el, { strokeDashoffset: 0, duration: partDur, ease }, partStart)
        .to(el, { fillOpacity: origFill, strokeOpacity: 0, duration: fillDuration, ease: "power2.out" }, fillAt);
      firstFill = Math.min(firstFill, fillAt);
      lastEnd = Math.max(lastEnd, partStart + partDur, fillAt + fillDuration);
    } else if (hasFill && hasStroke) {
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, strokeOpacity: origStroke, fillOpacity: 0 });
      const fillAt = partStart + partDur * 0.62;
      tl.to(el, { strokeDashoffset: 0, duration: partDur, ease }, partStart)
        .to(el, { fillOpacity: origFill, duration: fillDuration, ease: "power2.out" }, fillAt);
      firstFill = Math.min(firstFill, fillAt);
      lastEnd = Math.max(lastEnd, fillAt + fillDuration);
    } else {
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, strokeOpacity: origStroke });
      tl.to(el, { strokeDashoffset: 0, duration: partDur, ease }, partStart);
      firstFill = Math.min(firstFill, partStart + partDur * 0.72);
      lastEnd = Math.max(lastEnd, partStart + partDur);
    }
  });

  return {
    fillStartTime: Number.isFinite(firstFill) ? firstFill : startTime + duration * 0.6,
    endTime: lastEnd,
  };
}
