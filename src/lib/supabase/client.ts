import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const ENV_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ENV_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(ENV_URL && ENV_PUBLISHABLE_KEY);
}

export function getSupabaseClient(): SupabaseClient {
  if (!ENV_URL || !ENV_PUBLISHABLE_KEY) {
    throw new Error("Serviço de dados não configurado neste ambiente.");
  }

  if (!cachedClient) {
    cachedClient = createBrowserClient(ENV_URL, ENV_PUBLISHABLE_KEY);
  }

  return cachedClient;
}
