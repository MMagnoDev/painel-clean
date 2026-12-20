import { getSupabaseClient } from "./client";

export const BRAND_ASSETS_BUCKET = "brand-assets";
export const MAX_LOGO_BYTES = 5 * 1024 * 1024;
export const ALLOWED_LOGO_MIME_TYPES = [
  "image/svg+xml",
  "image/png",
  "image/webp",
  "image/jpeg",
] as const;

export interface UploadedLogoResult {
  imageUrl: string;
  storagePath: string;
  svgMarkup?: string;
}

function sanitizeFileName(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || "logo";
}

function resolveMimeType(file: File): string {
  const lowerName = file.name.toLowerCase();
  if (file.type === "image/svg+xml" || lowerName.endsWith(".svg")) {
    return "image/svg+xml";
  }
  return file.type;
}

export async function uploadBrandLogo(
  file: File,
  presentationId: string
): Promise<UploadedLogoResult> {
  if (file.size <= 0) {
    throw new Error("O arquivo selecionado está vazio.");
  }

  if (file.size > MAX_LOGO_BYTES) {
    throw new Error("O arquivo excede o limite de 5 MB.");
  }

  const contentType = resolveMimeType(file);
  if (
    !ALLOWED_LOGO_MIME_TYPES.includes(
      contentType as (typeof ALLOWED_LOGO_MIME_TYPES)[number]
    )
  ) {
    throw new Error("Formato não suportado. Envie SVG, PNG, WEBP ou JPEG.");
  }

  const supabase = getSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error(
      "Você precisa estar autenticado para enviar logos para o Supabase Storage."
    );
  }

  const safeName = sanitizeFileName(file.name);
  const storagePath = `${user.id}/${presentationId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(BRAND_ASSETS_BUCKET)
    .upload(storagePath, file, {
      contentType,
      upsert: true,
      cacheControl: "3600",
    });

  if (uploadError) {
    throw new Error(`Falha ao enviar logo: ${uploadError.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BRAND_ASSETS_BUCKET).getPublicUrl(storagePath);

  const { error: metaError } = await supabase.from("brand_assets").insert({
    presentation_id: presentationId,
    bucket_id: BRAND_ASSETS_BUCKET,
    storage_path: storagePath,
    public_url: publicUrl,
    file_name: file.name,
    mime_type: contentType,
    size_bytes: file.size,
    asset_kind: "logo",
  });

  if (metaError) {
    console.warn(
      "Logo enviada ao Storage, mas não foi possível registrar metadados em brand_assets:",
      metaError.message
    );
  }

  const svgMarkup =
    contentType === "image/svg+xml" ? await file.text() : undefined;

  return {
    imageUrl: publicUrl,
    storagePath,
    svgMarkup,
  };
}

export async function removeBrandLogo(storagePath: string): Promise<void> {
  if (!storagePath) return;

  const supabase = getSupabaseClient();
  const { error: storageError } = await supabase.storage
    .from(BRAND_ASSETS_BUCKET)
    .remove([storagePath]);

  if (storageError) {
    console.warn("Falha ao remover logo do Storage:", storageError.message);
  }

  const { error: metaError } = await supabase
    .from("brand_assets")
    .delete()
    .eq("storage_path", storagePath);

  if (metaError) {
    console.warn(
      "Falha ao remover registro em brand_assets:",
      metaError.message
    );
  }
}
