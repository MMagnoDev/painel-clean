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

  return (
    <BrandMediaSection
      id="site"
      number="09"
      label="Site & Plataforma"
      title="A marca aplicada ao seu canal principal."
      subtitle="Identidade e site construídos no mesmo sistema para transformar visitantes em pedidos de contato."
    >
      <div
        className="border overflow-hidden"
        style={{
          borderColor: "var(--rule)",
          borderRadius: "var(--radius-card)",
          backgroundColor: "var(--surface)",
          boxShadow: "var(--shadow-subtle)",
        }}
      >
        <div
          className="px-5 py-3 border-b flex items-center justify-between text-xs"
          style={{ borderColor: "var(--rule)", backgroundColor: "var(--surface-2)" }}
        >
          <span className="tabular-nums truncate" style={{ color: "var(--muted)" }}>
            {brand.url}
          </span>
          <span className="text-[11px] shrink-0" style={{ color: "var(--muted)" }}>
            Site ativo na entrega
          </span>
        </div>

        <div className="p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <BrandLockup brand={brand} variant="primary" size={52} />
            <h3 className="text-2xl sm:text-3xl" style={{ color: "var(--ink)" }}>
              {brand.siteHeadline}
            </h3>
            <p className="text-sm max-w-lg" style={{ color: "var(--ink-2)" }}>
              {brand.siteSummary}
            </p>
            <div className="pt-2">
              <span className="btn-bm-primary px-6 h-10 inline-flex">
                Explorar layout
              </span>
            </div>
          </div>

          <div
            className="lg:col-span-5 aspect-[4/3] p-6 flex flex-col justify-between border"
            style={{
              background: "var(--grad)",
              borderColor: "var(--rule)",
              borderRadius: "var(--radius-card)",
              color: lightOnGrad ? "#FFFFFF" : "#0A0B0F",
            }}
          >
            <div className="bm-label opacity-75">Estrutura responsiva</div>
            <div className="text-lg font-medium leading-snug">
              Carregamento rápido, leitura limpa no celular e foco em conversão.
            </div>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
