export interface DiagnosisPillar {
  label: string;
  value: string;
  detail: string;
}

export interface BrandDiagnosis {
  headline: string;
  summary: string;
  archetype: string;
  positioningStatement: string;
  pillars: DiagnosisPillar[];
}

export interface MentorshipPhase {
  id: string;
  step: string;
  title: string;
  duration: string;
  objective: string;
  deliverables: string[];
}

export interface BrandPlanTier {
  id: string;
  name: string;
  badge?: string;
  highlighted?: boolean;
  priceLabel: string;
  cadence: string;
  timeline: string;
  summary: string;
  features: string[];
  ctaLabel: string;
}

export interface CommercialProposal {
  diagnosis: BrandDiagnosis;
  mentorshipTitle: string;
  mentorshipSubtitle: string;
  mentorshipPhases: MentorshipPhase[];
  plansTitle: string;
  plansSubtitle: string;
  plans: BrandPlanTier[];
  contactCtaUrl?: string;
  contactCtaLabel?: string;
}
