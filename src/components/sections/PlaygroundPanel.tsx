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
    value: "#8AC4FA",
    hexForContrast: "#8AC4FA",
  });
  const [displayKind, setDisplayKind] = useState<DisplayKind>("lockup");
  const [scalePct, setScalePct] = useState(100);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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

  // Perceptually accurate dark/light mark selection (white on emerald green, blue, orange, dark; black on white/pastel)
  const darkContrast = getContrastRatio("#0B0D12", bgSpec.hexForContrast);
  const lightContrast = getContrastRatio("#FFFFFF", bgSpec.hexForContrast);
  const autoDark = photoUrl ? false : !shouldUseLightForeground(bgSpec.hexForContrast);
  const activeVariant = autoDark ? "primary" : "on-brand";
  const activeContrast = autoDark ? darkContrast : lightContrast;

  const swatches: { label: string; type: "solid" | "grad"; value: string; hexForContrast: string }[] = [
    { label: "Branco", type: "solid", value: "#FFFFFF", hexForContrast: "#FFFFFF" },
    { label: "Claro suave", type: "solid", value: brand.soft, hexForContrast: brand.soft },
    { label: "Céu", type: "solid", value: "#8AC4FA", hexForContrast: "#8AC4FA" },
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
      {/* Exact 72/28 split matching steps/57/media_0.png */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Live Preview Stage */}
        <div
          onWheel={handleStageWheel}
          className="lg:col-span-8 min-h-[440px] sm:min-h-[520px] lg:min-h-[64vh] rounded-2xl relative flex items-center justify-center p-10 overflow-hidden transition-colors duration-500 ease-[var(--ease)]"
          style={{
            backgroundColor: !photoUrl && bgSpec.type === "solid" ? bgSpec.value : undefined,
            backgroundImage: photoUrl
              ? `url(${photoUrl})`
              : bgSpec.type === "grad"
                ? bgSpec.value
                : "none",
            backgroundSize: "cover",
            backgroundPosition: "center",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          {photoUrl && <div className="absolute inset-0 bg-black/25 pointer-events-none" />}

          <div
            className="relative z-10 w-full flex items-center justify-center text-center transition-transform duration-200 ease-[var(--ease)] will-change-transform"
            style={{ transform: `scale(${zoomScale})` }}
          >
            <div
              key={displayKind}
              className="w-full flex items-center justify-center text-center cm-panel-swap"
            >
              {displayKind === "lockup" && (
                <BrandLockup brand={brand} variant={activeVariant} size={baseSize} />
              )}
              {displayKind === "symbol" && (
                <BrandSymbol brand={brand} variant={activeVariant} size={baseSize} />
              )}
              {displayKind === "wordmark" && (
                <span
                  className="block max-w-full text-center [text-wrap:balance]"
                  style={{
                    fontFamily: brandFont.cssFamily,
                    fontWeight: brandFont.displayWeight,
                    fontSize: `${Math.round(baseSize * (brand.name.length > 10 ? 0.42 : 0.56))}px`,
                    letterSpacing: "-0.03em",
                    color: autoDark ? "#0B0D12" : "#FFFFFF",
                    lineHeight: 1.1,
                  }}
                >
                  {brand.name}
                </span>
              )}
            </div>
          </div>

          <div
            className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-[11px] tabular-nums backdrop-blur-md"
            style={{
              backgroundColor: autoDark ? "rgba(11,13,18,0.08)" : "rgba(255,255,255,0.16)",
              color: autoDark ? "#0B0D12" : "#FFFFFF",
            }}
          >
            {photoUrl
              ? "Foto carregada · Versão clara"
              : `Contraste ${activeContrast.toFixed(1)}:1 · ${activeContrast >= 4.5 ? "AA OK" : "Atenção"}`}
          </div>
        </div>

        {/* Pure White Control Panel */}
        <div
          className="lg:col-span-4 rounded-2xl p-5 flex flex-col justify-between gap-5"
          style={{
            backgroundColor: "var(--surface)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          {/* Background 2x4 Swatches */}
          <div>
            <div className="text-[11px] font-medium mb-2.5" style={{ color: "var(--muted)" }}>
              Fundo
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
                    onClick={() => {
                      setPhotoUrl(null);
                      setBgSpec({ type: sw.type, value: sw.value, hexForContrast: sw.hexForContrast });
                    }}
                    className="h-9 rounded-lg cursor-pointer relative transition-[transform,box-shadow] duration-300 ease-[var(--ease)] hover:scale-[1.08] active:scale-[0.96]"
                    style={{
                      background: sw.value,
                      boxShadow: selected
                        ? "0 0 0 2px var(--surface), 0 0 0 3.5px var(--ink)"
                        : "inset 0 0 0 1px rgba(0,0,0,0.08)",
                    }}
                  />
                );
              })}

              {/* Custom Color Picker Tile */}
              <label
                title="Cor livre"
                className="h-9 rounded-lg cursor-pointer flex items-center justify-center relative overflow-hidden"
                style={{
                  background: "conic-gradient(from 0deg, #ff6b6b, #ffd93d, #6bcb77, #4d96ff, #ff6b6b)",
                  boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)",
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
          <div>
            <label
              className="w-full h-9 px-3 rounded-lg border border-dashed flex items-center justify-center gap-1.5 text-[11.5px] cursor-pointer btn-press hover:bg-[var(--surface-recessed)]"
              style={{ borderColor: "var(--rule-strong)", color: "var(--ink-2)" }}
            >
              <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
              <span>{photoUrl ? "Trocar imagem" : "Enviar imagem"}</span>
            </label>
            {photoUrl && (
              <button
                type="button"
                onClick={() => setPhotoUrl(null)}
                className="mt-1.5 text-[11px] cursor-pointer"
                style={{ color: "var(--danger)" }}
              >
                Remover imagem
              </button>
            )}
          </div>

          {/* Logo Mode Segmented Control */}
          <div>
            <div className="text-[11px] font-medium mb-2" style={{ color: "var(--muted)" }}>
              Logo
            </div>
            <div
              className={`grid p-0.5 rounded-lg ${
                hideSymbolMode ? "grid-cols-2" : "grid-cols-3"
              }`}
              style={{ backgroundColor: "var(--surface-recessed)" }}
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
                    onClick={() => setDisplayKind(item.id)}
                    className="h-7 text-[11px] font-medium rounded-md cursor-pointer bm-state-transition"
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

          {/* Minimalist Zoom Slider */}
          <div>
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span style={{ color: "var(--muted)" }}>Tamanho</span>
              <button
                type="button"
                onClick={() => setScalePct(100)}
                title={scalePct !== 100 ? "Clique para voltar a 100%" : undefined}
                className="tabular-nums cursor-pointer bg-transparent border-0 p-0 hover:opacity-75 transition-opacity"
                style={{ color: "var(--ink-2)" }}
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
            className="w-full h-9 rounded-lg text-[11.5px] font-medium cursor-pointer btn-press"
            style={{
              backgroundColor: "var(--ink)",
              color: "var(--surface)",
            }}
          >
            {copied ? "SVG copiado" : "Copiar SVG"}
          </button>
        </div>
      </div>
    </BrandMediaSection>
  );
}
