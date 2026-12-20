"use client";

import React, { useRef, useState } from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandLockup, BrandLockupVariant, BrandSymbol, getBrandSvgString } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

type SurfaceChoice = "brand" | "dark" | "light" | "grad";

export function VersionsSection({ brand }: { brand: BrandIdentity }) {
  const [heroSurface, setHeroSurface] = useState<SurfaceChoice>("brand");
  const [symbolSurface, setSymbolSurface] = useState<SurfaceChoice>("light");
  const [wordmarkSurface, setWordmarkSurface] = useState<SurfaceChoice>("light");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const lockupTipRef = useRef<HTMLDivElement>(null);
  const symbolTipRef = useRef<HTMLDivElement>(null);
  const wordmarkTipRef = useRef<HTMLDivElement>(null);

  const surfaceToStyle = (
    s: SurfaceChoice
  ): { bg: React.CSSProperties; variant: BrandLockupVariant; isDark: boolean } => {
    if (s === "grad") {
      return { bg: { background: "var(--grad)" }, variant: "on-brand", isDark: true };
    }
    if (s === "brand") {
      return { bg: { backgroundColor: brand.colors[0]?.hex ?? "#2B7DE9" }, variant: "on-brand", isDark: true };
    }
    if (s === "dark") {
      return { bg: { backgroundColor: "#0B0D12" }, variant: "inverted", isDark: true };
    }
    return { bg: { backgroundColor: "var(--surface)" }, variant: "primary", isDark: false };
  };

  const copySvg = async (key: string, variant: BrandLockupVariant, symbolOnly = false) => {
    await navigator.clipboard.writeText(getBrandSvgString(brand, variant, symbolOnly));
    setCopiedId(key);
    setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 1600);
  };

  const downloadSvg = (variant: BrandLockupVariant, symbolOnly = false) => {
    const svg = getBrandSvgString(brand, variant, symbolOnly);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${brand.id}-${symbolOnly ? "simbolo" : "logo"}-${variant}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Zero React re-renders on mousemove: position tooltip directly with transform3d
  const handleCardMove =
    (ref: React.RefObject<HTMLDivElement | null>) =>
    (e: React.MouseEvent<HTMLDivElement>) => {
      const tipEl = ref.current;
      if (!tipEl) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left + 14;
      const y = e.clientY - rect.top - 16;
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
        className="inline-flex items-center gap-0.5 p-0.5 rounded-full relative z-20"
        style={{ backgroundColor: isDark ? "rgba(255,255,255,0.14)" : "var(--surface-recessed)" }}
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
              className="px-2.5 h-6 text-[11px] font-medium rounded-full cursor-pointer bm-state-transition"
              style={{
                backgroundColor: active
                  ? isDark
                    ? "rgba(255,255,255,0.24)"
                    : "var(--surface)"
                  : "transparent",
                color: isDark
                  ? active
                    ? "#FFFFFF"
                    : "rgba(255,255,255,0.72)"
                  : active
                    ? "var(--ink)"
                    : "var(--muted)",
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
        className="hidden lg:flex pointer-events-none absolute top-0 left-0 z-30 items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium text-white shadow-lg transition-opacity duration-150"
        style={{
          opacity: isVisible ? 1 : 0,
          backgroundColor: isCopied ? "#166534" : "#111216",
          transform: "translate3d(-999px, -999px, 0)",
        }}
      >
        <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
          <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M3 11V3.5C3 3.22 3.22 3 3.5 3H11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <span>{isCopied ? "SVG copiado" : "Clique para copiar SVG"}</span>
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
          className="group bm-card-interactive relative rounded-2xl p-6 sm:p-8 min-h-[420px] sm:min-h-[520px] lg:min-h-[68vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,box-shadow,transform] duration-500 ease-[var(--ease)]"
          style={{ ...hero.bg, boxShadow: "var(--shadow-subtle)" }}
        >
          {renderFloatingTooltip("lockup", lockupTipRef)}

          <div className="flex items-center justify-between gap-2">
            {renderTabs(heroSurface, setHeroSurface, hero.isDark, true)}
            <span
              className="lg:hidden text-[11px] font-medium px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: hero.isDark ? "rgba(255,255,255,0.14)" : "var(--surface-recessed)",
                color: hero.isDark ? "#FFFFFF" : "var(--ink-2)",
              }}
            >
              {copiedId === "lockup" ? "SVG copiado" : "Toque para copiar"}
            </span>
          </div>

          <div className="my-auto py-8 flex items-center justify-center scale-75 sm:scale-90 lg:scale-100 transition-transform duration-500 ease-[var(--ease)] group-hover:scale-[0.78] sm:group-hover:scale-[0.93] lg:group-hover:scale-[1.03]">
            <BrandLockup brand={brand} variant={hero.variant} size={96} />
          </div>

          <div className="flex items-center justify-between text-[11.5px] relative z-20">
            <span style={{ color: hero.isDark ? "rgba(255,255,255,0.75)" : "var(--muted)" }}>
              Principal
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                downloadSvg(hero.variant);
              }}
              className="opacity-75 hover:opacity-100 underline underline-offset-2 cursor-pointer transition-opacity duration-150"
              style={{ color: hero.isDark ? "#FFFFFF" : "var(--ink)" }}
            >
              Baixar .svg
            </button>
          </div>
        </div>

        {/* Bottom 2 Side-by-Side Cards: Símbolo & Wordmark */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Símbolo */}
          <div
            onClick={() => copySvg("symbol", sym.variant, true)}
            onMouseEnter={() => setHoveredCard("symbol")}
            onMouseMove={handleCardMove(symbolTipRef)}
            onMouseLeave={() => setHoveredCard(null)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                copySvg("symbol", sym.variant, true);
              }
            }}
            className="group bm-card-interactive relative rounded-2xl p-6 sm:p-8 min-h-[280px] sm:min-h-[340px] lg:min-h-[38vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,box-shadow,transform] duration-500 ease-[var(--ease)]"
            style={{ ...sym.bg, boxShadow: "var(--shadow-subtle)" }}
          >
            {renderFloatingTooltip("symbol", symbolTipRef)}

            <div className="flex items-center justify-between gap-2">
              {renderTabs(symbolSurface, setSymbolSurface, sym.isDark)}
              {copiedId === "symbol" && (
                <span className="lg:hidden text-[11px] font-medium" style={{ color: sym.isDark ? "#FFFFFF" : "var(--success)" }}>
                  Copiado
                </span>
              )}
            </div>

            <div className="my-auto py-6 flex items-center justify-center transition-transform duration-500 ease-[var(--ease)] group-hover:scale-[1.05]">
              <BrandSymbol brand={brand} variant={sym.variant} size={88} />
            </div>

            <div className="flex items-center justify-between text-[11.5px] relative z-20">
              <span style={{ color: sym.isDark ? "rgba(255,255,255,0.75)" : "var(--muted)" }}>
                Símbolo
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadSvg(sym.variant, true);
                }}
                className="opacity-75 hover:opacity-100 underline underline-offset-2 cursor-pointer transition-opacity duration-150"
                style={{ color: sym.isDark ? "#FFFFFF" : "var(--ink)" }}
              >
                Baixar .svg
              </button>
            </div>
          </div>

          {/* Wordmark */}
          <div
            onClick={() => copySvg("wordmark", wm.variant)}
            onMouseEnter={() => setHoveredCard("wordmark")}
            onMouseMove={handleCardMove(wordmarkTipRef)}
            onMouseLeave={() => setHoveredCard(null)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                copySvg("wordmark", wm.variant);
              }
            }}
            className="group bm-card-interactive relative rounded-2xl p-6 sm:p-8 min-h-[280px] sm:min-h-[340px] lg:min-h-[38vh] flex flex-col justify-between cursor-pointer overflow-hidden transition-[background-color,box-shadow,transform] duration-500 ease-[var(--ease)]"
            style={{ ...wm.bg, boxShadow: "var(--shadow-subtle)" }}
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
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 600,
                  fontSize: "clamp(2.75rem, 4.5vw, 4.25rem)",
                  letterSpacing: "-0.04em",
                  color: wm.isDark ? "#FFFFFF" : "#0B0D12",
                }}
              >
                {brand.name}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11.5px] relative z-20">
              <span style={{ color: wm.isDark ? "rgba(255,255,255,0.75)" : "var(--muted)" }}>
                Wordmark
              </span>
              <span style={{ color: wm.isDark ? "rgba(255,255,255,0.65)" : "var(--muted)" }}>
                DM Sans 600
              </span>
            </div>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
