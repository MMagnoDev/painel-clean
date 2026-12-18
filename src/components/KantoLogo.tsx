"use client";

import React from "react";

export type LogoVariant = "primary" | "light" | "dark" | "accent";

interface KantoLogoProps {
  variant?: LogoVariant;
  symbolOnly?: boolean;
  size?: number;
  className?: string;
  customColor?: string;
}

const VARIANT_COLORS: Record<LogoVariant, { fg: string; accent: string }> = {
  primary: { fg: "#0F1722", accent: "#FF6B2B" },
  dark: { fg: "#0F1722", accent: "#0F1722" },
  light: { fg: "#F4F7F9", accent: "#FF6B2B" },
  accent: { fg: "#0F1722", accent: "#0F1722" },
};

export function KantoSymbol({
  fg = "var(--color-ink)",
  accent = "var(--color-accent)",
  size = 48,
  className = "",
}: {
  fg?: string;
  accent?: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Moldura geométrica com canto aberto (chanfro de registro) */}
      <path
        d="M8 8H42L56 22V56H8V8Z"
        stroke={fg}
        strokeWidth="3.5"
        strokeLinejoin="miter"
      />
      {/* Círculo inscrito */}
      <circle cx="32" cy="32" r="13" stroke={fg} strokeWidth="3.5" />
      {/* Eixo diagonal a 45° */}
      <line x1="20" y1="44" x2="44" y2="20" stroke={accent} strokeWidth="3.5" />
      {/* Ponto nodal de registro */}
      <circle cx="32" cy="32" r="3" fill={fg} />
    </svg>
  );
}

export function KantoLogo({
  variant = "primary",
  symbolOnly = false,
  size = 40,
  className = "",
  customColor,
}: KantoLogoProps) {
  const palette = VARIANT_COLORS[variant];
  const fg = customColor ?? palette.fg;
  const accent = customColor ?? palette.accent;
  const width = symbolOnly ? size : Math.round(size * 3.15);

  return (
    <svg
      width={width}
      height={size}
      viewBox={symbolOnly ? "0 0 64 64" : "0 0 202 64"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Kanto"
    >
      <path
        d="M8 8H42L56 22V56H8V8Z"
        stroke={fg}
        strokeWidth="3.5"
        strokeLinejoin="miter"
      />
      <circle cx="32" cy="32" r="13" stroke={fg} strokeWidth="3.5" />
      <line x1="20" y1="44" x2="44" y2="20" stroke={accent} strokeWidth="3.5" />
      <circle cx="32" cy="32" r="3" fill={fg} />
      {!symbolOnly && (
        <text
          x="74"
          y="44"
          fill={fg}
          fontFamily="'Hedvig Letters Serif', Georgia, serif"
          fontSize="36"
          fontWeight="400"
          letterSpacing="-0.8"
        >
          kanto.
        </text>
      )}
    </svg>
  );
}

export function getLogoSvgString(variant: LogoVariant, symbolOnly = false): string {
  const { fg, accent } = VARIANT_COLORS[variant];
  const viewBox = symbolOnly ? "0 0 64 64" : "0 0 202 64";
  const wordmark = symbolOnly
    ? ""
    : `\n  <text x="74" y="44" fill="${fg}" font-family="Hedvig Letters Serif, Georgia, serif" font-size="36" font-weight="400" letter-spacing="-0.8">kanto.</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none">
  <path d="M8 8H42L56 22V56H8V8Z" stroke="${fg}" stroke-width="3.5" stroke-linejoin="miter"/>
  <circle cx="32" cy="32" r="13" stroke="${fg}" stroke-width="3.5"/>
  <line x1="20" y1="44" x2="44" y2="20" stroke="${accent}" stroke-width="3.5"/>
  <circle cx="32" cy="32" r="3" fill="${fg}"/>${wordmark}
</svg>`;
}
