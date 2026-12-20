export type GradientStyle = "suave" | "profundo" | "luminoso" | "solido";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function mixHex(hex1: string, hex2: string, weight2: number): string {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  const w1 = 1 - weight2;
  return rgbToHex(r1 * w1 + r2 * weight2, g1 * w1 + g2 * weight2, b1 * w1 + b2 * weight2);
}

function darkenHex(hex: string, amount: number): string {
  return mixHex(hex, "#05070B", amount);
}

function lightenHex(hex: string, amount: number): string {
  return mixHex(hex, "#FFFFFF", amount);
}

export function buildBrandGradient(
  primaryHex: string,
  accentHex: string,
  style: GradientStyle,
  angle = 135
): string {
  if (style === "solido") {
    return primaryHex.toUpperCase();
  }
  if (style === "profundo") {
    const c1 = darkenHex(primaryHex, 0.62);
    const c2 = primaryHex.toUpperCase();
    const c3 = darkenHex(primaryHex, 0.28);
    return `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 55%, ${c3} 100%)`;
  }
  if (style === "luminoso") {
    const c1 = lightenHex(primaryHex, 0.32);
    const c2 = primaryHex.toUpperCase();
    const c3 = accentHex.toUpperCase();
    return `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 52%, ${c3} 100%)`;
  }
  // Suave (padrão)
  const c1 = darkenHex(primaryHex, 0.42);
  const c2 = primaryHex.toUpperCase();
  const c3 = mixHex(primaryHex, accentHex, 0.45);
  return `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 55%, ${c3} 100%)`;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const lum = (hex: string) => {
    const [r, g, b] = hexToRgb(hex);
    const [sr, sg, sb] = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * sr + 0.7152 * sg + 0.0722 * sb;
  };
  const l1 = lum(hex1);
  const l2 = lum(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/**
 * Perceptual foreground selector (YIQ perceived brightness).
 * Returns true when white (#FFFFFF) provides cleaner visual contrast
 * than dark ink (#0B0D12) — especially on saturated greens, blues, and oranges.
 */
export function shouldUseLightForeground(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq < 168;
}
