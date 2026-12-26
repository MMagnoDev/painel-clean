"use client";

import React, { useState } from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import {
  getContrastRatio,
  GradientStyle,
  shouldUseLightForeground,
} from "@/lib/gradient";
import { BrandLockup, BrandLockupVariant, getBrandSvgString } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

interface ColorsGradientSectionProps {
  brand: BrandIdentity;
  gradStyle: GradientStyle;
  gradAngle: number;
  gradCss: string;
  onChangeGradStyle: (s: GradientStyle) => void;
  onChangeGradAngle: (a: number) => void;
}

const GRAD_STYLES: { id: GradientStyle; label: string }[] = [
  { id: "suave", label: "Suave" },
  { id: "profundo", label: "Profundo" },
  { id: "luminoso", label: "Luminoso" },
  { id: "solido", label: "Sólido" },
];

const QUICK_ANGLES = [90, 135, 180, 225, 315];

export function ColorsGradientSection({
  brand,
  gradStyle,
  gradAngle,
  gradCss,
  onChangeGradStyle,
  onChangeGradAngle,
}: ColorsGradientSectionProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [copiedCss, setCopiedCss] = useState(false);
  const [copiedTile, setCopiedTile] = useState<string | null>(null);

  const copyTileSvg = async (label: string, variant: BrandLockupVariant) => {
    await navigator.clipboard.writeText(getBrandSvgString(brand, variant));
    setCopiedTile(label);
    setTimeout(() => setCopiedTile((curr) => (curr === label ? null : curr)), 1600);
  };

  const mainHex = brand.colors[0]?.hex ?? "#2B7DE9";
  const accentHex = brand.colors[1]?.hex ?? "#E5B869";

  const copyHex = async (hex: string) => {
    await navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1600);
  };

  const copyGradientCss = async () => {
    await navigator.clipboard.writeText(`background: ${gradCss};`);
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 1600);
  };

  const mainUseLight = shouldUseLightForeground(mainHex);
  const softUseLight = shouldUseLightForeground(brand.soft);
  const accentUseLight = shouldUseLightForeground(accentHex);

  const colorMatrix: {
    bg: React.CSSProperties;
    variant: BrandLockupVariant;
    customFg?: string;
    label: string;
    darkText: boolean;
  }[] = [
    {
      bg: { backgroundColor: "#FFFFFF" },
      variant: "primary",
      customFg: "#0A0B0F",
      label: "Branco",
      darkText: true,
    },
    {
      bg: { backgroundColor: "#0B0D12" },
      variant: "inverted",
      label: "Escuro",
      darkText: false,
    },
    {
      bg: { backgroundColor: mainHex },
      variant: mainUseLight ? "on-brand" : "primary",
      customFg: mainUseLight ? "#FFFFFF" : "#0A0B0F",
      label: brand.colors[0]?.name ?? "Principal",
      darkText: !mainUseLight,
    },
    {
      bg: { backgroundColor: brand.soft },
      variant: softUseLight ? "on-brand" : "primary",
      customFg: softUseLight ? "#FFFFFF" : "#0A0B0F",
      label: "Suave",
      darkText: !softUseLight,
    },
    {
      bg: { backgroundColor: accentHex },
      variant: accentUseLight ? "on-brand" : "primary",
      customFg: accentUseLight ? "#FFFFFF" : "#0A0B0F",
      label: brand.colors[1]?.name ?? "Destaque",
      darkText: !accentUseLight,
    },
    {
      bg: { background: gradCss },
      variant: mainUseLight ? "on-brand" : "primary",
      customFg: mainUseLight ? "#FFFFFF" : "#0A0B0F",
      label: "Degradê oficial",
      darkText: !mainUseLight,
    },
  ];

  return (
    <BrandMediaSection
      id="cores"
      title="Cores do logo & paleta"
      subtitle="Combinações aprovadas em matriz contínua. Clique em qualquer cor abaixo para copiar o hexadecimal ou ajuste o degradê oficial."
    >
      {/* Seamless 3x2 Colour-Block Matrix with Crisp 1px Hairline Grid */}
      <div
        className="rounded-2xl overflow-hidden border grid grid-cols-1 sm:grid-cols-3 gap-px mb-8"
        style={{
          backgroundColor: "var(--rule-strong)",
          borderColor: "var(--rule-strong)",
          boxShadow: "var(--shadow-subtle)",
        }}
      >
        {colorMatrix.map((tile) => {
          const isCopied = copiedTile === tile.label;
          return (
            <button
              key={tile.label}
              type="button"
              onClick={() => copyTileSvg(tile.label, tile.variant)}
              className="group h-48 sm:h-56 lg:h-64 flex flex-col items-center justify-center relative p-6 cursor-pointer overflow-hidden text-left active:opacity-95"
              style={tile.bg}
            >
              <div className="transition-transform duration-300 ease-[var(--ease)] group-hover:scale-[1.05]">
                <BrandLockup
                  brand={brand}
                  variant={tile.variant}
                  customFg={tile.customFg}
                  size={48}
                />
              </div>

              <span
                className="absolute bottom-3 left-3.5 text-[11px] font-medium tracking-[-0.005em]"
                style={{
                  color: tile.darkText
                    ? "rgba(11,13,18,0.74)"
                    : "rgba(255,255,255,0.88)",
                }}
              >
                {tile.label}
              </span>

              <span
                className={`absolute top-3 right-3 text-[10.5px] font-medium px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 border transition-[opacity,transform] duration-200 ${
                  isCopied
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0"
                }`}
                style={{
                  backgroundColor: isCopied
                    ? "var(--success)"
                    : tile.darkText
                      ? "rgba(11,13,18,0.08)"
                      : "rgba(11,13,18,0.34)",
                  borderColor: isCopied
                    ? "transparent"
                    : tile.darkText
                      ? "rgba(11,13,18,0.12)"
                      : "rgba(255,255,255,0.22)",
                  color: isCopied
                    ? "#FFFFFF"
                    : tile.darkText
                      ? "#0B0D12"
                      : "#FFFFFF",
                }}
              >
                {isCopied ? (
                  <>
                    <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>Copiado</span>
                  </>
                ) : (
                  <span>Copiar SVG</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Paleta clicável com WCAG + proporção */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-8">
        {brand.colors.map((c) => {
          const isCopied = copiedHex === c.hex;
          const useLightInk = shouldUseLightForeground(c.hex);
          const ratioWhite = getContrastRatio("#FFFFFF", c.hex);
          const ratioDark = getContrastRatio("#0A0B0F", c.hex);
          const bestContrast = Math.max(ratioWhite, ratioDark);
          const wcagLabel = bestContrast >= 7 ? "AAA" : bestContrast >= 4.5 ? "AA" : "AA Large";

          return (
            <div
              key={`${c.name}-${c.hex}`}
              className="group bm-card-interactive rounded-2xl border overflow-hidden flex flex-col justify-between"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--rule-strong)",
                boxShadow: "var(--shadow-subtle)",
              }}
            >
              <button
                type="button"
                onClick={() => copyHex(c.hex)}
                className="h-36 sm:h-44 p-4 flex flex-col justify-between text-left border-b cursor-pointer transition-opacity duration-150 active:opacity-90"
                style={{
                  backgroundColor: c.hex,
                  borderColor: "var(--rule)",
                  color: useLightInk ? "#FFFFFF" : "#0A0B0F",
                }}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium tabular-nums border"
                    style={{
                      backgroundColor: useLightInk
                        ? "rgba(10,11,15,0.28)"
                        : "rgba(10,11,15,0.06)",
                      borderColor: useLightInk
                        ? "rgba(255,255,255,0.18)"
                        : "rgba(10,11,15,0.12)",
                      color: useLightInk ? "#FFFFFF" : "#0A0B0F",
                    }}
                  >
                    {wcagLabel} · {bestContrast.toFixed(1)}:1
                  </span>

                  {typeof c.ratio === "number" && (
                    <span
                      className="text-[10.5px] font-medium tabular-nums"
                      style={{
                        opacity: 0.78,
                      }}
                    >
                      {c.ratio}%
                    </span>
                  )}
                </div>

                <div className="flex items-end justify-between gap-2 w-full">
                  <span className="text-[13.5px] font-medium tracking-[-0.015em] leading-tight">
                    {c.name}
                  </span>
                  <span
                    className="px-2 py-0.5 text-[11px] font-medium font-mono tabular-nums rounded-md border inline-flex items-center gap-1 shrink-0 transition-colors duration-150"
                    style={{
                      backgroundColor: isCopied
                        ? "var(--success)"
                        : useLightInk
                          ? "rgba(10,11,15,0.34)"
                          : "rgba(255,255,255,0.76)",
                      borderColor: isCopied
                        ? "transparent"
                        : useLightInk
                          ? "rgba(255,255,255,0.2)"
                          : "rgba(10,11,15,0.14)",
                      color: isCopied ? "#FFFFFF" : useLightInk ? "#FFFFFF" : "#0A0B0F",
                    }}
                  >
                    {isCopied ? (
                      <>
                        <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>Copiado</span>
                      </>
                    ) : (
                      c.hex.toUpperCase()
                    )}
                  </span>
                </div>
              </button>

              <div className="p-4 text-[11.5px] space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex justify-between gap-2">
                    <span style={{ color: "var(--muted)" }}>RGB</span>
                    <span className="tabular-nums font-medium" style={{ color: "var(--ink)" }}>
                      {c.rgb}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span style={{ color: "var(--muted)" }}>CMYK</span>
                    <span className="tabular-nums font-medium" style={{ color: "var(--ink)" }}>
                      {c.cmyk}
                    </span>
                  </div>
                </div>

                <div className="pt-2.5 border-t space-y-2" style={{ borderColor: "var(--rule)" }}>
                  <p className="text-[11px] leading-[1.45]" style={{ color: "var(--muted)" }}>
                    {c.role}
                  </p>
                  {typeof c.ratio === "number" && (
                    <div
                      className="h-1 w-full rounded-full overflow-hidden"
                      style={{ backgroundColor: "var(--surface-recessed)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, Math.max(6, c.ratio))}%`,
                          backgroundColor: c.hex === "#FFFFFF" || c.hex.toUpperCase() === "#F7F7F9" ? "var(--ink-2)" : c.hex,
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Studio Gradient Generator */}
      <div
        className="rounded-2xl border overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--rule)",
          boxShadow: "var(--shadow-subtle)",
        }}
      >
        <div
          className="lg:col-span-6 min-h-[280px] lg:min-h-[340px] p-7 flex flex-col justify-between border-b lg:border-b-0 lg:border-r"
          style={{
            background: gradCss,
            borderColor: "var(--rule)",
            color: mainUseLight ? "#FFFFFF" : "#0A0B0F",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12px] font-medium opacity-90">
              Degradê oficial · {GRAD_STYLES.find((s) => s.id === gradStyle)?.label ?? gradStyle}
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-medium tabular-nums backdrop-blur-md border"
              style={{
                backgroundColor: mainUseLight ? "rgba(10,11,15,0.28)" : "rgba(255,255,255,0.45)",
                borderColor: mainUseLight ? "rgba(255,255,255,0.2)" : "rgba(10,11,15,0.12)",
              }}
            >
              {gradStyle === "solido" ? "Sólido" : `${gradAngle}°`}
            </span>
          </div>

          <code
            className="text-[11px] font-mono break-all p-3.5 rounded-xl backdrop-blur-md border"
            style={{
              backgroundColor: mainUseLight ? "rgba(10,11,15,0.34)" : "rgba(255,255,255,0.7)",
              borderColor: mainUseLight ? "rgba(255,255,255,0.16)" : "rgba(10,11,15,0.1)",
            }}
          >
            background: {gradCss};
          </code>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="text-[11px] font-medium mb-2.5" style={{ color: "var(--muted)" }}>
              Estilo cromático
            </div>
            <div
              className="inline-flex flex-wrap gap-1 p-1 rounded-full border"
              style={{
                backgroundColor: "var(--surface-recessed)",
                borderColor: "var(--rule)",
              }}
            >
              {GRAD_STYLES.map((st) => {
                const active = gradStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeGradStyle(st.id)}
                    className="px-3.5 h-8 text-[11.5px] font-medium rounded-full cursor-pointer transition-[background-color,color,transform,box-shadow] duration-200 ease-[var(--ease)] active:scale-[0.97]"
                    style={{
                      backgroundColor: active ? "var(--ink)" : "transparent",
                      color: active ? "var(--surface)" : "var(--ink-2)",
                      boxShadow: active ? "var(--shadow-subtle)" : "none",
                    }}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px]">
              <span style={{ color: "var(--muted)" }}>Ângulo da luz</span>
              <span className="tabular-nums font-medium" style={{ color: "var(--ink)" }}>
                {gradAngle}°
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={gradAngle}
              disabled={gradStyle === "solido"}
              onChange={(e) => onChangeGradAngle(Number(e.target.value))}
              className="w-full accent-[var(--ink)] cursor-pointer disabled:opacity-35"
              aria-label="Ângulo do degradê"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {QUICK_ANGLES.map((angle) => {
                const active = gradAngle === angle && gradStyle !== "solido";
                return (
                  <button
                    key={angle}
                    type="button"
                    disabled={gradStyle === "solido"}
                    onClick={() => onChangeGradAngle(angle)}
                    className="px-2.5 h-6 rounded-md text-[10.5px] font-medium tabular-nums border cursor-pointer transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.96] disabled:opacity-35"
                    style={{
                      backgroundColor: active ? "var(--ink)" : "transparent",
                      borderColor: active ? "var(--ink)" : "var(--rule-strong)",
                      color: active ? "var(--surface)" : "var(--muted)",
                    }}
                  >
                    {angle}°
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-4 border-t" style={{ borderColor: "var(--rule)" }}>
            <span className="text-[11px]" style={{ color: "var(--muted)" }}>
              Pronto para CSS / Figma
            </span>
            <button
              type="button"
              onClick={copyGradientCss}
              className="btn-bm-primary px-5 h-9 gap-1.5 cursor-pointer"
            >
              {copiedCss ? (
                <>
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>CSS copiado</span>
                </>
              ) : (
                <span>Copiar CSS</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
