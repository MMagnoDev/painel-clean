"use client";

import React, { useEffect, useState } from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { isFullCustomLogo } from "@/domain/brand";
import { getContrastRatio, shouldUseLightForeground } from "@/lib/gradient";
import { getBrandFont } from "@/lib/brand-fonts";
import { BrandLockup, BrandSymbol, getBrandSvgString } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

type DisplayKind = "lockup" | "symbol" | "wordmark";

export function PlaygroundPanel({ brand }: { brand: BrandIdentity }) {
  const brandFont = getBrandFont(brand.fontFamily);
  const fullCustom = isFullCustomLogo(brand);
  const hasStandaloneSymbol = Boolean(
    brand.symbolLogo?.svgMarkup || brand.symbolLogo?.imageUrl
  );
  const hideSymbolMode = fullCustom && !hasStandaloneSymbol;
  const mainHex = brand.colors[0]?.hex ?? "#2B7DE9";
  const accentHex = brand.colors[1]?.hex ?? "#E5B869";

  const [bgSpec, setBgSpec] = useState<{ type: "solid" | "grad"; value: string; hexForContrast: string }>({
    type: "solid",
    value: mainHex,
    hexForContrast: mainHex,
  });
  const [displayKind, setDisplayKind] = useState<DisplayKind>("lockup");
  const [scalePct, setScalePct] = useState(100);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setBgSpec({
      type: "solid",
      value: mainHex,
      hexForContrast: mainHex,
    });
    setPhotoUrl(null);
  }, [brand.id, mainHex]);

  const MIN_ZOOM = 30;
  const MAX_ZOOM = 240;

  const clampZoom = (val: number) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(val)));

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    setScalePct((prev) => clampZoom(prev + (e.deltaY < 0 ? 10 : -10)));
  };

  useEffect(() => {
    if (hideSymbolMode && displayKind === "symbol") {
      setDisplayKind("lockup");
    }
  }, [hideSymbolMode, displayKind]);

  // Perceptually accurate dark/light mark selection
  const darkContrast = getContrastRatio("#0B0D12", bgSpec.hexForContrast);
  const lightContrast = getContrastRatio("#FFFFFF", bgSpec.hexForContrast);
  const autoDark = photoUrl ? false : !shouldUseLightForeground(bgSpec.hexForContrast);
  const activeVariant = autoDark ? "primary" : "on-brand";
  const explicitFg = autoDark ? "#0A0B0F" : "#FFFFFF";
  const activeContrast = autoDark ? darkContrast : lightContrast;
  const wcagGrade = activeContrast >= 7 ? "AAA" : activeContrast >= 4.5 ? "AA" : "Atenção";

  const swatches: { label: string; type: "solid" | "grad"; value: string; hexForContrast: string }[] = [
    { label: "Branco", type: "solid", value: "#FFFFFF", hexForContrast: "#FFFFFF" },
    { label: "Claro suave", type: "solid", value: brand.soft, hexForContrast: brand.soft },
    { label: "Papel neutro", type: "solid", value: "#EDEFF3", hexForContrast: "#EDEFF3" },
    { label: "Destaque", type: "solid", value: accentHex, hexForContrast: accentHex },
    { label: "Principal", type: "solid", value: mainHex, hexForContrast: mainHex },
    { label: "Escuro", type: "solid", value: "#0B0D12", hexForContrast: "#0B0D12" },
    { label: "Degradê", type: "grad", value: "var(--grad)", hexForContrast: mainHex },
  ];

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCopySvg = async () => {
    await navigator.clipboard.writeText(getBrandSvgString(brand, activeVariant, displayKind === "symbol"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const baseSize = displayKind === "symbol" ? 176 : 160;
  const zoomScale = scalePct / 100;

  return (
    <BrandMediaSection
      id="playground"
      title="Playground"
      subtitle="Teste a marca em qualquer cor ou sobre sua própria imagem. O contraste alterna automaticamente entre escuro e branco, exatamente como em layouts reais."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Live Preview Stage */}
        <div
          onWheel={handleStageWheel}
          className="lg:col-span-8 min-h-[440px] sm:min-h-[520px] lg:min-h-[64vh] rounded-2xl border relative flex items-center justify-center p-10 overflow-hidden transition-colors duration-400 ease-[var(--ease)]"
          style={{
            backgroundColor: !photoUrl && bgSpec.type === "solid" ? bgSpec.value : undefined,
            backgroundImage: photoUrl
              ? `url(${photoUrl})`
              : bgSpec.type === "grad"
                ? bgSpec.value
                : "none",
            backgroundSize: "cover",
            backgroundPosition: "center",
            borderColor: autoDark ? "var(--rule-strong)" : "rgba(255,255,255,0.12)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          {photoUrl && <div className="absolute inset-0 bg-black/28 pointer-events-none" />}

          {scalePct !== 100 && (
            <button
              type="button"
              onClick={() => setScalePct(100)}
              className="absolute top-3.5 right-3.5 z-20 px-2.5 h-7 rounded-full text-[11px] font-medium tabular-nums backdrop-blur-md border cursor-pointer transition-[transform,opacity] duration-150 hover:opacity-85 active:scale-[0.97]"
              style={{
                backgroundColor: autoDark ? "rgba(11,13,18,0.08)" : "rgba(255,255,255,0.16)",
                borderColor: autoDark ? "rgba(11,13,18,0.12)" : "rgba(255,255,255,0.2)",
                color: autoDark ? "#0B0D12" : "#FFFFFF",
              }}
            >
              {scalePct}% · Resetar
            </button>
          )}

          <div
            className="relative z-10 w-full flex items-center justify-center text-center transition-transform duration-200 ease-[var(--ease)] will-change-transform"
            style={{ transform: `scale(${zoomScale})` }}
          >
            <div
              key={displayKind}
              className="w-full flex items-center justify-center text-center cm-panel-swap"
            >
              {displayKind === "lockup" && (
                <BrandLockup
                  brand={brand}
                  variant={activeVariant}
                  customFg={explicitFg}
                  size={baseSize}
                />
              )}
              {displayKind === "symbol" && (
                <BrandSymbol
                  brand={brand}
                  variant={activeVariant}
                  customFg={explicitFg}
                  size={baseSize}
                />
              )}
              {displayKind === "wordmark" && (
                <span
                  className="block max-w-full text-center [text-wrap:balance]"
                  style={{
                    fontFamily: brandFont.cssFamily,
                    fontWeight: brandFont.displayWeight,
                    fontSize: `${Math.round(baseSize * (brand.name.length > 10 ? 0.42 : 0.56))}px`,
                    letterSpacing: "-0.03em",
                    color: explicitFg,
                    lineHeight: 1.1,
                  }}
                >
                  {brand.name}
                </span>
              )}
            </div>
          </div>

          <div
            className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
          >
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium tabular-nums backdrop-blur-md border"
              style={{
                backgroundColor: autoDark ? "rgba(11,13,18,0.07)" : "rgba(11,13,18,0.34)",
                borderColor: autoDark ? "rgba(11,13,18,0.1)" : "rgba(255,255,255,0.16)",
                color: autoDark ? "#0B0D12" : "#FFFFFF",
              }}
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor: photoUrl
                    ? "#34D399"
                    : activeContrast >= 4.5
                      ? "#10B981"
                      : "#F59E0B",
                }}
              />
              {photoUrl
                ? "Foto carregada · Versão clara"
                : `Contraste ${activeContrast.toFixed(1)}:1 · WCAG ${wcagGrade}`}
            </div>

            <span
              className="hidden sm:inline-block px-2.5 py-1 rounded-full text-[10.5px] backdrop-blur-md"
              style={{
                backgroundColor: autoDark ? "rgba(11,13,18,0.05)" : "rgba(11,13,18,0.28)",
                color: autoDark ? "rgba(11,13,18,0.6)" : "rgba(255,255,255,0.72)",
              }}
            >
              Ctrl + Scroll para zoom
            </span>
          </div>
        </div>

        {/* Architectural Control Panel */}
        <div
          className="lg:col-span-4 rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-5"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          {/* Background 2x4 Swatches */}
          <div>
            <div className="flex items-center justify-between text-[11px] font-medium mb-2.5">
              <span style={{ color: "var(--muted)" }}>Fundo</span>
              <span className="tabular-nums font-mono text-[10.5px]" style={{ color: "var(--ink-2)" }}>
                {photoUrl ? "Imagem" : bgSpec.type === "grad" ? "Degradê" : bgSpec.hexForContrast.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {swatches.map((sw) => {
                const selected = !photoUrl && bgSpec.value === sw.value;
                return (
                  <button
                    key={sw.label}
                    type="button"
                    title={sw.label}
                    aria-label={`Fundo ${sw.label}`}
                    aria-pressed={selected}
                    onClick={() => {
                      setPhotoUrl(null);
                      setBgSpec({ type: sw.type, value: sw.value, hexForContrast: sw.hexForContrast });
                    }}
                    className="h-9 rounded-lg cursor-pointer relative transition-[transform,box-shadow] duration-200 ease-[var(--ease)] hover:scale-[1.06] active:scale-[0.96]"
                    style={{
                      background: sw.value,
                      boxShadow: selected
                        ? "0 0 0 2px var(--surface), 0 0 0 3.5px var(--ink)"
                        : "inset 0 0 0 1px rgba(14,16,21,0.14)",
                    }}
                  />
                );
              })}

              {/* Custom Color Picker Tile */}
              <label
                title="Cor livre"
                className="h-9 rounded-lg cursor-pointer flex items-center justify-center relative overflow-hidden transition-transform duration-200 hover:scale-[1.06] active:scale-[0.96]"
                style={{
                  background: "conic-gradient(from 0deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff, #ff6b6b)",
                  boxShadow: "inset 0 0 0 1px rgba(14,16,21,0.14)",
                }}
              >
                <input
                  type="color"
                  value={bgSpec.hexForContrast}
                  onChange={(e) => {
                    setPhotoUrl(null);
                    setBgSpec({ type: "solid", value: e.target.value, hexForContrast: e.target.value });
                  }}
                  className="opacity-0 absolute inset-0 cursor-pointer"
                  aria-label="Seletor de cor livre"
                />
                <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs pointer-events-none" />
              </label>
            </div>
          </div>

          {/* Upload Image Box */}
          <div className="pt-4 border-t" style={{ borderColor: "var(--rule)" }}>
            <label
              className="w-full h-9 px-3 rounded-lg border border-dashed flex items-center justify-center gap-2 text-[11.5px] font-medium cursor-pointer transition-[background-color,border-color,transform] duration-200 hover:bg-[var(--surface-recessed)] active:scale-[0.98]"
              style={{ borderColor: "var(--rule-strong)", color: "var(--ink-2)" }}
            >
              <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 10.5V3.5M8 3.5L5.2 6.3M8 3.5L10.8 6.3M2.5 11.5V12.5C2.5 13.05 2.95 13.5 3.5 13.5H12.5C13.05 13.5 13.5 13.05 13.5 12.5V11.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{photoUrl ? "Trocar imagem de fundo" : "Testar sobre imagem"}</span>
            </label>
            {photoUrl && (
              <button
                type="button"
                onClick={() => setPhotoUrl(null)}
                className="mt-2 text-[11px] font-medium cursor-pointer hover:underline"
                style={{ color: "var(--danger)" }}
              >
                Remover imagem
              </button>
            )}
          </div>

          {/* Logo Mode Segmented Control */}
          <div className="pt-4 border-t" style={{ borderColor: "var(--rule)" }}>
            <div className="text-[11px] font-medium mb-2" style={{ color: "var(--muted)" }}>
              Formato do logo
            </div>
            <div
              className={`grid p-0.5 rounded-lg border ${
                hideSymbolMode ? "grid-cols-2" : "grid-cols-3"
              }`}
              style={{
                backgroundColor: "var(--surface-recessed)",
                borderColor: "var(--rule)",
              }}
            >
              {(
                (hideSymbolMode
                  ? [
                      { id: "lockup", label: "Logo" },
                      { id: "wordmark", label: "Tipografia" },
                    ]
                  : [
                      { id: "lockup", label: "Lockup" },
                      { id: "symbol", label: "Símbolo" },
                      { id: "wordmark", label: "Wordmark" },
                    ]) as { id: DisplayKind; label: string }[]
              ).map((item) => {
                const active = displayKind === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDisplayKind(item.id)}
                    className="h-7 text-[11px] font-medium rounded-md cursor-pointer transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97]"
                    style={{
                      backgroundColor: active ? "var(--surface)" : "transparent",
                      color: active ? "var(--ink)" : "var(--muted)",
                      boxShadow: active ? "var(--shadow-subtle)" : "none",
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Precision Zoom Slider */}
          <div className="pt-4 border-t" style={{ borderColor: "var(--rule)" }}>
            <div className="flex items-center justify-between text-[11px] mb-2">
              <span style={{ color: "var(--muted)" }}>Escala</span>
              <button
                type="button"
                onClick={() => setScalePct(100)}
                title={scalePct !== 100 ? "Clique para voltar a 100%" : undefined}
                className="tabular-nums font-medium cursor-pointer bg-transparent border-0 p-0 hover:opacity-75 transition-opacity"
                style={{ color: "var(--ink)" }}
              >
                {scalePct}%
              </button>
            </div>
            <input
              type="range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={5}
              value={scalePct}
              onChange={(e) => setScalePct(Number(e.target.value))}
              className="w-full accent-[var(--ink)] cursor-pointer"
              aria-label="Escala do logo"
            />
          </div>

          <button
            type="button"
            onClick={handleCopySvg}
            className="w-full h-10 rounded-full text-[12px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-[background-color,transform,opacity] duration-200 hover:opacity-92 active:scale-[0.97]"
            style={{
              backgroundColor: copied ? "var(--success)" : "var(--ink)",
              color: copied ? "#FFFFFF" : "var(--surface)",
            }}
          >
            {copied ? (
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M3 11V3.5C3 3.22 3.22 3 3.5 3H11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            )}
            <span>{copied ? "SVG copiado" : "Copiar SVG desta versão"}</span>
          </button>
        </div>
      </div>
    </BrandMediaSection>
  );
}
