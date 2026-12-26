"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { shouldUseLightForeground } from "@/lib/gradient";
import { BrandLockup } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function SitePreviewSection({ brand }: { brand: BrandIdentity }) {
  if (!brand.site) return null;

  const primaryHex = brand.colors[0]?.hex ?? "#2B7DE9";
  const lightOnGrad = shouldUseLightForeground(primaryHex);
  const displayUrl = brand.url.replace(/^https?:\/\//, "");

  return (
    <BrandMediaSection
      id="site"
      number="09"
      label="Site & Plataforma"
      title="A marca aplicada ao seu canal principal."
      subtitle="Identidade e site construídos no mesmo sistema para transformar visitantes em pedidos de contato."
    >
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          borderColor: "var(--rule-strong)",
          backgroundColor: "var(--surface)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        {/* Minimal Browser Chrome Bar */}
        <div
          className="px-4 sm:px-5 py-3 border-b flex items-center justify-between gap-3 text-xs"
          style={{
            borderColor: "var(--rule)",
            backgroundColor: "var(--surface-2)",
          }}
        >
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--rule-strong)" }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--rule-strong)" }} />
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--rule-strong)" }} />
          </div>

          <div
            className="px-3.5 h-7 rounded-full border inline-flex items-center gap-1.5 text-[11.5px] tabular-nums max-w-[260px] sm:max-w-sm truncate"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              color: "var(--ink-2)",
            }}
          >
            <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 opacity-60">
              <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span className="truncate">{displayUrl}</span>
          </div>

          <span
            className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium shrink-0"
            style={{ color: "var(--ink-2)" }}
          >
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: "var(--success)" }}
            />
            Site ativo na entrega
          </span>
        </div>

        {/* Simulated Above-the-Fold Viewport */}
        <div className="p-7 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <BrandLockup brand={brand} variant="primary" size={48} />

            <div className="space-y-3">
              <h3
                className="font-medium tracking-[-0.035em] leading-[1.08]"
                style={{
                  fontSize: "clamp(1.6rem, 2.8vw, 2.35rem)",
                  color: "var(--ink)",
                }}
              >
                {brand.siteHeadline}
              </h3>
              <p
                className="text-[14.5px] leading-[1.6] max-w-lg"
                style={{ color: "var(--ink-2)" }}
              >
                {brand.siteSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="btn-bm-primary px-6 h-10 inline-flex">
                Explorar layout
              </span>
              <span
                className="text-[12px] font-medium px-3 py-1.5 rounded-full"
                style={{
                  backgroundColor: "var(--surface-recessed)",
                  color: "var(--muted)",
                }}
              >
                Desktop & Mobile
              </span>
            </div>
          </div>

          {/* Right Framed Atmospheric Product Surface */}
          <div
            className="lg:col-span-5 aspect-[4/3] rounded-2xl p-6 sm:p-7 flex flex-col justify-between border relative overflow-hidden"
            style={{
              background: "var(--grad)",
              borderColor: lightOnGrad ? "rgba(255,255,255,0.16)" : "rgba(11,13,18,0.12)",
              color: lightOnGrad ? "#FFFFFF" : "#0A0B0F",
            }}
          >
            <div className="flex items-center justify-between gap-2 relative z-10">
              <span
                className="text-[11px] font-medium uppercase tracking-[0.08em]"
                style={{ opacity: 0.78 }}
              >
                Estrutura responsiva
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-[10.5px] font-medium tabular-nums border"
                style={{
                  backgroundColor: lightOnGrad ? "rgba(10,11,15,0.24)" : "rgba(255,255,255,0.5)",
                  borderColor: lightOnGrad ? "rgba(255,255,255,0.18)" : "rgba(10,11,15,0.1)",
                }}
              >
                100% Web
              </span>
            </div>

            <div className="relative z-10 space-y-2">
              <div className="text-[18px] sm:text-[19px] font-medium tracking-[-0.025em] leading-[1.25]">
                Carregamento rápido, leitura limpa no celular e foco em conversão.
              </div>
              <div
                className="text-[11.5px] tabular-nums"
                style={{ opacity: 0.75 }}
              >
                {brand.name} · Sistema unificado
              </div>
            </div>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
