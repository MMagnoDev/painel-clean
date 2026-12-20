export interface BrandFontOption {
  id: string;
  label: string;
  category: "Sans" | "Serif";
  cssFamily: string;
  googleFamily: string | null;
  displayWeight: number;
}

export const BRAND_FONTS: BrandFontOption[] = [
  {
    id: "dm-sans",
    label: "DM Sans",
    category: "Sans",
    cssFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    googleFamily: null,
    displayWeight: 600,
  },
  {
    id: "cormorant",
    label: "Cormorant Garamond",
    category: "Serif",
    cssFamily: '"Cormorant Garamond", Georgia, serif',
    googleFamily: "Cormorant+Garamond:wght@400;500;600;700",
    displayWeight: 600,
  },
  {
    id: "playfair",
    label: "Playfair Display",
    category: "Serif",
    cssFamily: '"Playfair Display", Georgia, serif',
    googleFamily: "Playfair+Display:wght@400;500;600;700",
    displayWeight: 600,
  },
  {
    id: "cinzel",
    label: "Cinzel",
    category: "Serif",
    cssFamily: '"Cinzel", Georgia, serif',
    googleFamily: "Cinzel:wght@400;500;600;700",
    displayWeight: 600,
  },
  {
    id: "lora",
    label: "Lora",
    category: "Serif",
    cssFamily: '"Lora", Georgia, serif',
    googleFamily: "Lora:wght@400;500;600;700",
    displayWeight: 600,
  },
  {
    id: "plus-jakarta",
    label: "Plus Jakarta Sans",
    category: "Sans",
    cssFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    googleFamily: "Plus+Jakarta+Sans:wght@400;500;600;700",
    displayWeight: 600,
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    category: "Sans",
    cssFamily: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif',
    googleFamily: "Space+Grotesk:wght@400;500;600;700",
    displayWeight: 600,
  },
  {
    id: "syne",
    label: "Syne",
    category: "Sans",
    cssFamily: '"Syne", ui-sans-serif, system-ui, sans-serif',
    googleFamily: "Syne:wght@500;600;700;800",
    displayWeight: 700,
  },
  {
    id: "michroma",
    label: "Michroma",
    category: "Sans",
    cssFamily: '"Michroma", ui-sans-serif, system-ui, sans-serif',
    googleFamily: "Michroma",
    displayWeight: 400,
  },
  {
    id: "montserrat",
    label: "Montserrat",
    category: "Sans",
    cssFamily: '"Montserrat", ui-sans-serif, system-ui, sans-serif',
    googleFamily: "Montserrat:wght@400;500;600;700",
    displayWeight: 600,
  },
  {
    id: "outfit",
    label: "Outfit",
    category: "Sans",
    cssFamily: '"Outfit", ui-sans-serif, system-ui, sans-serif',
    googleFamily: "Outfit:wght@400;500;600;700",
    displayWeight: 600,
  },
];

export function getBrandFont(fontId?: string): BrandFontOption {
  if (!fontId) return BRAND_FONTS[0];
  return BRAND_FONTS.find((f) => f.id === fontId) ?? BRAND_FONTS[0];
}

export function getBrandFontStylesheetUrl(fontId?: string): string | null {
  const font = getBrandFont(fontId);
  if (!font.googleFamily) return null;
  return `https://fonts.googleapis.com/css2?family=${font.googleFamily}&display=swap`;
}
