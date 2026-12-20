import { Presentation } from "@/domain/presentation";

/**
 * Contract for presentation persistence.
 * Implemented today via localStorage + seeds (`LocalPresentationRepository`)
 * and ready for 1:1 replacement with Supabase (`SupabasePresentationRepository`).
 */
export interface PresentationRepository {
  list(): Promise<Presentation[]>;
  getById(id: string): Promise<Presentation | null>;
  getBySlug(slug: string): Promise<Presentation | null>;
  save(presentation: Presentation): Promise<Presentation>;
  duplicate(id: string): Promise<Presentation | null>;
  remove(id: string): Promise<void>;
}
