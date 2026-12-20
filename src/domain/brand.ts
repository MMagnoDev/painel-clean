export type MotionStyle = "draw" | "orbit" | "reveal" | "type";
export type SymbolKey = "kanto" | "verve" | "lumen" | "brasa" | "norte" | "silo";

export interface BrandColorItem {
  name: string;
  hex: string;
  rgb: string;
  cmyk: string;
  ratio: number;
  role: string;
  onDarkText: boolean;
}

export interface CustomLogoAsset {
  /** Optional raw SVG string uploaded by the commercial team */
  svgMarkup?: string;
  /** Optional hosted/data image URL (e.g. PNG/SVG from Supabase Storage) */
  imageUrl?: string;
  /** Storage object path inside the `brand-assets` bucket */
  storagePath?: string;
  /** When true (or omitted), the uploaded logo already includes the brand name and should not repeat text beside it */
  includesWordmark?: boolean;
}

export interface BrandMockupItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  imageUrl: string;
  storagePath?: string;
  featured?: boolean;
}

export interface BrandIdentity {
  id: string;
  code: "01" | "02";
  name: string;
  motion: MotionStyle;
  symbolKey: SymbolKey;
  customLogo?: CustomLogoAsset;
  /** Optional standalone symbol/icon asset for compact spaces (sidebar, favicon, app icon) */
  symbolLogo?: CustomLogoAsset;
  /** Optional Google Font ID from `BRAND_FONTS` for the client's brand typography */
  fontFamily?: string;
  /** Optional editorial mockup gallery images (e.g. from the brand book) */
  mockups?: BrandMockupItem[];
  sector: string;
  tagline: string;
  concept: string;
  colors: BrandColorItem[];
  soft: string;
  ink: string;
  site: boolean;
  url: string;
  isExample?: boolean;
  siteHeadline: string;
  siteSummary: string;
}

export interface NicheGroup {
  id: string;
  label: string;
  brands: [BrandIdentity, BrandIdentity];
}

export function isFullCustomLogo(brand: BrandIdentity): boolean {
  const hasAsset = Boolean(
    brand.customLogo?.svgMarkup || brand.customLogo?.imageUrl
  );
  return hasAsset && brand.customLogo?.includesWordmark !== false;
}
