import { getSupabaseClient } from "./client";
import { sanitizeSvgMarkup } from "@/lib/svg-motion";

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

const MAX_UPLOAD_DIMENSION = 1600;

async function convertRasterToWebp(file: File): Promise<{
  blob: Blob;
  contentType: string;
  fileName: string;
}> {
  if (
    typeof document === "undefined" ||
    (file.type !== "image/png" && file.type !== "image/jpeg")
  ) {
    return { blob: file, contentType: file.type, fileName: file.name };
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(
      1,
      MAX_UPLOAD_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return { blob: file, contentType: file.type, fileName: file.name };
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close();

    const webpBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.85)
    );

    if (webpBlob && webpBlob.size > 0 && webpBlob.size < file.size) {
      return {
        blob: webpBlob,
        contentType: "image/webp",
        fileName: file.name.replace(/\.(png|jpe?g)$/i, ".webp"),
      };
    }
  } catch {
    // Fallback safely to original file if browser conversion fails
  }

  return { blob: file, contentType: file.type, fileName: file.name };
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

  let contentType = resolveMimeType(file);
  if (
    !ALLOWED_LOGO_MIME_TYPES.includes(
      contentType as (typeof ALLOWED_LOGO_MIME_TYPES)[number]
    )
  ) {
    throw new Error("Formato não suportado. Envie SVG, PNG, WEBP ou JPEG.");
  }

  let payload: Blob = file;
  let targetFileName = file.name;
  let svgMarkup: string | undefined;

  if (contentType === "image/svg+xml") {
    const rawSvg = await file.text();
    const sanitizedSvg = sanitizeSvgMarkup(rawSvg);
    if (!sanitizedSvg) {
      throw new Error(
        "O arquivo SVG é inválido ou contém elementos não permitidos."
      );
    }
    svgMarkup = sanitizedSvg;
    payload = new Blob([sanitizedSvg], { type: "image/svg+xml" });
  } else {
    const optimized = await convertRasterToWebp(file);
    payload = optimized.blob;
    contentType = optimized.contentType;
    targetFileName = optimized.fileName;
  }

  const supabase = getSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Faça login para enviar arquivos.");
  }

  const safeName = sanitizeFileName(targetFileName);
  const safePresentationId = sanitizeFileName(presentationId);
  const storagePath = `${user.id}/${safePresentationId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(BRAND_ASSETS_BUCKET)
    .upload(storagePath, payload, {
      contentType,
      upsert: true,
      cacheControl: "3600",
    });

  if (uploadError) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Storage upload error:", uploadError.message);
    }
    throw new Error("Não foi possível enviar a logo. Tente novamente.");
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BRAND_ASSETS_BUCKET).getPublicUrl(storagePath);

  const { error: metaError } = await supabase.from("brand_assets").insert({
    presentation_id: presentationId,
    bucket_id: BRAND_ASSETS_BUCKET,
    storage_path: storagePath,
    public_url: publicUrl,
    file_name: safeName,
    mime_type: contentType,
    size_bytes: payload.size,
    asset_kind: "logo",
  });

  if (metaError && process.env.NODE_ENV !== "production") {
    console.warn("Asset metadata insert warning:", metaError.message);
  }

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

  if (storageError && process.env.NODE_ENV !== "production") {
    console.warn("Storage remove warning:", storageError.message);
  }

  const { error: metaError } = await supabase
    .from("brand_assets")
    .delete()
    .eq("storage_path", storagePath);

  if (metaError && process.env.NODE_ENV !== "production") {
    console.warn("Asset metadata remove warning:", metaError.message);
  }
}

export const MAX_MOCKUP_BYTES = 8 * 1024 * 1024;
export const ALLOWED_MOCKUP_MIME_TYPES = [
  "image/png",
  "image/webp",
  "image/jpeg",
] as const;

export interface UploadedMockupResult {
  imageUrl: string;
  storagePath: string;
}

export async function uploadBrandMockup(
  file: File,
  presentationId: string
): Promise<UploadedMockupResult> {
  if (file.size <= 0) {
    throw new Error("O arquivo selecionado está vazio.");
  }

  if (file.size > MAX_MOCKUP_BYTES) {
    throw new Error("A imagem excede o limite de 8 MB.");
  }

  if (
    !ALLOWED_MOCKUP_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_MOCKUP_MIME_TYPES)[number]
    )
  ) {
    throw new Error("Formato não suportado. Envie PNG, WEBP ou JPEG.");
  }

  const optimized = await convertRasterToWebp(file);
  const payload = optimized.blob;
  const contentType = optimized.contentType;
  const targetFileName = optimized.fileName;

  const supabase = getSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Faça login para enviar imagens.");
  }

  const safeName = sanitizeFileName(targetFileName);
  const safePresentationId = sanitizeFileName(presentationId);
  const storagePath = `${user.id}/${safePresentationId}/mockups/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(BRAND_ASSETS_BUCKET)
    .upload(storagePath, payload, {
      contentType,
      upsert: true,
      cacheControl: "3600",
    });

  if (uploadError) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Mockup upload error:", uploadError.message);
    }
    throw new Error("Não foi possível enviar a imagem. Tente novamente.");
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BRAND_ASSETS_BUCKET).getPublicUrl(storagePath);

  const { error: metaError } = await supabase.from("brand_assets").insert({
    presentation_id: presentationId,
    bucket_id: BRAND_ASSETS_BUCKET,
    storage_path: storagePath,
    public_url: publicUrl,
    file_name: safeName,
    mime_type: contentType,
    size_bytes: payload.size,
    asset_kind: "mockup",
  });

  if (metaError && process.env.NODE_ENV !== "production") {
    console.warn("Mockup metadata insert warning:", metaError.message);
  }

  return {
    imageUrl: publicUrl,
    storagePath,
  };
}
