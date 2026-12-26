"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandLockup, BrandSymbol } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function MisuseSection({ brand }: { brand: BrandIdentity; sectionNumber?: string }) {
  const errors = [
    {
      label: "Não esticar",
      darkCard: false,
      node: (
        <div style={{ transform: "scaleX(1.42) scaleY(0.74)" }}>
          <BrandLockup brand={brand} variant="primary" size={76} />
        </div>
      ),
    },
    {
      label: "Não girar",
      darkCard: false,
      node: (
        <div style={{ transform: "rotate(-15deg)" }}>
          <BrandLockup brand={brand} variant="primary" size={76} />
        </div>
      ),
    },
    {
      label: "Não aplicar contorno",
      darkCard: false,
      node: (
        <div style={{ opacity: 0.56, filter: "contrast(0.75)" }}>
          <BrandLockup brand={brand} variant="primary" size={76} customFg="#8A909E" />
        </div>
      ),
    },
    {
      label: "Não recolorir",
      darkCard: false,
      node: <BrandLockup brand={brand} variant="primary" size={76} customFg="#DC2626" />,
    },
    {
      label: "Não preencher o centro",
      darkCard: false,
      node: (
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center p-3 overflow-hidden"
          style={{ backgroundColor: brand.colors[0]?.hex ?? "#2B7DE9" }}
        >
          <BrandSymbol brand={brand} variant="on-brand" size={56} className="max-w-full max-h-full" />
        </div>
      ),
    },
    {
      label: "Não dividir cores",
      darkCard: false,
      node: (
        <div style={{ filter: "hue-rotate(120deg) saturate(1.8)" }}>
          <BrandSymbol brand={brand} variant="primary" size={78} />
        </div>
      ),
    },
    {
      label: "Não adicionar brilho ou sombra",
      darkCard: false,
      node: (
        <div style={{ filter: "drop-shadow(0 0 12px rgba(37, 99, 235, 0.78))" }}>
          <BrandLockup brand={brand} variant="primary" size={76} />
        </div>
      ),
    },
    {
      label: "Não usar sobre imagem poluída",
      darkCard: true,
      node: (
        <div
          className="w-full h-full flex items-center justify-center p-6"
          style={{
            background:
              "linear-gradient(135deg, #1d4ed8 0%, #3b82f6 45%, #f59e0b 100%)",
            backgroundImage:
              "repeating-linear-gradient(35deg, rgba(255,255,255,0.22) 0 4px, transparent 4px 12px), linear-gradient(135deg, #1d4ed8 0%, #0284c7 60%, #f59e0b 100%)",
          }}
        >
          <BrandLockup brand={brand} variant="on-brand" size={76} />
        </div>
      ),
    },
  ];

  return (
    <BrandMediaSection
      id="proibidos"
      title="Uso incorreto"
      subtitle="Mantenha a marca exatamente como desenhada. Sem esticar, girar, contornar, alterar cores, preencher o centro ou aplicar efeitos."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {errors.map((err, idx) => (
          <div
            key={err.label}
            className="group rounded-2xl border overflow-hidden flex flex-col justify-between h-60 lg:h-64 relative transition-[transform,box-shadow,border-color] duration-250 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--danger)_42%,var(--rule))]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div
              className="flex-1 flex items-center justify-center overflow-hidden relative"
              style={{
                backgroundColor: err.darkCard ? undefined : "var(--surface-2)",
              }}
            >
              <span
                className="absolute top-2.5 left-3 text-[10px] font-medium tabular-nums select-none"
                style={{
                  color: err.darkCard ? "rgba(255,255,255,0.65)" : "var(--muted)",
                  opacity: 0.7,
                }}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              {err.node}
            </div>

            <div
              className={`px-4 py-3 flex items-center gap-2 text-[11.5px] ${
                err.darkCard ? "backdrop-blur-md" : "border-t"
              }`}
              style={{
                backgroundColor: err.darkCard ? "rgba(11,13,18,0.68)" : "var(--surface)",
                borderColor: err.darkCard ? "rgba(255,255,255,0.12)" : "var(--rule)",
                position: err.darkCard ? "absolute" : "static",
                bottom: 0,
                left: 0,
                right: 0,
              }}
            >
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center text-white"
                style={{ backgroundColor: "var(--danger)" }}
              >
                <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
                  <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </span>
              <span
                className="font-medium leading-tight"
                style={{ color: err.darkCard ? "#FFFFFF" : "var(--ink-2)" }}
              >
                {err.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </BrandMediaSection>
  );
}
