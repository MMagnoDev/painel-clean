import gsap from "gsap";

export interface NormalizedSvg {
  viewBox: string;
  innerHtml: string;
}

export interface SvgDrawOptions {
  startTime?: number;
  strokeColor?: string;
  duration?: number;
  stagger?: number;
  maxSpread?: number;
  fillDuration?: number;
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
  "clip-path",
  "mask",
  "preserveaspectratio",
  "class",
]);

const URL_REFERENCE_ATTRS = new Set(["fill", "stroke", "clip-path", "mask"]);

function isSafeSvgAttrValue(attrName: string, rawValue: string): boolean {
  const value = rawValue.trim();
  const lower = value.toLowerCase();

  if (
    lower.includes("javascript:") ||
    lower.includes("vbscript:") ||
    lower.includes("data:")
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

function stripStyleProp(el: Element, prop: string) {
  const style = el.getAttribute("style");
  if (!style) return;
  const cleaned = style
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part && !part.toLowerCase().startsWith(`${prop.toLowerCase()}:`))
    .join("; ");
  if (cleaned) {
    el.setAttribute("style", cleaned);
  } else {
    el.removeAttribute("style");
  }
}

export function parseAndNormalizeSvg(
  raw: string,
  monochromeColor?: string
): NormalizedSvg | null {
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return null;
  }

  const sanitized = sanitizeSvgMarkup(raw);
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

  const rootFill = getEffectiveStyleValue(svgEl, "fill");
  const rootStroke = getEffectiveStyleValue(svgEl, "stroke");

  const shapes = svgEl.querySelectorAll(
    "path, circle, rect, line, polyline, polygon, ellipse"
  );

  shapes.forEach((shape) => {
    shape.classList.add("draw-part");

    const rawFill = getEffectiveStyleValue(shape, "fill") ?? rootFill;
    const rawStroke = getEffectiveStyleValue(shape, "stroke") ?? rootStroke;

    const hasStroke = Boolean(rawStroke && rawStroke.toLowerCase() !== "none");
    // In SVG, omitted fill defaults to black unless explicitly set to "none"
    const hasFill =
      rawFill !== null
        ? rawFill.toLowerCase() !== "none"
        : !hasStroke;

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

  return {
    viewBox,
    innerHtml: svgEl.innerHTML,
  };
}

export function resetSvgDrawState(container: Element) {
  const parts = Array.from(
    container.querySelectorAll<SVGGeometryElement>(".draw-part")
  );

  parts.forEach((el) => {
    gsap.killTweensOf(el);
    if (el.getAttribute("data-temp-stroke") === "true") {
      el.removeAttribute("stroke");
      el.removeAttribute("stroke-width");
      el.removeAttribute("vector-effect");
      el.removeAttribute("data-temp-stroke");
    }
    gsap.set(el, {
      strokeDasharray: "none",
      strokeDashoffset: 0,
      fillOpacity: 1,
      strokeOpacity: 1,
    });
  });

  const rasterNodes = Array.from(
    container.querySelectorAll<HTMLElement | SVGImageElement>("img, image")
  );
  rasterNodes.forEach((node) => {
    gsap.killTweensOf(node);
    gsap.set(node, {
      clipPath: "inset(0 0% 0 0)",
      opacity: 1,
      scale: 1,
    });
  });
}

export function animateSvgDraw(
  tl: gsap.core.Timeline,
  container: Element,
  options: SvgDrawOptions = {}
) {
  const {
    startTime = 0,
    strokeColor = "#FFFFFF",
    duration = 3.5,
    stagger = 0.28,
    maxSpread = 2.4,
    fillDuration = 1.8,
  } = options;

  const parts = Array.from(
    container.querySelectorAll<SVGGeometryElement>(".draw-part")
  );

  if (parts.length === 0) {
    // Fallback for PNG/WebP custom logos: slow silky clip-path reveal
    const rasterNodes = Array.from(
      container.querySelectorAll<HTMLElement | SVGImageElement>("img, image")
    );
    if (rasterNodes.length > 0) {
      gsap.set(rasterNodes, {
        clipPath: "inset(0 100% 0 0)",
        opacity: 0.92,
        scale: 0.95,
        transformOrigin: "center center",
      });
      tl.to(
        rasterNodes,
        {
          clipPath: "inset(0 0% 0 0)",
          opacity: 1,
          scale: 1,
          duration: Math.max(2.8, duration),
          ease: "sine.inOut",
        },
        startTime
      );
    }
    return;
  }

  const strokeParts: SVGGeometryElement[] = [];
  const fillOnlyParts: SVGGeometryElement[] = [];

  parts.forEach((el) => {
    const hasFill = el.getAttribute("data-has-fill") === "true";
    const hasStroke = el.getAttribute("data-has-stroke") === "true";
    if (hasFill && !hasStroke) {
      fillOnlyParts.push(el);
    } else {
      strokeParts.push(el);
    }
  });

  if (strokeParts.length > 0) {
    const effectiveStrokeStagger =
      strokeParts.length > 1
        ? Math.min(stagger, maxSpread / (strokeParts.length - 1))
        : 0;

    strokeParts.forEach((el) => {
      let len = 180;
      try {
        len = Math.max(24, Math.ceil(el.getTotalLength()) + 2);
      } catch {
        len = 180;
      }
      gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, strokeOpacity: 1 });
    });

    tl.to(
      strokeParts,
      {
        strokeDashoffset: 0,
        duration,
        stagger: effectiveStrokeStagger,
        ease: "sine.inOut",
      },
      startTime
    );
  }

  if (fillOnlyParts.length > 0) {
    const effectiveFillStagger =
      fillOnlyParts.length > 1
        ? Math.min(stagger, maxSpread / (fillOnlyParts.length - 1))
        : 0;

    fillOnlyParts.forEach((el) => {
      let len = 180;
      try {
        len = Math.max(24, Math.ceil(el.getTotalLength()) + 2);
      } catch {
        len = 180;
      }
      el.setAttribute("stroke", strokeColor);
      el.setAttribute("stroke-width", "1.6");
      el.setAttribute("vector-effect", "non-scaling-stroke");
      el.setAttribute("data-temp-stroke", "true");
      gsap.set(el, {
        strokeDasharray: len,
        strokeDashoffset: len,
        strokeOpacity: 1,
        fillOpacity: 0,
      });
    });

    const totalStrokeSpan =
      duration + effectiveFillStagger * Math.max(0, fillOnlyParts.length - 1);

    tl.to(
      fillOnlyParts,
      {
        strokeDashoffset: 0,
        duration,
        stagger: effectiveFillStagger,
        ease: "sine.inOut",
      },
      startTime
    ).to(
      fillOnlyParts,
      {
        fillOpacity: 1,
        strokeOpacity: 0,
        duration: fillDuration,
        stagger: Math.min(0.16, effectiveFillStagger),
        ease: "sine.inOut",
      },
      startTime + totalStrokeSpan * 0.72
    );
  }
}
