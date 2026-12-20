"use client";

import React from "react";
import { BrandIdentity, SymbolKey } from "@/lib/brandmedia-data";
import { isFullCustomLogo } from "@/domain/brand";
import { sanitizeSafeImageUrl } from "@/lib/security";
import { parseAndNormalizeSvg } from "@/lib/svg-motion";
import { getBrandFont } from "@/lib/brand-fonts";
import { CustomLogoSvg, getRasterLogoFilter } from "./CustomLogoSvg";

export type BrandLockupVariant = "primary" | "inverted" | "on-brand";

interface SymbolPathsProps {
  symbolKey: SymbolKey;
  fg: string;
  accent: string;
}

export function SymbolPrimitives({ symbolKey, fg, accent }: SymbolPathsProps) {
  switch (symbolKey) {
    case "kanto":
      return (
        <>
          <path
            className="draw-part"
            d="M8 8H42L56 22V56H8V8Z"
            stroke={fg}
            strokeWidth="3.5"
            strokeLinejoin="miter"
            fill="none"
          />
          <circle
            className="draw-part"
            cx="32"
            cy="32"
            r="13"
            stroke={fg}
            strokeWidth="3.5"
            fill="none"
          />
          <line
            className="draw-part"
            x1="20"
            y1="44"
            x2="44"
            y2="20"
            stroke={accent}
            strokeWidth="3.5"
          />
          <circle className="brand-dot" cx="32" cy="32" r="3.2" fill={fg} />
        </>
      );
    case "norte":
      return (
        <>
          <circle
            className="draw-part"
            cx="32"
            cy="32"
            r="23"
            stroke={fg}
            strokeWidth="3.5"
            fill="none"
          />
          <circle
            className="draw-part"
            cx="32"
            cy="32"
            r="11"
            stroke={fg}
            strokeWidth="3.5"
            fill="none"
          />
          <line
            className="draw-part"
            x1="32"
            y1="9"
            x2="32"
            y2="21"
            stroke={accent}
            strokeWidth="3.5"
          />
          <circle className="brand-dot" cx="32" cy="32" r="3.5" fill={accent} />
        </>
      );
    case "verve":
      return (
        <>
          <path
            className="draw-part"
            d="M14 48C14 28 24 14 48 14"
            stroke={fg}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            className="draw-part"
            d="M50 16C50 36 40 50 16 50"
            stroke={fg}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle className="brand-dot" cx="32" cy="32" r="4.5" fill={accent} />
        </>
      );
    case "lumen":
      return (
        <>
          <ellipse
            className="draw-part"
            cx="32"
            cy="32"
            rx="24"
            ry="15"
            stroke={fg}
            strokeWidth="3.5"
            fill="none"
          />
          <circle
            className="draw-part"
            cx="32"
            cy="32"
            r="8"
            stroke={fg}
            strokeWidth="3.5"
            fill="none"
          />
          <circle className="brand-dot" cx="32" cy="32" r="3.2" fill={accent} />
        </>
      );
    case "brasa":
      return (
        <>
          <rect
            className="draw-part"
            x="10"
            y="10"
            width="44"
            height="44"
            rx="22"
            stroke={fg}
            strokeWidth="3.5"
            fill="none"
          />
          <path
            className="draw-part"
            d="M20 40C24 28 36 22 46 22"
            stroke={accent}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle className="brand-dot" cx="32" cy="34" r="3" fill={fg} />
        </>
      );
    case "silo":
      return (
        <>
          <path
            className="draw-part"
            d="M16 54V26C16 17.163 23.163 10 32 10C40.837 10 48 17.163 48 26V54H16Z"
            stroke={fg}
            strokeWidth="3.5"
            fill="none"
          />
          <line
            className="draw-part"
            x1="32"
            y1="10"
            x2="32"
            y2="54"
            stroke={accent}
            strokeWidth="3.5"
          />
          <circle className="brand-dot" cx="32" cy="32" r="3.5" fill={fg} />
        </>
      );
  }
}

export function getBrandColorsForVariant(
  brand: BrandIdentity,
  variant: BrandLockupVariant
): { fg: string; accent: string } {
  const mainColor = brand.colors[0]?.hex ?? "#1D4ED8";
  const accentColor = brand.colors[1]?.hex ?? "#F59E0B";

  if (variant === "inverted") {
    return { fg: "#FFFFFF", accent: accentColor };
  }
  if (variant === "on-brand") {
    return { fg: "#FFFFFF", accent: "#FFFFFF" };
  }
  return { fg: "#0A0B0F", accent: mainColor };
}

export function BrandSymbol({
  brand,
  variant = "primary",
  size = 48,
  className = "",
  customFg,
}: {
  brand: BrandIdentity;
  variant?: BrandLockupVariant;
  size?: number;
  className?: string;
  customFg?: string;
}) {
  const { fg, accent } = getBrandColorsForVariant(brand, variant);
  const resolvedFg = customFg ?? fg;
  const resolvedAccent = customFg ?? accent;
  const activeAsset = brand.symbolLogo ?? brand.customLogo;

  if (activeAsset?.svgMarkup) {
    return (
      <CustomLogoSvg
        brand={brand}
        asset={activeAsset}
        size={size}
        monochromeColor={resolvedFg}
        className={className}
      />
    );
  }

  const safeLogoUrl = sanitizeSafeImageUrl(activeAsset?.imageUrl);
  if (safeLogoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeLogoUrl}
        alt={brand.name}
        height={size}
        className={className}
        style={{
          height: size,
          width: "auto",
          maxWidth: "100%",
          objectFit: "contain",
          filter: getRasterLogoFilter(resolvedFg),
        }}
      />
    );
  }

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
      <SymbolPrimitives symbolKey={brand.symbolKey} fg={resolvedFg} accent={resolvedAccent} />
    </svg>
  );
}

export function BrandWordmark({
  brand,
  variant = "primary",
  size = 64,
  className = "",
  customFg,
}: {
  brand: BrandIdentity;
  variant?: BrandLockupVariant;
  size?: number;
  className?: string;
  customFg?: string;
}) {
  const { fg } = getBrandColorsForVariant(brand, variant);
  const resolvedFg = customFg ?? fg;
  const brandFont = getBrandFont(brand.fontFamily);

  const safeWordmarkUrl = sanitizeSafeImageUrl(brand.wordmarkLogo?.imageUrl);
  const hasWordmarkAsset = Boolean(
    brand.wordmarkLogo?.svgMarkup || safeWordmarkUrl
  );

  if (hasWordmarkAsset) {
    return (
      <div
        className={`inline-flex items-center justify-center ${className}`}
        role="img"
        aria-label={brand.name}
      >
        <CustomLogoSvg
          brand={brand}
          asset={brand.wordmarkLogo}
          size={size}
          monochromeColor={resolvedFg}
        />
      </div>
    );
  }

  return (
    <span
      className={className}
      style={{
        fontFamily: brandFont.cssFamily,
        fontWeight: brandFont.displayWeight,
        fontSize: `${Math.round(size * 0.56)}px`,
        letterSpacing: "-0.03em",
        color: resolvedFg,
        lineHeight: 1.05,
      }}
    >
      {brand.name}
    </span>
  );
}

export function BrandLockup({
  brand,
  variant = "primary",
  symbolOnly = false,
  size = 40,
  className = "",
  customFg,
}: {
  brand: BrandIdentity;
  variant?: BrandLockupVariant;
  symbolOnly?: boolean;
  size?: number;
  className?: string;
  customFg?: string;
}) {
  const colors = getBrandColorsForVariant(brand, variant);
  const fg = customFg ?? colors.fg;
  const accent = customFg ?? colors.accent;
  const brandFont = getBrandFont(brand.fontFamily);

  const safeLogoUrl = sanitizeSafeImageUrl(brand.customLogo?.imageUrl);
  const hasCustomLogo = Boolean(brand.customLogo?.svgMarkup || safeLogoUrl);

  if (symbolOnly) {
    return (
      <BrandSymbol
        brand={brand}
        variant={variant}
        size={size}
        customFg={fg}
        className={className}
      />
    );
  }

  if (hasCustomLogo) {
    // Default/smart behavior: do NOT repeat brand.name next to a logo that already contains the wordmark
    if (isFullCustomLogo(brand)) {
      return (
        <div
          className={`inline-flex items-center justify-center ${className}`}
          role="img"
          aria-label={brand.name}
        >
          <CustomLogoSvg
            brand={brand}
            asset={brand.customLogo}
            size={size}
            monochromeColor={fg}
          />
        </div>
      );
    }

    return (
      <div className={`inline-flex items-center gap-3 ${className}`} role="img" aria-label={brand.name}>
        <CustomLogoSvg
          brand={brand}
          asset={brand.customLogo}
          size={size}
          monochromeColor={fg}
        />
        <span
          style={{
            color: fg,
            fontFamily: brandFont.cssFamily,
            fontWeight: brandFont.displayWeight,
            fontSize: `${Math.round(size * 0.56)}px`,
            letterSpacing: "-0.025em",
            lineHeight: 1,
          }}
        >
          {brand.name}
        </span>
      </div>
    );
  }

  const width = symbolOnly ? size : Math.round(size * 3.35);

  return (
    <svg
      width={width}
      height={size}
      viewBox={symbolOnly ? "0 0 64 64" : "0 0 214 64"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={brand.name}
    >
      <SymbolPrimitives symbolKey={brand.symbolKey} fg={fg} accent={accent} />
      {!symbolOnly && (
        <text
          x="74"
          y="43"
          fill={fg}
          fontFamily={brandFont.cssFamily}
          fontSize="33"
          fontWeight={brandFont.displayWeight}
          letterSpacing="-1.1"
        >
          {brand.name}
        </text>
      )}
    </svg>
  );
}

function getSymbolSvgMarkup(symbolKey: SymbolKey, fg: string, accent: string): string {
  switch (symbolKey) {
    case "kanto":
      return `<path d="M8 8H42L56 22V56H8V8Z" stroke="${fg}" stroke-width="3.5" stroke-linejoin="miter"/>
  <circle cx="32" cy="32" r="13" stroke="${fg}" stroke-width="3.5"/>
  <line x1="20" y1="44" x2="44" y2="20" stroke="${accent}" stroke-width="3.5"/>
  <circle cx="32" cy="32" r="3.2" fill="${fg}"/>`;
    case "norte":
      return `<circle cx="32" cy="32" r="23" stroke="${fg}" stroke-width="3.5"/>
  <circle cx="32" cy="32" r="11" stroke="${fg}" stroke-width="3.5"/>
  <line x1="32" y1="9" x2="32" y2="21" stroke="${accent}" stroke-width="3.5"/>
  <circle cx="32" cy="32" r="3.5" fill="${accent}"/>`;
    case "verve":
      return `<path d="M14 48C14 28 24 14 48 14" stroke="${fg}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M50 16C50 36 40 50 16 50" stroke="${fg}" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="32" cy="32" r="4.5" fill="${accent}"/>`;
    case "lumen":
      return `<ellipse cx="32" cy="32" rx="24" ry="15" stroke="${fg}" stroke-width="3.5"/>
  <circle cx="32" cy="32" r="8" stroke="${fg}" stroke-width="3.5"/>
  <circle cx="32" cy="32" r="3.2" fill="${accent}"/>`;
    case "brasa":
      return `<rect x="10" y="10" width="44" height="44" rx="22" stroke="${fg}" stroke-width="3.5"/>
  <path d="M20 40C24 28 36 22 46 22" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="32" cy="34" r="3" fill="${fg}"/>`;
    case "silo":
      return `<path d="M16 54V26C16 17.163 23.163 10 32 10C40.837 10 48 17.163 48 26V54H16Z" stroke="${fg}" stroke-width="3.5"/>
  <line x1="32" y1="10" x2="32" y2="54" stroke="${accent}" stroke-width="3.5"/>
  <circle cx="32" cy="32" r="3.5" fill="${fg}"/>`;
  }
}

export function getBrandSvgString(
  brand: BrandIdentity,
  variant: BrandLockupVariant,
  symbolOnly = false,
  wordmarkOnly = false
): string {
  const { fg, accent } = getBrandColorsForVariant(brand, variant);
  const brandFont = getBrandFont(brand.fontFamily);
  const customMarkup = wordmarkOnly
    ? brand.wordmarkLogo?.svgMarkup
    : symbolOnly
      ? brand.symbolLogo?.svgMarkup ?? brand.customLogo?.svgMarkup
      : brand.customLogo?.svgMarkup;

  if (customMarkup) {
    const parsed = parseAndNormalizeSvg(customMarkup, fg);
    if (parsed) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${parsed.viewBox}" fill="none">\n  ${parsed.innerHtml}\n</svg>`;
    }
    return customMarkup;
  }

  if (wordmarkOnly) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 64" fill="none">\n  <text x="12" y="44" fill="${fg}" font-family="${brandFont.cssFamily.replace(/"/g, "'")}" font-size="36" font-weight="${brandFont.displayWeight}" letter-spacing="-1.1">${brand.name}</text>\n</svg>`;
  }

  const viewBox = symbolOnly ? "0 0 64 64" : "0 0 214 64";
  const body = getSymbolSvgMarkup(brand.symbolKey, fg, accent);
  const text = symbolOnly
    ? ""
    : `\n  <text x="74" y="43" fill="${fg}" font-family="${brandFont.cssFamily.replace(/"/g, "'")}" font-size="33" font-weight="${brandFont.displayWeight}" letter-spacing="-1.1">${brand.name}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="none">\n  ${body}${text}\n</svg>`;
}
