import { Presentation } from "@/domain/presentation";
import { PresentationRepository } from "./presentation.repository";
import { SEED_PRESENTATIONS } from "./seed-presentations";

const STORAGE_KEY = "brandmedia:presentations:v1";
const LEGACY_STORAGE_KEY = "painel-clean:presentations:v1";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export class LocalPresentationRepository implements PresentationRepository {
  private readAll(): Presentation[] {
    if (typeof window === "undefined") {
      return clone(SEED_PRESENTATIONS);
    }

    try {
      let raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
          window.localStorage.setItem(STORAGE_KEY, legacyRaw);
          raw = legacyRaw;
        }
      }
      if (!raw) {
        const seeded = clone(SEED_PRESENTATIONS);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as Presentation[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        const seeded = clone(SEED_PRESENTATIONS);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      return parsed;
    } catch {
      return clone(SEED_PRESENTATIONS);
    }
  }

  private writeAll(items: Presentation[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }

  async list(): Promise<Presentation[]> {
    return this.readAll();
  }

  async getById(id: string): Promise<Presentation | null> {
    const items = this.readAll();
    return items.find((item) => item.id === id) ?? null;
  }

  async getBySlug(slug: string): Promise<Presentation | null> {
    const items = this.readAll();
    return items.find((item) => item.slug === slug) ?? null;
  }

  async save(presentation: Presentation): Promise<Presentation> {
    const items = this.readAll();
    const now = new Date().toISOString();
    const updated: Presentation = {
      ...presentation,
      slug: presentation.slug || slugify(presentation.client.companyName || presentation.brand.name),
      updatedAt: now,
      createdAt: presentation.createdAt || now,
    };

    const idx = items.findIndex((item) => item.id === updated.id);
    if (idx >= 0) {
      items[idx] = updated;
    } else {
      items.unshift(updated);
    }

    this.writeAll(items);
    return updated;
  }

  async duplicate(id: string): Promise<Presentation | null> {
    const items = this.readAll();
    const source = items.find((item) => item.id === id);
    if (!source) return null;

    const now = new Date().toISOString();
    const suffix = Math.random().toString(36).slice(2, 6);
    const copy: Presentation = {
      ...clone(source),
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

    items.unshift(copy);
    this.writeAll(items);
    return copy;
  }

  async remove(id: string): Promise<void> {
    const items = this.readAll();
    const filtered = items.filter((item) => item.id !== id);
    this.writeAll(filtered);
  }
}

export const presentationRepository: PresentationRepository = new LocalPresentationRepository();
