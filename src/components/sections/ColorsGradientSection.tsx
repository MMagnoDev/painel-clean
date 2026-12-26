"use client";

import React, { useState } from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { GradientStyle, shouldUseLightForeground } from "@/lib/gradient";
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
      {/* Seamless 3x2 Colour-Block Matrix */}
      <div
        className="rounded-2xl overflow-hidden border grid grid-cols-1 sm:grid-cols-3 mb-8"
        style={{
          borderColor: "var(--rule)",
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
              className="group h-48 sm:h-56 lg:h-64 flex flex-col items-center justify-center relative p-6 cursor-pointer overflow-hidden text-left"
              style={tile.bg}
            >
              <div className="transition-transform duration-300 ease-[var(--ease)] group-hover:scale-[1.04]">
                <BrandLockup
                  brand={brand}
                  variant={tile.variant}
                  customFg={tile.customFg}
                  size={48}
                />
              </div>
              <span
                className="absolute bottom-2.5 left-3.5 text-[10.5px]"
                style={{
                  color: tile.darkText
                    ? "rgba(11,13,18,0.68)"
                    : "rgba(255,255,255,0.82)",
                }}
              >
                {tile.label}
              </span>
              <span
                className={`absolute top-2.5 right-3 text-[10px] font-medium px-2 py-0.5 rounded-full transition-opacity duration-150 ${
                  isCopied ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
                style={{
                  backgroundColor: tile.darkText
                    ? "rgba(11,13,18,0.08)"
                    : "rgba(11,13,18,0.32)",
                  color: tile.darkText ? "#0B0D12" : "#FFFFFF",
                }}
              >
                {isCopied ? "Copiado" : "Copiar SVG"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Paleta clicável */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-8">
        {brand.colors.map((c) => {
          const isCopied = copiedHex === c.hex;
          const useLightInk = shouldUseLightForeground(c.hex);
          return (
            <div
              key={`${c.name}-${c.hex}`}
              className="group bm-card-interactive rounded-2xl border overflow-hidden flex flex-col justify-between"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--rule)",
                boxShadow: "var(--shadow-subtle)",
              }}
            >
              <button
                type="button"
                onClick={() => copyHex(c.hex)}
                className="h-36 sm:h-44 p-4 flex items-end justify-between text-left border-b btn-press cursor-pointer"
                style={{
                  backgroundColor: c.hex,
                  borderColor: "var(--rule)",
                  color: useLightInk ? "#FFFFFF" : "#0A0B0F",
                }}
              >
                <span className="text-[13px] font-medium">{c.name}</span>
                <span
                  className="px-2 py-0.5 text-[11px] tabular-nums rounded-md border"
                  style={{
                    backgroundColor: useLightInk
                      ? "rgba(10,11,15,0.32)"
                      : "rgba(255,255,255,0.75)",
                    borderColor: useLightInk
                      ? "rgba(255,255,255,0.16)"
                      : "rgba(10,11,15,0.12)",
                  }}
                >
                  {isCopied ? "Copiado" : c.hex}
                </span>
              </button>

              <div className="p-4 text-[11.5px] space-y-1">
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>RGB</span>
                  <span className="tabular-nums">{c.rgb}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>CMYK</span>
                  <span className="tabular-nums">{c.cmyk}</span>
                </div>
                <p className="pt-2 text-[11px]" style={{ color: "var(--muted)" }}>
                  {c.role}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Gerador de Degradê */}
      <div
        className="rounded-2xl border overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--rule)",
          boxShadow: "var(--shadow-subtle)",
        }}
      >
        <div
          className="lg:col-span-6 min-h-[280px] lg:min-h-[340px] p-7 flex flex-col justify-between"
          style={{
            background: gradCss,
            color: mainUseLight ? "#FFFFFF" : "#0A0B0F",
          }}
        >
          <div className="text-[11.5px] font-medium opacity-85">
            Degradê oficial · {gradStyle}
          </div>
          <code
            className="text-[11px] break-all p-3 rounded-lg"
            style={{
              backgroundColor: mainUseLight
                ? "rgba(10,11,15,0.28)"
                : "rgba(255,255,255,0.68)",
            }}
          >
            background: {gradCss};
          </code>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="text-[11px] font-medium mb-2.5" style={{ color: "var(--muted)" }}>
              Estilo
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GRAD_STYLES.map((st) => {
                const active = gradStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangeGradStyle(st.id)}
                    className="px-3.5 h-8 text-[11.5px] font-medium rounded-full bm-state-transition cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--ink)" : "var(--surface-recessed)",
                      color: active ? "var(--surface)" : "var(--ink-2)",
                    }}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] mb-1.5">
              <span style={{ color: "var(--muted)" }}>Ângulo</span>
              <span className="tabular-nums">{gradAngle}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={gradAngle}
              disabled={gradStyle === "solido"}
              onChange={(e) => onChangeGradAngle(Number(e.target.value))}
              className="w-full accent-[var(--ink)] cursor-pointer disabled:opacity-40"
              aria-label="Ângulo do degradê"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={copyGradientCss}
              className="btn-bm-primary px-5 h-9 cursor-pointer"
            >
              {copiedCss ? "CSS copiado" : "Copiar CSS"}
            </button>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
