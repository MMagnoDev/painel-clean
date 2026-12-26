"use client";

import React, { useEffect, useState } from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { isFullCustomLogo } from "@/domain/brand";
import { shouldUseLightForeground } from "@/lib/gradient";
import { getBrandFont } from "@/lib/brand-fonts";
import { BrandLockup, BrandLockupVariant, BrandSymbol, getBrandSvgString } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

type SurfaceChoice = "brand" | "dark" | "light" | "grad";

export function VersionsSection({ brand }: { brand: BrandIdentity }) {
  const fullCustom = isFullCustomLogo(brand);
  const hasStandaloneSymbol = Boolean(
    brand.symbolLogo?.svgMarkup || brand.symbolLogo?.imageUrl
  );

  const [heroSurface, setHeroSurface] = useState<SurfaceChoice>("brand");
  const [symbolSurface, setSymbolSurface] = useState<SurfaceChoice>("light");
  const [wordmarkSurface, setWordmarkSurface] = useState<SurfaceChoice>(
    fullCustom ? "dark" : "light"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setWordmarkSurface(fullCustom ? "dark" : "light");
  }, [brand.id, fullCustom]);

  const brandFont = getBrandFont(brand.fontFamily);
  const brandPrimaryHex = brand.colors[0]?.hex ?? "#2B7DE9";
  const isBrandDark = shouldUseLightForeground(brandPrimaryHex);

  const surfaceToStyle = (
    s: SurfaceChoice
  ): {
    bg: React.CSSProperties;
    variant: BrandLockupVariant;
    customFg?: string;
    isDark: boolean;
    borderColor: string;
  } => {
    if (s === "grad") {
      return {
        bg: { background: "var(--grad)" },
        variant: isBrandDark ? "on-brand" : "primary",
        customFg: isBrandDark ? "#FFFFFF" : "#0A0B0F",
        isDark: isBrandDark,
        borderColor: isBrandDark ? "rgba(255,255,255,0.1)" : "rgba(11,13,18,0.08)",
      };
    }
    if (s === "brand") {
      return {
        bg: { backgroundColor: brandPrimaryHex },
        variant: isBrandDark ? "on-brand" : "primary",
        customFg: isBrandDark ? "#FFFFFF" : "#0A0B0F",
        isDark: isBrandDark,
        borderColor: isBrandDark ? "rgba(255,255,255,0.1)" : "rgba(11,13,18,0.08)",
      };
    }
    if (s === "dark") {
      return {
        bg: { backgroundColor: "#0B0D12" },
        variant: "inverted",
        isDark: true,
        borderColor: "rgba(255,255,255,0.09)",
      };
    }
    // Authentic white specimen plate — high contrast in both Light and Dark themes
    return {
      bg: { backgroundColor: "#FFFFFF" },
      variant: "primary",
      customFg: "#0A0B0F",
      isDark: false,
      borderColor: "var(--rule)",
    };
  };

  const copySvg = async (key: string, variant: BrandLockupVariant, symbolOnly = false) => {
    await navigator.clipboard.writeText(getBrandSvgString(brand, variant, symbolOnly));
    setCopiedId(key);
    setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 1600);
  };

  const hero = surfaceToStyle(heroSurface);
  const sym = surfaceToStyle(symbolSurface);
  const wm = surfaceToStyle(wordmarkSurface);

  const renderTabs = (
    current: SurfaceChoice,
    onChange: (s: SurfaceChoice) => void,
    isDark: boolean,
    includeGrad = false
  ) => {
    const options: { id: SurfaceChoice; label: string }[] = includeGrad
      ? [
          { id: "light", label: "Padrão" },
          { id: "brand", label: "Marca" },
          { id: "dark", label: "Escuro" },
          { id: "grad", label: "Degradê" },
        ]
      : [
          { id: "light", label: "Padrão" },
          { id: "brand", label: "Marca" },
          { id: "dark", label: "Escuro" },
        ];

    return (
      <div
        className="inline-flex items-center gap-0.5 p-1 rounded-full relative z-20 border"
        style={{
          backgroundColor: isDark ? "rgba(11,13,18,0.34)" : "rgba(11,13,18,0.06)",
          borderColor: isDark ? "rgba(255,255,255,0.16)" : "rgba(11,13,18,0.09)",
        }}
      >
        {options.map((t) => {
          const active = current === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(t.id);
              }}
              aria-pressed={active}
              className="px-3 h-7 text-[11.5px] font-medium rounded-full cursor-pointer bm-state-transition"
              style={{
                backgroundColor: active
                  ? isDark
                    ? "#FFFFFF"
                    : "#0B0D12"
                  : "transparent",
                color: active
                  ? isDark
                    ? "#0B0D12"
                    : "#FFFFFF"
                  : isDark
                    ? "rgba(255,255,255,0.9)"
                    : "rgba(11,13,18,0.78)",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <BrandMediaSection
      id="versoes"
      title="Logos"
      subtitle="O lockup é a assinatura principal. Use o símbolo isolado em espaços quadrados e o wordmark em faixas estreitas. Clique em qualquer cartão para copiar o SVG."
    >
      <div className="space-y-3.5">
        {/* Primary Full-Width Showcase Card */}
        <div
          onClick={() => copySvg("lockup", hero.variant)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              copySvg("lockup", hero.variant);
            }
          }}
          className="group bm-card-interactive relative rounded-2xl border p-6 sm:p-8 min-h-[420px] sm:min-h-[520px] lg:min-h-[66vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-300 ease-[var(--ease)]"
          style={{
            ...hero.bg,
            borderColor: hero.borderColor,
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            {renderTabs(heroSurface, setHeroSurface, hero.isDark, true)}
            {copiedId === "lockup" && (
              <span
                className="text-[11px] font-medium px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: hero.isDark ? "rgba(255,255,255,0.16)" : "rgba(11,13,18,0.08)",
                  color: hero.isDark ? "#FFFFFF" : "#0B0D12",
                }}
              >
                SVG copiado
              </span>
            )}
          </div>

          <div className="my-auto py-8 flex items-center justify-center scale-75 sm:scale-90 lg:scale-100 transition-transform duration-300 ease-[var(--ease)] group-hover:scale-[0.77] sm:group-hover:scale-[0.92] lg:group-hover:scale-[1.02]">
            <BrandLockup
              brand={brand}
              variant={hero.variant}
              customFg={hero.customFg}
              size={fullCustom ? 188 : 120}
            />
          </div>
        </div>

        {/* Bottom 2 Side-by-Side Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div
            onClick={() =>
              fullCustom && !hasStandaloneSymbol
                ? copySvg("positive", sym.variant, false)
                : copySvg("symbol", sym.variant, true)
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (fullCustom && !hasStandaloneSymbol) {
                  copySvg("positive", sym.variant, false);
                } else {
                  copySvg("symbol", sym.variant, true);
                }
              }
            }}
            className="group bm-card-interactive relative rounded-2xl border p-6 sm:p-8 min-h-[280px] sm:min-h-[340px] lg:min-h-[38vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-300 ease-[var(--ease)]"
            style={{
              ...sym.bg,
              borderColor: sym.borderColor,
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              {renderTabs(symbolSurface, setSymbolSurface, sym.isDark)}
              {(copiedId === "symbol" || copiedId === "positive") && (
                <span className="text-[11px] font-medium" style={{ color: sym.isDark ? "#FFFFFF" : "var(--success)" }}>
                  SVG copiado
                </span>
              )}
            </div>

            <div className="my-auto py-6 flex items-center justify-center transition-transform duration-300 ease-[var(--ease)] group-hover:scale-[1.03]">
              {fullCustom && !hasStandaloneSymbol ? (
                <BrandLockup brand={brand} variant={sym.variant} customFg={sym.customFg} size={148} />
              ) : (
                <BrandSymbol
                  brand={brand}
                  variant={sym.variant}
                  customFg={sym.customFg}
                  size={hasStandaloneSymbol ? 116 : 104}
                />
              )}
            </div>
          </div>

          <div
            onClick={() => copySvg("wordmark", wm.variant, false)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                copySvg("wordmark", wm.variant, false);
              }
            }}
            className="group bm-card-interactive relative rounded-2xl border p-6 sm:p-8 min-h-[280px] sm:min-h-[340px] lg:min-h-[38vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-300 ease-[var(--ease)]"
            style={{
              ...wm.bg,
              borderColor: wm.borderColor,
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              {renderTabs(wordmarkSurface, setWordmarkSurface, wm.isDark)}
              {copiedId === "wordmark" && (
                <span className="text-[11px] font-medium" style={{ color: wm.isDark ? "#FFFFFF" : "var(--success)" }}>
                  SVG copiado
                </span>
              )}
            </div>

            <div className="my-auto py-6 flex items-center justify-center transition-transform duration-300 ease-[var(--ease)] group-hover:scale-[1.03]">
              {fullCustom ? (
                <BrandLockup brand={brand} variant={wm.variant} customFg={wm.customFg} size={148} />
              ) : (
                <span
                  style={{
                    fontFamily: brandFont.cssFamily,
                    fontWeight: brandFont.displayWeight,
                    fontSize: "clamp(2.75rem, 4.5vw, 4.25rem)",
                    letterSpacing: "-0.03em",
                    color: wm.isDark ? "#FFFFFF" : "#0B0D12",
                  }}
                >
                  {brand.name}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
