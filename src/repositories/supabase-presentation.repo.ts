import type {
  Presentation,
  PresentationStatus,
  PresentationType,
} from "@/domain/presentation";
import type { BrandIdentity } from "@/domain/brand";
import type { CommercialProposal } from "@/domain/commercial";
import type {
  PresentationClient,
  PresentationSectionVisibility,
} from "@/domain/presentation";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { PresentationRepository } from "./presentation.repository";
import { SEED_PRESENTATIONS } from "./seed-presentations";

interface PresentationRow {
  id: string;
  slug: string;
  presentation_type?: PresentationType;
  niche_id: string;
  niche_label: string;
  status: PresentationStatus;
  client: PresentationClient;
  brand: BrandIdentity;
  commercial: CommercialProposal;
  visibility: PresentationSectionVisibility;
  created_at: string;
  updated_at: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function fromRow(row: PresentationRow): Presentation {
  return {
    id: row.id,
    slug: row.slug,
    presentationType: row.presentation_type ?? "branding",
    nicheId: row.niche_id,
    nicheLabel: row.niche_label,
    status: row.status,
    client: row.client,
    brand: row.brand,
    commercial: row.commercial,
    visibility: row.visibility,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(presentation: Presentation): PresentationRow {
  return {
    id: presentation.id,
    slug: presentation.slug,
    presentation_type: presentation.presentationType ?? "branding",
    niche_id: presentation.nicheId,
    niche_label: presentation.nicheLabel,
    status: presentation.status,
    client: presentation.client,
    brand: presentation.brand,
    commercial: presentation.commercial,
    visibility: presentation.visibility,
    created_at: presentation.createdAt,
    updated_at: presentation.updatedAt,
  };
}

export class SupabasePresentationRepository implements PresentationRepository {
  private seededPromise: Promise<void> | null = null;

  private async ensureSeeded(): Promise<void> {
    if (!this.seededPromise) {
      this.seededPromise = (async () => {
        const supabase = getSupabaseClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { count, error } = await supabase
          .from("presentations")
          .select("id", { count: "exact", head: true });

        if (error || (count ?? 0) > 0) return;

        const rows = SEED_PRESENTATIONS.map(toRow);
        await supabase
          .from("presentations")
          .upsert(rows, { onConflict: "id" });
      })();
    }
    return this.seededPromise;
  }

  async list(): Promise<Presentation[]> {
    await this.ensureSeeded();
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("presentations")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.error("list presentations error:", error.message);
      }
      throw new Error("Não foi possível listar as apresentações.");
    }

    return (data as PresentationRow[]).map(fromRow);
  }

  async getById(id: string): Promise<Presentation | null> {
    await this.ensureSeeded();
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("presentations")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.error("getById presentation error:", error.message);
      }
      throw new Error("Não foi possível carregar a apresentação.");
    }

    return data ? fromRow(data as PresentationRow) : null;
  }

  async getBySlug(slug: string): Promise<Presentation | null> {
    await this.ensureSeeded();
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("presentations")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.error("getBySlug presentation error:", error.message);
      }
      throw new Error("Não foi possível carregar a apresentação.");
    }

    return data ? fromRow(data as PresentationRow) : null;
  }

  async save(presentation: Presentation): Promise<Presentation> {
    const supabase = getSupabaseClient();
    const now = new Date().toISOString();
    const payload: Presentation = {
      ...presentation,
      slug:
        presentation.slug ||
        slugify(presentation.client.companyName || presentation.brand.name),
      createdAt: presentation.createdAt || now,
      updatedAt: now,
    };

    const { data, error } = await supabase
      .from("presentations")
      .upsert(toRow(payload), { onConflict: "id" })
      .select("*")
      .single();

    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.error("save presentation error:", error.message);
      }
      throw new Error("Não foi possível salvar a apresentação.");
    }

    return fromRow(data as PresentationRow);
  }

  async duplicate(id: string): Promise<Presentation | null> {
    const source = await this.getById(id);
    if (!source) return null;

    const now = new Date().toISOString();
    const suffix = Math.random().toString(36).slice(2, 6);
    const copy: Presentation = {
      ...JSON.parse(JSON.stringify(source)),
      id: `pres-${Date.now()}-${suffix}`,
      slug: `${source.slug}-copia-${suffix}`,
      status: "draft",
      client: {
        ...source.client,
        companyName: `${source.client.companyName} (Cópia)`,
      },
      createdAt: now,
      updatedAt: now,
    };

    return this.save(copy);
  }

  async remove(id: string): Promise<void> {
    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from("presentations")
      .delete()
      .eq("id", id);

    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.error("remove presentation error:", error.message);
      }
      throw new Error("Não foi possível excluir a apresentação.");
    }
  }
}
