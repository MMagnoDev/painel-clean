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
}

export interface BrandIdentity {
  id: string;
  code: "01" | "02";
  name: string;
  motion: MotionStyle;
  symbolKey: SymbolKey;
  customLogo?: CustomLogoAsset;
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
