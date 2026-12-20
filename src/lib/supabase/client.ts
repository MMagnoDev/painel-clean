import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const ENV_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ENV_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const CONFIG_STORAGE_KEY = "brandmedia:supabase-config:v1";

export interface SupabaseConfigState {
  url: string;
  publishableKey: string;
  source: "custom" | "env" | "none";
}

export interface SupabaseConnectionResult {
  ok: boolean;
  count?: number;
  latencyMs: number;
  error?: string;
}

let cachedClient: SupabaseClient | null = null;
let cachedSignature = "";

function readCustomConfig(): { url: string; publishableKey: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { url?: string; publishableKey?: string };
    const url = parsed.url?.trim() ?? "";
    const publishableKey = parsed.publishableKey?.trim() ?? "";
    if (!url || !publishableKey) return null;
    return { url, publishableKey };
  } catch {
    return null;
  }
}

export function getSupabaseConfig(): SupabaseConfigState {
  const custom = readCustomConfig();
  if (custom) {
    return { ...custom, source: "custom" };
  }
  if (ENV_URL && ENV_PUBLISHABLE_KEY) {
    return {
      url: ENV_URL,
      publishableKey: ENV_PUBLISHABLE_KEY,
      source: "env",
    };
  }
  return { url: "", publishableKey: "", source: "none" };
}

export function isSupabaseConfigured(): boolean {
  const config = getSupabaseConfig();
  return Boolean(config.url && config.publishableKey);
}

export function saveSupabaseConfig(url: string, publishableKey: string): void {
  if (typeof window === "undefined") return;
  const cleanUrl = url.trim().replace(/\/+$/, "");
  const cleanKey = publishableKey.trim();
  window.localStorage.setItem(
    CONFIG_STORAGE_KEY,
    JSON.stringify({ url: cleanUrl, publishableKey: cleanKey })
  );
  cachedClient = null;
  cachedSignature = "";
}

export function clearSupabaseConfig(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CONFIG_STORAGE_KEY);
  cachedClient = null;
  cachedSignature = "";
}

export function getSupabaseClient(): SupabaseClient {
  const { url, publishableKey } = getSupabaseConfig();
  if (!url || !publishableKey) {
    throw new Error(
      "Supabase não configurado: informe URL e Publishable Key ou defina as variáveis .env."
    );
  }

  const signature = `${url}::${publishableKey}`;
  if (!cachedClient || cachedSignature !== signature) {
    cachedClient = createBrowserClient(url, publishableKey);
    cachedSignature = signature;
  }

  return cachedClient;
}

export async function testSupabaseConnection(override?: {
  url: string;
  publishableKey: string;
}): Promise<SupabaseConnectionResult> {
  const url = override?.url?.trim().replace(/\/+$/, "") || getSupabaseConfig().url;
  const publishableKey =
    override?.publishableKey?.trim() || getSupabaseConfig().publishableKey;

  if (!url || !publishableKey) {
    return {
      ok: false,
      latencyMs: 0,
      error: "Informe Project URL e Publishable Key.",
    };
  }

  const start = performance.now();
  try {
    const client = override
      ? createClient(url, publishableKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : getSupabaseClient();

    const { count, error } = await client
      .from("presentations")
      .select("id", { count: "exact", head: true });

    const latencyMs = Math.max(1, Math.round(performance.now() - start));

    if (error) {
      return { ok: false, latencyMs, error: error.message };
    }

    return { ok: true, count: count ?? 0, latencyMs };
  } catch (err) {
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    return {
      ok: false,
      latencyMs,
      error: err instanceof Error ? err.message : "Falha ao conectar no Supabase.",
    };
  }
}
