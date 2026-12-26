import gsap from "gsap";

export interface NormalizedSvg {
  viewBox: string;
  innerHtml: string;
}

export interface ParseSvgOptions {
  /**
   * When true, intelligently decomposes single compound `<path>` elements into
   * individual hole-preserving glyph/shape `<path>` clusters so vector motions
   * (`draw`, `orbit`) can choreograph emblems and letters independently.
   */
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

const ALLOWED_SVG_TAGS = new Set([
  "svg",
  "g",
  "path",
  "circle",
  "ellipse",
  "rect",
  "line",
  "polyline",
  "polygon",
  "defs",
  "lineargradient",
  "radialgradient",
  "stop",
  "clippath",
  "mask",
  "title",
  "desc",
]);

const ALLOWED_SVG_ATTRS = new Set([
  "viewbox",
  "width",
  "height",
  "xmlns",
  "d",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "fx",
  "fy",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "points",
  "fill",
  "fill-opacity",
  "fill-rule",
  "clip-rule",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-opacity",
  "opacity",
  "transform",
  "id",
  "offset",
  "stop-color",
  "stop-opacity",
  "gradientunits",
  "gradienttransform",
  "spreadmethod",
  "clip-path",
  "mask",
  "preserveaspectratio",
  "vector-effect",
  "shape-rendering",
  "class",
]);

const PROMOTABLE_STYLE_PROPS = new Set([
  "fill",
  "fill-opacity",
  "fill-rule",
  "clip-rule",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-opacity",
  "opacity",
]);

const URL_REFERENCE_ATTRS = new Set(["fill", "stroke", "clip-path", "mask"]);

const NON_DRAWABLE_ANCESTOR_SELECTOR = "defs, clipPath, mask, symbol, pattern";

function isSafeSvgAttrValue(attrName: string, rawValue: string): boolean {
  const value = rawValue.trim();
  const lower = value.toLowerCase();

  if (
    lower.includes("javascript:") ||
    lower.includes("vbscript:") ||
    lower.includes("data:") ||
    lower.includes("expression(")
  ) {
    return false;
  }

  if (lower.includes("url(")) {
    if (!URL_REFERENCE_ATTRS.has(attrName)) {
      return false;
    }
    // Allow only local fragment references like url(#grad-1)
    if (!/^url\(\s*#[A-Za-z0-9_-]+\s*\)$/i.test(value)) {
      return false;
    }
  }

  return true;
}

/**
 * Safely extracts known SVG presentation properties from an inline `style`
 * attribute before stripping `style` for XSS hygiene (preserves Figma/Illustrator
 * exports that encode `fill`/`stroke` inline).
 */
function promoteSafeInlineStyles(el: Element) {
  const style = el.getAttribute("style");
  if (!style) return;

  const declarations = style.split(";");
  for (const decl of declarations) {
    const colonIdx = decl.indexOf(":");
    if (colonIdx === -1) continue;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();
    if (!prop || !val || !PROMOTABLE_STYLE_PROPS.has(prop)) continue;
    if (!el.hasAttribute(prop) && isSafeSvgAttrValue(prop, val)) {
      el.setAttribute(prop, val);
    }
  }
}

export function sanitizeSvgMarkup(raw: string): string {
  if (!raw || typeof raw !== "string") return "";

  if (typeof DOMParser !== "undefined" && typeof XMLSerializer !== "undefined") {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, "image/svg+xml");

    if (doc.querySelector("parsererror")) {
      return "";
    }

    const root = doc.documentElement;
    if (!root || root.tagName.toLowerCase() !== "svg") {
      return "";
    }

    const allElements = Array.from(root.querySelectorAll("*"));
    for (const el of allElements) {
      if (!ALLOWED_SVG_TAGS.has(el.tagName.toLowerCase())) {
        el.remove();
      }
    }

    const surviving = [root, ...Array.from(root.querySelectorAll("*"))];
    for (const el of surviving) {
      promoteSafeInlineStyles(el);
      for (const attr of Array.from(el.attributes)) {
        const lowerName = attr.name.toLowerCase();
        if (
          !ALLOWED_SVG_ATTRS.has(lowerName) ||
          !isSafeSvgAttrValue(lowerName, attr.value)
        ) {
          el.removeAttribute(attr.name);
        }
      }
    }

    return new XMLSerializer().serializeToString(root);
  }

  // Fallback for non-DOM environments
  return raw
    .replace(
      /<(script|iframe|object|embed|foreignObject|style|animate|animateTransform|set|a|use|image|feImage)\b[\s\S]*?<\/\1>/gi,
      ""
    )
    .replace(
      /<(script|iframe|object|embed|foreignObject|style|animate|animateTransform|set|a|use|image|feImage)\b[^>]*\/?>/gi,
      ""
    )
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(javascript|vbscript|data)\s*:/gi, "");
}

function getEffectiveStyleValue(el: Element, prop: string): string | null {
  const attr = el.getAttribute(prop);
  if (attr) return attr.trim();
  const style = el.getAttribute("style");
  if (!style) return null;
  const regex = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, "i");
  const match = style.match(regex);
  return match ? match[1].trim() : null;
}

/**
 * Walks up `<g>` ancestors up to `<svg>` so inherited `fill`, `stroke`, or
 * `fill-rule` attributes on wrapper groups are respected accurately.
 */
function getInheritedStyleValue(
  el: Element,
  svgRoot: Element,
  prop: string
): string | null {
  let curr: Element | null = el;
  while (curr) {
    const val = getEffectiveStyleValue(curr, prop);
    if (val !== null && val.toLowerCase() !== "inherit") {
      return val;
    }
    if (curr === svgRoot) break;
    curr = curr.parentElement;
  }
  return null;
}

function stripStyleProp(el: Element, prop: string) {
  const style = el.getAttribute("style");
  if (!style) return;
  const cleaned = style
    .split(";")
    .map((part) => part.trim())
    .filter(
      (part) => part && !part.toLowerCase().startsWith(`${prop.toLowerCase()}:`)
    )
    .join("; ");
  if (cleaned) {
    el.setAttribute("style", cleaned);
  } else {
    el.removeAttribute("style");
  }
}

/* ============================================================================
 * Spec-Compliant SVG Compound Path Decomposer (Hole-Preserving Glyph Clusters)
 * ============================================================================
 * Real client logos exported from Illustrator/Corel (e.g. SUBBA, Boreal, Clean)
 * frequently pack an entire emblem + wordmark into 1-2 giant compound `<path>`
 * nodes. Splitting subpaths naively breaks counter-holes (`O`, `B`, `A`, `R`).
 *
 * This decomposer:
 *  1. Tokenizes SVG path commands (including compact arc flags & implicit `l`).
 *  2. Converts each subpath's leading relative `m` to absolute `M` while keeping
 *     the rest of its segments verbatim (zero floating-point curve drift).
 *  3. Computes each subpath's tight bounding box.
 *  4. Groups inner counter-hole subpaths back into their enclosing outer contour
 *     cluster so `fill-rule` (`nonzero` / `evenodd`) renders pixel-identically.
 * ========================================================================== */

interface ParsedSubpath {
  d: string;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  area: number;
  index: number;
}

const CMD_ARG_COUNTS: Record<string, number> = {
  M: 2,
  m: 2,
  L: 2,
  l: 2,
  H: 1,
  h: 1,
  V: 1,
  v: 1,
  C: 6,
  c: 6,
  S: 4,
  s: 4,
  Q: 4,
  q: 4,
  T: 2,
  t: 2,
  A: 7,
  a: 7,
  Z: 0,
  z: 0,
};

const NUM_REGEX = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/;

function formatNum(n: number): string {
  const rounded = Math.round(n * 1000) / 1000;
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

function splitPathIntoSubpaths(d: string): ParsedSubpath[] {
  const len = d.length;
  let pos = 0;

  const skipSeparators = () => {
    while (pos < len) {
      const ch = d.charCodeAt(pos);
      if (ch === 32 || ch === 9 || ch === 10 || ch === 13 || ch === 44) {
        pos++;
      } else {
        break;
      }
    }
  };

  const readNumber = (): number | null => {
    skipSeparators();
    if (pos >= len) return null;
    const match = NUM_REGEX.exec(d.slice(pos));
    if (!match) return null;
    pos += match[0].length;
    return parseFloat(match[0]);
  };

  const readFlag = (): number | null => {
    skipSeparators();
    if (pos >= len) return null;
    const ch = d[pos];
    if (ch === "0" || ch === "1") {
      pos++;
      return ch === "1" ? 1 : 0;
    }
    return null;
  };

  interface RawCmd {
    cmd: string;
    args: number[];
    rawSegment: string;
  }

  const commands: RawCmd[] = [];
  let activeCmd = "";

  while (pos < len) {
    skipSeparators();
    if (pos >= len) break;

    const ch = d[pos];
    if ((ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z")) {
      if (!(ch in CMD_ARG_COUNTS)) return [];
      activeCmd = ch;
      pos++;
    } else if (!activeCmd) {
      return [];
    }

    const argCount = CMD_ARG_COUNTS[activeCmd];
    if (argCount === 0) {
      commands.push({ cmd: activeCmd, args: [], rawSegment: activeCmd });
      activeCmd = "";
      continue;
    }

    const segStart = pos;
    const args: number[] = [];
    let isArc = activeCmd === "A" || activeCmd === "a";

    // Consume all repeated parameter tuples for this command
    while (true) {
      skipSeparators();
      if (pos >= len) break;
      const peek = d[pos];
      if ((peek >= "A" && peek <= "Z") || (peek >= "a" && peek <= "z")) {
        break;
      }

      const tupleStartPos = pos;
      let ok = true;
      for (let i = 0; i < argCount; i++) {
        const val =
          isArc && (i === 3 || i === 4) ? readFlag() : readNumber();
        if (val === null || !Number.isFinite(val)) {
          ok = false;
          break;
        }
        args.push(val);
      }
      if (!ok) {
        pos = tupleStartPos;
        return [];
      }
    }

    if (args.length === 0) {
      return [];
    }

    commands.push({
      cmd: activeCmd,
      args,
      rawSegment: `${activeCmd}${d.slice(segStart, pos).trim()}`,
    });
    isArc = false;
  }

  // Group commands into subpaths & compute accurate bounds
  const subpaths: ParsedSubpath[] = [];
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;

  let parts: string[] = [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const includePt = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };

  const flushSubpath = () => {
    if (parts.length === 0 || !Number.isFinite(minX)) return;
    const w = Math.max(0, maxX - minX);
    const h = Math.max(0, maxY - minY);
    subpaths.push({
      d: parts.join(" "),
      minX,
      minY,
      maxX,
      maxY,
      area: w * h,
      index: subpaths.length,
    });
    parts = [];
    minX = Infinity;
    minY = Infinity;
    maxX = -Infinity;
    maxY = -Infinity;
  };

  for (const { cmd, args, rawSegment } of commands) {
    if (cmd === "M" || cmd === "m") {
      flushSubpath();
      const isRel = cmd === "m";
      const x0 = isRel ? cx + args[0] : args[0];
      const y0 = isRel ? cy + args[1] : args[1];
      cx = x0;
      cy = y0;
      sx = x0;
      sy = y0;
      includePt(cx, cy);

      if (args.length === 2) {
        parts.push(`M${formatNum(x0)} ${formatNum(y0)}`);
      } else {
        const rest: string[] = [];
        for (let i = 2; i < args.length; i += 2) {
          const nx = isRel ? cx + args[i] : args[i];
          const ny = isRel ? cy + args[i + 1] : args[i + 1];
          cx = nx;
          cy = ny;
          includePt(cx, cy);
          rest.push(`${formatNum(args[i])} ${formatNum(args[i + 1])}`);
        }
        parts.push(
          `M${formatNum(x0)} ${formatNum(y0)} ${isRel ? "l" : "L"}${rest.join(" ")}`
        );
      }
      continue;
    }

    // Keep original command verbatim for lossless curve fidelity
    parts.push(rawSegment);

    switch (cmd) {
      case "L":
        for (let i = 0; i < args.length; i += 2) {
          cx = args[i];
          cy = args[i + 1];
          includePt(cx, cy);
        }
        break;
      case "l":
        for (let i = 0; i < args.length; i += 2) {
          cx += args[i];
          cy += args[i + 1];
          includePt(cx, cy);
        }
        break;
      case "H":
        for (let i = 0; i < args.length; i++) {
          cx = args[i];
          includePt(cx, cy);
        }
        break;
      case "h":
        for (let i = 0; i < args.length; i++) {
          cx += args[i];
          includePt(cx, cy);
        }
        break;
      case "V":
        for (let i = 0; i < args.length; i++) {
          cy = args[i];
          includePt(cx, cy);
        }
        break;
      case "v":
        for (let i = 0; i < args.length; i++) {
          cy += args[i];
          includePt(cx, cy);
        }
        break;
      case "C":
        for (let i = 0; i < args.length; i += 6) {
          includePt(args[i], args[i + 1]);
          includePt(args[i + 2], args[i + 3]);
          cx = args[i + 4];
          cy = args[i + 5];
          includePt(cx, cy);
        }
        break;
      case "c":
        for (let i = 0; i < args.length; i += 6) {
          includePt(cx + args[i], cy + args[i + 1]);
          includePt(cx + args[i + 2], cy + args[i + 3]);
          cx += args[i + 4];
          cy += args[i + 5];
          includePt(cx, cy);
        }
        break;
      case "S":
        for (let i = 0; i < args.length; i += 4) {
          includePt(args[i], args[i + 1]);
          cx = args[i + 2];
          cy = args[i + 3];
          includePt(cx, cy);
        }
        break;
      case "s":
        for (let i = 0; i < args.length; i += 4) {
          includePt(cx + args[i], cy + args[i + 1]);
          cx += args[i + 2];
          cy += args[i + 3];
          includePt(cx, cy);
        }
        break;
      case "Q":
        for (let i = 0; i < args.length; i += 4) {
          includePt(args[i], args[i + 1]);
          cx = args[i + 2];
          cy = args[i + 3];
          includePt(cx, cy);
        }
        break;
      case "q":
        for (let i = 0; i < args.length; i += 4) {
          includePt(cx + args[i], cy + args[i + 1]);
          cx += args[i + 2];
          cy += args[i + 3];
          includePt(cx, cy);
        }
        break;
      case "T":
        for (let i = 0; i < args.length; i += 2) {
          cx = args[i];
          cy = args[i + 1];
          includePt(cx, cy);
        }
        break;
      case "t":
        for (let i = 0; i < args.length; i += 2) {
          cx += args[i];
          cy += args[i + 1];
          includePt(cx, cy);
        }
        break;
      case "A":
        for (let i = 0; i < args.length; i += 7) {
          cx = args[i + 5];
          cy = args[i + 6];
          includePt(cx, cy);
        }
        break;
      case "a":
        for (let i = 0; i < args.length; i += 7) {
          cx += args[i + 5];
          cy += args[i + 6];
          includePt(cx, cy);
        }
        break;
      case "Z":
      case "z":
        cx = sx;
        cy = sy;
        break;
    }
  }

  flushSubpath();
  return subpaths;
}

function isSubpathContained(inner: ParsedSubpath, outer: ParsedSubpath): boolean {
  const outerW = outer.maxX - outer.minX;
  const outerH = outer.maxY - outer.minY;
  const epsX = Math.max(0.5, outerW * 0.005);
  const epsY = Math.max(0.5, outerH * 0.005);

  if (
    inner.minX >= outer.minX - epsX &&
    inner.maxX <= outer.maxX + epsX &&
    inner.minY >= outer.minY - epsY &&
    inner.maxY <= outer.maxY + epsY
  ) {
    return true;
  }

  // Fallback: >= 92% area overlap inside outer bbox catches tight tangents
  if (inner.area <= 0) return false;
  const ox = Math.max(
    0,
    Math.min(inner.maxX, outer.maxX) - Math.max(inner.minX, outer.minX)
  );
  const oy = Math.max(
    0,
    Math.min(inner.maxY, outer.maxY) - Math.max(inner.minY, outer.minY)
  );
  return (ox * oy) / inner.area >= 0.92;
}

function clusterCompoundPath(d: string): string[] | null {
  const subpaths = splitPathIntoSubpaths(d);
  if (subpaths.length <= 1) return null;

  // Sort largest area first so enclosing contours always precede counter holes
  const byAreaDesc = [...subpaths].sort((a, b) => b.area - a.area);
  const clusters: { outer: ParsedSubpath; members: ParsedSubpath[] }[] = [];

  for (const sp of byAreaDesc) {
    // Find tightest (smallest area) existing outer contour that contains `sp`
    let bestHost: { outer: ParsedSubpath; members: ParsedSubpath[] } | null = null;
    for (const cluster of clusters) {
      if (
        cluster.outer.area > sp.area * 1.02 &&
        isSubpathContained(sp, cluster.outer)
      ) {
        if (!bestHost || cluster.outer.area < bestHost.outer.area) {
          bestHost = cluster;
        }
      }
    }

    if (bestHost) {
      bestHost.members.push(sp);
    } else {
      clusters.push({ outer: sp, members: [sp] });
    }
  }

  // Only split if it actually produces multiple distinct clusters and stays lean
  if (clusters.length <= 1 || clusters.length > 72) {
    return null;
  }

  // Preserve original subpath order within each cluster
  return clusters.map((c) =>
    c.members
      .sort((a, b) => a.index - b.index)
      .map((m) => m.d)
      .join(" ")
  );
}

function decomposeCompoundPathsInSvg(doc: Document, svgEl: SVGSVGElement) {
  const candidatePaths = Array.from(svgEl.querySelectorAll("path"));
  for (const pathEl of candidatePaths) {
    if (pathEl.closest(NON_DRAWABLE_ANCESTOR_SELECTOR)) continue;
    const d = pathEl.getAttribute("d");
    if (!d) continue;

    const clusters = clusterCompoundPath(d);
    if (!clusters) continue;

    const parent = pathEl.parentNode;
    if (!parent) continue;

    const frag = doc.createDocumentFragment();
    for (const clusterD of clusters) {
      const clone = pathEl.cloneNode(false) as Element;
      clone.removeAttribute("id");
      clone.setAttribute("d", clusterD);
      frag.appendChild(clone);
    }
    parent.replaceChild(frag, pathEl);
  }
}

export function parseAndNormalizeSvg(
  raw: string,
  monochromeColor?: string,
  options: ParseSvgOptions = {}
): NormalizedSvg | null {
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return null;
  }

  const sanitized = sanitizeSvgMarkup(raw);
  if (!sanitized) return null;

  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitized, "image/svg+xml");

  if (doc.querySelector("parsererror")) {
    return null;
  }

  const svgEl = doc.querySelector("svg");
  if (!svgEl) return null;

  let viewBox = svgEl.getAttribute("viewBox")?.trim() ?? "";
  if (!viewBox) {
    const w = parseFloat(svgEl.getAttribute("width") ?? "");
    const h = parseFloat(svgEl.getAttribute("height") ?? "");
    if (Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0) {
      viewBox = `0 0 ${w} ${h}`;
    } else {
      viewBox = "0 0 64 64";
    }
  }

  if (options.splitCompoundPaths) {
    decomposeCompoundPathsInSvg(doc, svgEl);
  }

  const shapes = svgEl.querySelectorAll(
    "path, circle, rect, line, polyline, polygon, ellipse"
  );

  shapes.forEach((shape) => {
    // Never mark or recolor geometry inside <defs>, <clipPath>, <mask>, etc.
    if (shape.closest(NON_DRAWABLE_ANCESTOR_SELECTOR)) {
      return;
    }

    shape.classList.add("draw-part");

    const rawFill = getInheritedStyleValue(shape, svgEl, "fill");
    const rawStroke = getInheritedStyleValue(shape, svgEl, "stroke");
    const rawFillOpacity = getInheritedStyleValue(shape, svgEl, "fill-opacity");
    const rawStrokeOpacity = getInheritedStyleValue(
      shape,
      svgEl,
      "stroke-opacity"
    );
    const rawOpacity = getEffectiveStyleValue(shape, "opacity");

    const hasStroke = Boolean(rawStroke && rawStroke.toLowerCase() !== "none");
    // In SVG, omitted fill defaults to black unless explicitly set to "none"
    const hasFill =
      rawFill !== null ? rawFill.toLowerCase() !== "none" : !hasStroke;

    if (hasFill) {
      shape.setAttribute("data-has-fill", "true");
    } else {
      shape.removeAttribute("data-has-fill");
    }

    if (hasStroke) {
      shape.setAttribute("data-has-stroke", "true");
    } else {
      shape.removeAttribute("data-has-stroke");
    }

    if (rawFillOpacity) {
      shape.setAttribute("data-orig-fill-opacity", rawFillOpacity);
    }
    if (rawStrokeOpacity) {
      shape.setAttribute("data-orig-stroke-opacity", rawStrokeOpacity);
    }
    if (rawOpacity) {
      shape.setAttribute("data-orig-opacity", rawOpacity);
    }

    if (monochromeColor) {
      stripStyleProp(shape, "fill");
      stripStyleProp(shape, "stroke");

      if (hasFill) {
        shape.setAttribute("fill", monochromeColor);
      } else {
        shape.setAttribute("fill", "none");
      }

      if (hasStroke) {
        shape.setAttribute("stroke", monochromeColor);
      }
    }
  });

  // When applying monochromeColor, ensure wrapper <g> tags don't leak stale fills
  if (monochromeColor) {
    svgEl.querySelectorAll("g").forEach((group) => {
      if (group.closest(NON_DRAWABLE_ANCESTOR_SELECTOR)) return;
      if (group.hasAttribute("fill") && group.getAttribute("fill") !== "none") {
        group.setAttribute("fill", monochromeColor);
      }
      if (
        group.hasAttribute("stroke") &&
        group.getAttribute("stroke") !== "none"
      ) {
        group.setAttribute("stroke", monochromeColor);
      }
    });
  }

  return {
    viewBox,
    innerHtml: svgEl.innerHTML,
  };
}

/**
 * Orders SVG geometry parts in natural visual reading order:
 * Primary hero shapes (emblem + primary wordmark, taller glyphs) sweep left-to-right
 * first, followed by secondary smaller sub-descriptors (e.g. "MARKETING",
 * "AGÊNCIA DE VIAGENS") left-to-right.
 */
export function sortSvgPartsSpatially<T extends SVGElement>(parts: T[]): T[] {
  if (parts.length <= 1) return parts;

  interface MeasuredPart {
    el: T;
    x: number;
    y: number;
    w: number;
    h: number;
    cx: number;
    cy: number;
    domIndex: number;
  }

  const measured: MeasuredPart[] = [];
  let maxHeight = 0;

  for (let i = 0; i < parts.length; i++) {
    const el = parts[i];
    try {
      const box = (el as unknown as SVGGraphicsElement).getBBox();
      if (box.height > maxHeight) maxHeight = box.height;
      measured.push({
        el,
        x: box.x,
        y: box.y,
        w: box.width,
        h: box.height,
        cx: box.x + box.width * 0.5,
        cy: box.y + box.height * 0.5,
        domIndex: i,
      });
    } catch {
      return parts;
    }
  }

  if (maxHeight <= 0) return parts;

  // Separate primary shapes (emblem / main wordmark) from small subtitle glyphs
  const subtitleHeightThreshold = maxHeight * 0.24;

  measured.sort((a, b) => {
    const aIsSub = a.h < subtitleHeightThreshold ? 1 : 0;
    const bIsSub = b.h < subtitleHeightThreshold ? 1 : 0;
    if (aIsSub !== bIsSub) return aIsSub - bIsSub;

    // Within same tier, sort smoothly left-to-right with slight vertical tie-break
    const dx = a.cx - b.cx;
    if (Math.abs(dx) > maxHeight * 0.04) return dx;
    const dy = a.cy - b.cy;
    if (Math.abs(dy) > maxHeight * 0.04) return dy;
    return a.domIndex - b.domIndex;
  });

  return measured.map((m) => m.el);
}

function getOrigOpacityAttr(el: Element, attr: string): number {
  const raw = el.getAttribute(attr);
  if (!raw) return 1;
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 1;
}

function cleanupTempStroke(el: Element) {
  if (el.getAttribute("data-temp-stroke") === "true") {
    el.removeAttribute("stroke");
    el.removeAttribute("stroke-width");
    el.removeAttribute("stroke-linecap");
    el.removeAttribute("stroke-linejoin");
    el.removeAttribute("vector-effect");
    el.removeAttribute("data-temp-stroke");
  }
  el.removeAttribute("data-svg-origin");
}

export function resetSvgDrawState(container: Element) {
  const parts = Array.from(
    container.querySelectorAll<SVGGeometryElement>(".draw-part")
  );

  parts.forEach((el) => {
    gsap.killTweensOf(el);
    cleanupTempStroke(el);
    gsap.set(el, {
      strokeDasharray: "none",
      strokeDashoffset: 0,
      fillOpacity: getOrigOpacityAttr(el, "data-orig-fill-opacity"),
      strokeOpacity: getOrigOpacityAttr(el, "data-orig-stroke-opacity"),
      opacity: getOrigOpacityAttr(el, "data-orig-opacity"),
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      clearProps: "transform,filter,clipPath,willChange",
    });
  });

  const dots = Array.from(container.querySelectorAll<SVGElement>(".brand-dot"));
  dots.forEach((dot) => {
    gsap.killTweensOf(dot);
    gsap.set(dot, {
      scale: 1,
      opacity: 1,
      x: 0,
      y: 0,
      clearProps: "filter,willChange",
    });
  });

  const rasterNodes = Array.from(
    container.querySelectorAll<HTMLElement | SVGImageElement>("img, image")
  );
  rasterNodes.forEach((node) => {
    gsap.killTweensOf(node);
    gsap.set(node, {
      clipPath: "inset(0% 0% 0% 0%)",
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      clearProps: "filter,willChange",
    });
  });
}

function measurePathLength(el: SVGGeometryElement): number {
  try {
    const len = el.getTotalLength();
    return Number.isFinite(len) && len > 0 ? Math.max(16, Math.ceil(len) + 2) : 180;
  } catch {
    return 180;
  }
}

export function animateSvgDraw(
  tl: gsap.core.Timeline,
  container: Element,
  options: SvgDrawOptions = {}
): SvgDrawTiming {
  const {
    startTime = 0,
    strokeColor = "#FFFFFF",
    duration = 1.45,
    stagger = 0.08,
    maxSpread = 0.85,
    fillDuration = 0.62,
    strokeWidth = 1.35,
    ease = "power3.inOut",
    sortSpatial = true,
  } = options;

  const rawParts = Array.from(
    container.querySelectorAll<SVGGeometryElement>(".draw-part")
  );

  if (rawParts.length === 0) {
    // Fallback for PNG/WebP custom logos: crisp directional clip-path reveal
    const rasterNodes = Array.from(
      container.querySelectorAll<HTMLElement | SVGImageElement>("img, image")
    );
    if (rasterNodes.length > 0) {
      const revealDur = Math.max(1.25, duration);
      gsap.set(rasterNodes, {
        clipPath: "inset(0% 100% 0% 0%)",
        opacity: 0.94,
        scale: 0.96,
        transformOrigin: "center center",
      });
      tl.to(
        rasterNodes,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          scale: 1,
          duration: revealDur,
          ease: "expo.out",
          clearProps: "clipPath",
        },
        startTime
      );
      return {
        fillStartTime: startTime + revealDur * 0.55,
        endTime: startTime + revealDur,
      };
    }
    return { fillStartTime: startTime, endTime: startTime };
  }

  const parts = sortSpatial ? sortSvgPartsSpatially(rawParts) : rawParts;

  const strokeOnlyParts: SVGGeometryElement[] = [];
  const hybridParts: SVGGeometryElement[] = [];
  const fillOnlyParts: SVGGeometryElement[] = [];

  parts.forEach((el) => {
    const hasFill = el.getAttribute("data-has-fill") === "true";
    const hasStroke = el.getAttribute("data-has-stroke") === "true";
    if (hasFill && hasStroke) {
      hybridParts.push(el);
    } else if (hasFill && !hasStroke) {
      fillOnlyParts.push(el);
    } else {
      strokeOnlyParts.push(el);
    }
  });

  // Compute non-uniform wave delays (organic deceleration — never metronomic)
  const computeOrganicOffsets = (count: number): number[] => {
    if (count <= 1) return [0];
    const totalSpread = Math.min(maxSpread, stagger * (count - 1));
    const offsets: number[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      // Slight ease-out curve on stagger offsets so early strokes lead gracefully
      const curved = 1 - Math.pow(1 - t, 1.35);
      offsets.push(curved * totalSpread);
    }
    return offsets;
  };

  // Adaptive per-part duration weighted softly by path perimeter
  const computeAdaptiveDurations = (list: SVGGeometryElement[]): number[] => {
    const lengths = list.map(measurePathLength);
    const sorted = [...lengths].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)] || 180;

    return lengths.map((len) => {
      const ratio = Math.sqrt(len / median);
      const clamped = Math.max(0.72, Math.min(1.22, ratio));
      return Number((duration * clamped).toFixed(3));
    });
  };

  let earliestFillStart = Infinity;
  let latestEnd = startTime;

  // 1. Pure stroked paths (e.g. SymbolPrimitives)
  if (strokeOnlyParts.length > 0) {
    const offsets = computeOrganicOffsets(strokeOnlyParts.length);
    const durs = computeAdaptiveDurations(strokeOnlyParts);

    strokeOnlyParts.forEach((el, i) => {
      const len = measurePathLength(el);
      const origStrokeOpacity = getOrigOpacityAttr(
        el,
        "data-orig-stroke-opacity"
      );
      gsap.set(el, {
        strokeDasharray: len,
        strokeDashoffset: len,
        strokeOpacity: origStrokeOpacity,
      });

      const partStart = startTime + offsets[i];
      const partDur = durs[i];
      tl.to(
        el,
        {
          strokeDashoffset: 0,
          duration: partDur,
          ease,
        },
        partStart
      );

      earliestFillStart = Math.min(
        earliestFillStart,
        partStart + partDur * 0.72
      );
      latestEnd = Math.max(latestEnd, partStart + partDur);
    });
  }

  // 2. Hybrid paths (both native stroke and fill)
  if (hybridParts.length > 0) {
    const offsets = computeOrganicOffsets(hybridParts.length);
    const durs = computeAdaptiveDurations(hybridParts);

    hybridParts.forEach((el, i) => {
      const len = measurePathLength(el);
      const origFillOpacity = getOrigOpacityAttr(el, "data-orig-fill-opacity");
      const origStrokeOpacity = getOrigOpacityAttr(
        el,
        "data-orig-stroke-opacity"
      );

      gsap.set(el, {
        strokeDasharray: len,
        strokeDashoffset: len,
        strokeOpacity: origStrokeOpacity,
        fillOpacity: 0,
      });

      const partStart = startTime + offsets[i];
      const partDur = durs[i];
      const fillAt = partStart + partDur * 0.62;

      tl.to(
        el,
        {
          strokeDashoffset: 0,
          duration: partDur,
          ease,
        },
        partStart
      ).to(
        el,
        {
          fillOpacity: origFillOpacity,
          duration: fillDuration,
          ease: "power2.out",
        },
        fillAt
      );

      earliestFillStart = Math.min(earliestFillStart, fillAt);
      latestEnd = Math.max(latestEnd, fillAt + fillDuration);
    });
  }

  // 3. Fill-only paths (client vector logos: surgical hairline draft -> silky fill crossfade)
  if (fillOnlyParts.length > 0) {
    const offsets = computeOrganicOffsets(fillOnlyParts.length);
    const durs = computeAdaptiveDurations(fillOnlyParts);

    fillOnlyParts.forEach((el, i) => {
      const len = measurePathLength(el);
      const origFillOpacity = getOrigOpacityAttr(el, "data-orig-fill-opacity");

      el.setAttribute("stroke", strokeColor);
      el.setAttribute("stroke-width", String(strokeWidth));
      el.setAttribute("stroke-linecap", "round");
      el.setAttribute("stroke-linejoin", "round");
      el.setAttribute("vector-effect", "non-scaling-stroke");
      el.setAttribute("data-temp-stroke", "true");

      gsap.set(el, {
        strokeDasharray: len,
        strokeDashoffset: len,
        strokeOpacity: 0.94,
        fillOpacity: 0,
      });

      const partStart = startTime + offsets[i];
      const partDur = durs[i];
      // Start fill crossfade just past halfway through each glyph's contour sweep
      const fillAt = partStart + partDur * 0.58;

      tl.to(
        el,
        {
          strokeDashoffset: 0,
          duration: partDur,
          ease,
        },
        partStart
      ).to(
        el,
        {
          fillOpacity: origFillOpacity,
          strokeOpacity: 0,
          duration: fillDuration,
          ease: "power2.out",
        },
        fillAt
      );

      earliestFillStart = Math.min(earliestFillStart, fillAt);
      latestEnd = Math.max(latestEnd, Math.max(partStart + partDur, fillAt + fillDuration));
    });
  }

  return {
    fillStartTime: Number.isFinite(earliestFillStart)
      ? earliestFillStart
      : startTime + duration * 0.6,
    endTime: latestEnd,
  };
}
