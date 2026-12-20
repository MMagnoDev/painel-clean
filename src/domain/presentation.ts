import { BrandIdentity } from "./brand";
import { CommercialProposal } from "./commercial";

export type PresentationStatus = "draft" | "ready" | "presented" | "approved";
export type PresentationType = "branding" | "commercial";

export interface PresentationClient {
  companyName: string;
  contactName?: string;
  presenterName: string;
  presenterRole: string;
  dateLabel: string;
}

export interface PresentationSectionVisibility {
  construction: boolean;
  motion: boolean;
  versions: boolean;
  playground: boolean;
  clearspace: boolean;
  colors: boolean;
  typography: boolean;
  sitePreview: boolean;
  voice: boolean;
  inUse: boolean;
  misuse: boolean;
  diagnosis: boolean;
  mentorship: boolean;
  plans: boolean;
  brandKit: boolean;
}

export interface Presentation {
  id: string;
  slug: string;
  presentationType?: PresentationType;
  nicheId: string;
  nicheLabel: string;
  status: PresentationStatus;
  client: PresentationClient;
  brand: BrandIdentity;
  commercial: CommercialProposal;
  visibility: PresentationSectionVisibility;
  createdAt: string;
  updatedAt: string;
}

export interface ChapterSubItem {
  id: string;
  label: string;
}

export interface ChapterItem {
  id: string;
  title: string;
  count: number;
  thumbGrad: string;
  thumbImage?: string;
  subItems: ChapterSubItem[];
}

export const DEFAULT_SECTION_VISIBILITY: PresentationSectionVisibility = {
  construction: true,
  motion: true,
  versions: true,
  playground: true,
  clearspace: true,
  colors: true,
  typography: true,
  sitePreview: true,
  voice: true,
  inUse: true,
  misuse: true,
  diagnosis: true,
  mentorship: true,
  plans: true,
  brandKit: true,
};
