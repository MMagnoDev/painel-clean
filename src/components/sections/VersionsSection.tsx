"use client";

import React, { useEffect, useRef, useState } from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { isFullCustomLogo } from "@/domain/brand";
import { shouldUseLightForeground } from "@/lib/gradient";
import { getBrandFont } from "@/lib/brand-fonts";
import { BrandLockup, BrandLockupVariant, BrandSymbol, getBrandSvgString } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

type SurfaceChoice = "brand" | "dark" | "light" | "grad";

const SURFACE_LABELS: Record<SurfaceChoice, string> = {
  light: "Fundo claro",
  brand: "Cor da marca",
  dark: "Fundo escuro",
  grad: "Degradê oficial",
};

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
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  useEffect(() => {
    setWordmarkSurface(fullCustom ? "dark" : "light");
  }, [brand.id, fullCustom]);

  const lockupTipRef = useRef<HTMLDivElement>(null);
  const symbolTipRef = useRef<HTMLDivElement>(null);
  const wordmarkTipRef = useRef<HTMLDivElement>(null);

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
        borderColor: isBrandDark ? "rgba(255,255,255,0.12)" : "rgba(11,13,18,0.1)",
      };
    }
    if (s === "brand") {
      return {
        bg: { backgroundColor: brandPrimaryHex },
        variant: isBrandDark ? "on-brand" : "primary",
        customFg: isBrandDark ? "#FFFFFF" : "#0A0B0F",
        isDark: isBrandDark,
        borderColor: isBrandDark ? "rgba(255,255,255,0.12)" : "rgba(11,13,18,0.1)",
      };
    }
    if (s === "dark") {
      return {
        bg: { backgroundColor: "#0B0D12" },
        variant: "inverted",
        customFg: undefined,
        isDark: true,
        borderColor: "rgba(255,255,255,0.1)",
      };
    }
    // Authentic white paper specimen plate — high contrast in both Light and Dark themes
    return {
      bg: { backgroundColor: "#FFFFFF" },
      variant: "primary",
      customFg: "#0A0B0F",
      isDark: false,
      borderColor: "var(--rule-strong)",
    };
  };

  const copySvg = async (key: string, variant: BrandLockupVariant, symbolOnly = false) => {
    await navigator.clipboard.writeText(getBrandSvgString(brand, variant, symbolOnly));
    setCopiedId(key);
    setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 1600);
  };

  // Zero React re-renders on mousemove: position tooltip directly with transform3d & clamp near edges
  const handleCardMove =
    (ref: React.RefObject<HTMLDivElement | null>) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      const tipEl = ref.current;
      if (!tipEl) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const tipW = tipEl.offsetWidth || 168;
      const rawX = e.clientX - rect.left + 14;
      const x = Math.min(Math.max(12, rawX), Math.max(12, rect.width - tipW - 12));
      const y = Math.max(12, e.clientY - rect.top - 18);
      tipEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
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
        className="inline-flex items-center gap-0.5 p-1 rounded-full relative z-20 backdrop-blur-md border"
        style={{
          backgroundColor: isDark ? "rgba(11,13,18,0.34)" : "rgba(11,13,18,0.06)",
          borderColor: isDark ? "rgba(255,255,255,0.18)" : "rgba(11,13,18,0.1)",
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
              className="px-3 h-7 text-[11.5px] font-medium rounded-full cursor-pointer transition-[background-color,color,transform] duration-200 ease-[var(--ease)] active:scale-[0.97]"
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

  const renderFloatingTooltip = (
    cardKey: string,
    ref: React.RefObject<HTMLDivElement | null>
  ) => {
    const isVisible = hoveredCard === cardKey;
    const isCopied = copiedId === cardKey;
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="hidden lg:flex pointer-events-none absolute top-0 left-0 z-30 items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium text-white shadow-lg border border-white/15 transition-opacity duration-150"
        style={{
          opacity: isVisible ? 1 : 0,
          backgroundColor: isCopied ? "var(--success)" : "#111216",
          transform: "translate3d(-999px, -999px, 0)",
        }}
      >
        {isCopied ? (
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
            <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
            <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M3 11V3.5C3 3.22 3.22 3 3.5 3H11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        )}
        <span>{isCopied ? "SVG copiado" : "Clique para copiar SVG"}</span>
      </div>
    );
  };

  const renderPlateFooter = (
    plateTitle: string,
    surface: SurfaceChoice,
    isDark: boolean,
    isCopied: boolean
  ) => (
    <div
      className="flex items-center justify-between gap-3 pt-4 border-t text-[11px]"
      style={{
        borderColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(11,13,18,0.08)",
        color: isDark ? "rgba(255,255,255,0.72)" : "rgba(11,13,18,0.64)",
      }}
    >
      <span className="font-medium" style={{ color: isDark ? "rgba(255,255,255,0.9)" : "#0B0D12" }}>
        {plateTitle}
      </span>
      <span className="tabular-nums">
        {isCopied ? "SVG copiado ✓" : SURFACE_LABELS[surface]}
      </span>
    </div>
  );

  return (
    <BrandMediaSection
      id="versoes"
      title="Logos"
      subtitle="O lockup é a assinatura principal. Use o símbolo isolado em espaços quadrados e o wordmark em faixas estreitas. Clique em qualquer cartão para copiar o SVG."
    >
      <div className="space-y-3.5">
        {/* Primary Full-Width Showcase Plate */}
        <div
          onClick={() => copySvg("lockup", hero.variant)}
          onMouseEnter={() => setHoveredCard("lockup")}
          onMouseMove={handleCardMove(lockupTipRef)}
          onMouseLeave={() => setHoveredCard(null)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              copySvg("lockup", hero.variant);
            }
          }}
          className="group bm-card-interactive relative rounded-2xl border p-6 sm:p-8 min-h-[420px] sm:min-h-[520px] lg:min-h-[66vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-400 ease-[var(--ease)]"
          style={{
            ...hero.bg,
            borderColor: hero.borderColor,
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          {renderFloatingTooltip("lockup", lockupTipRef)}

          <div className="flex items-center justify-between gap-2">
            {renderTabs(heroSurface, setHeroSurface, hero.isDark, true)}
            <span
              className="lg:hidden text-[11px] font-medium px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: hero.isDark ? "rgba(255,255,255,0.14)" : "rgba(11,13,18,0.06)",
                color: hero.isDark ? "#FFFFFF" : "#0B0D12",
              }}
            >
              {copiedId === "lockup" ? "SVG copiado" : "Toque para copiar"}
            </span>
          </div>

          <div className="my-auto py-8 flex items-center justify-center scale-75 sm:scale-90 lg:scale-100 transition-transform duration-500 ease-[var(--ease)] group-hover:scale-[0.78] sm:group-hover:scale-[0.93] lg:group-hover:scale-[1.03]">
            <BrandLockup
              brand={brand}
              variant={hero.variant}
              customFg={hero.customFg}
              size={fullCustom ? 188 : 120}
            />
          </div>

          {renderPlateFooter("Assinatura principal · Lockup", heroSurface, hero.isDark, copiedId === "lockup")}
        </div>

        {/* Bottom 2 Side-by-Side Comparison Plates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Left Plate: Símbolo OR Versão Positiva */}
          <div
            onClick={() =>
              fullCustom && !hasStandaloneSymbol
                ? copySvg("positive", sym.variant, false)
                : copySvg("symbol", sym.variant, true)
            }
            onMouseEnter={() => setHoveredCard("symbol")}
            onMouseMove={handleCardMove(symbolTipRef)}
            onMouseLeave={() => setHoveredCard(null)}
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
            className="group bm-card-interactive relative rounded-2xl border p-6 sm:p-8 min-h-[300px] sm:min-h-[360px] lg:min-h-[40vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-400 ease-[var(--ease)]"
            style={{
              ...sym.bg,
              borderColor: sym.borderColor,
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            {renderFloatingTooltip("symbol", symbolTipRef)}

            <div className="flex items-center justify-between gap-2">
              {renderTabs(symbolSurface, setSymbolSurface, sym.isDark)}
              {(copiedId === "symbol" || copiedId === "positive") && (
                <span className="lg:hidden text-[11px] font-medium" style={{ color: sym.isDark ? "#FFFFFF" : "var(--success)" }}>
                  Copiado
                </span>
              )}
            </div>

            <div className="my-auto py-6 flex items-center justify-center transition-transform duration-500 ease-[var(--ease)] group-hover:scale-[1.05]">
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

            {renderPlateFooter(
              fullCustom && !hasStandaloneSymbol ? "Versão positiva" : "Símbolo isolado",
              symbolSurface,
              sym.isDark,
              copiedId === "symbol" || copiedId === "positive"
            )}
          </div>

          {/* Right Plate: Versão Negativa OR Wordmark */}
          <div
            onClick={() => copySvg("wordmark", wm.variant, false)}
            onMouseEnter={() => setHoveredCard("wordmark")}
            onMouseMove={handleCardMove(wordmarkTipRef)}
            onMouseLeave={() => setHoveredCard(null)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                copySvg("wordmark", wm.variant, false);
              }
            }}
            className="group bm-card-interactive relative rounded-2xl border p-6 sm:p-8 min-h-[300px] sm:min-h-[360px] lg:min-h-[40vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-400 ease-[var(--ease)]"
            style={{
              ...wm.bg,
              borderColor: wm.borderColor,
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            {renderFloatingTooltip("wordmark", wordmarkTipRef)}

            <div className="flex items-center justify-between gap-2">
              {renderTabs(wordmarkSurface, setWordmarkSurface, wm.isDark)}
              {copiedId === "wordmark" && (
                <span className="lg:hidden text-[11px] font-medium" style={{ color: wm.isDark ? "#FFFFFF" : "var(--success)" }}>
                  Copiado
                </span>
              )}
            </div>

            <div className="my-auto py-6 flex items-center justify-center transition-transform duration-500 ease-[var(--ease)] group-hover:scale-[1.035]">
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

            {renderPlateFooter(
              fullCustom ? "Versão em alto contraste" : "Wordmark tipográfico",
              wordmarkSurface,
              wm.isDark,
              copiedId === "wordmark"
            )}
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
