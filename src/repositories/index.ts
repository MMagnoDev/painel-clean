import type { Presentation } from "@/domain/presentation";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { PresentationRepository } from "./presentation.repository";
import { LocalPresentationRepository } from "./local-presentation.repo";
import { SupabasePresentationRepository } from "./supabase-presentation.repo";

export type { PresentationRepository } from "./presentation.repository";

const localRepo = new LocalPresentationRepository();
const supabaseRepo = new SupabasePresentationRepository();

function getActiveRepo(): PresentationRepository {
  return isSupabaseConfigured() ? supabaseRepo : localRepo;
}

export const presentationRepository: PresentationRepository = {
  list: () => getActiveRepo().list(),
  getById: (id: string) => getActiveRepo().getById(id),
  getBySlug: (slug: string) => getActiveRepo().getBySlug(slug),
  save: (presentation: Presentation) => getActiveRepo().save(presentation),
  duplicate: (id: string) => getActiveRepo().duplicate(id),
  remove: (id: string) => getActiveRepo().remove(id),
};
