const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;

export function sanitizeRedirectPath(
  raw: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    CONTROL_CHAR_REGEX.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}

export function sanitizeSafeHref(
  raw: string | undefined,
  fallback = "#brand-kit"
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed || CONTROL_CHAR_REGEX.test(trimmed)) {
    return fallback;
  }

  if (trimmed.startsWith("#")) {
    return trimmed;
  }

  if (trimmed.startsWith("/")) {
    return sanitizeRedirectPath(trimmed, fallback);
  }

  try {
    const parsed = new URL(trimmed);
    const allowedProtocols = ["https:", "http:", "mailto:", "tel:"];
    if (allowedProtocols.includes(parsed.protocol)) {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function isExternalHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeSafeImageUrl(
  raw: string | undefined
): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || CONTROL_CHAR_REGEX.test(trimmed)) {
    return undefined;
  }

  if (/^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  // Allow safe local relative asset paths (e.g. /brands/subba/01_SUBBA_Tablet.jpg)
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.includes("\\") &&
    !trimmed.includes("..")
  ) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function mapAuthErrorMessage(rawMessage: string | undefined): string {
  const msg = (rawMessage ?? "").toLowerCase();

  if (msg.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos.";
  }
  if (msg.includes("email not confirmed")) {
    return "Confirme seu e-mail antes de entrar.";
  }
  if (
    msg.includes("user already registered") ||
    msg.includes("already exists")
  ) {
    return "Não foi possível concluir o cadastro com este e-mail.";
  }
  if (
    msg.includes("rate limit") ||
    msg.includes("too many requests") ||
    msg.includes("over_email_send_rate_limit")
  ) {
    return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
  }
  if (msg.includes("password should be at least")) {
    return "A senha deve ter pelo menos 6 caracteres.";
  }
  if (msg.includes("invalid email") || msg.includes("unable to validate email")) {
    return "Informe um endereço de e-mail válido.";
  }

  return "Não foi possível autenticar. Verifique os dados e tente novamente.";
}
