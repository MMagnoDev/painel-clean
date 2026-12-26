"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { getBrandFont } from "@/lib/brand-fonts";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function TypeSection({ brand }: { brand: BrandIdentity }) {
  const brandFont = getBrandFont(brand.fontFamily);

  return (
    <BrandMediaSection
      id="tipografia"
      number="08"
      label="Tipografia"
      title="Três níveis, sempre iguais."
      subtitle={`Display em ${brandFont.label} (${brandFont.displayWeight}) para a identidade de ${brand.name}; rótulos discretos e corpo limpo para leitura contínua.`}
      dark
    >
      <div
        className="border p-8 sm:p-10 mb-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
        style={{
          borderColor: "rgba(255,255,255,0.12)",
          borderRadius: "var(--radius-card)",
        }}
      >
        <div className="lg:col-span-6">
          <div className="bm-label mb-3" style={{ color: "rgba(255,255,255,0.6)" }}>
            Display · {brandFont.label} {brandFont.displayWeight}
          </div>
          <div
            style={{
              fontFamily: brandFont.cssFamily,
              fontWeight: brandFont.displayWeight,
              fontSize: "clamp(3rem, 6vw, 5rem)",
              lineHeight: 0.94,
              letterSpacing: "-0.03em",
            }}
          >
            Aa Bb Cc
          </div>
        </div>

        <div
          className="lg:col-span-6 space-y-2 text-sm"
          style={{ color: "rgba(255,255,255,0.78)", fontFamily: brandFont.cssFamily }}
        >
          <div className="break-words">ABCDEFGHIJKLMNOPQRSTUVWXYZ</div>
          <div className="break-words">abcdefghijklmnopqrstuvwxyz</div>
          <div className="tabular-nums text-white">0123456789 · {brand.name}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className="border p-6"
          style={{
            borderColor: "rgba(255,255,255,0.12)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="bm-label mb-3" style={{ color: "rgba(255,255,255,0.55)" }}>
            Título
          </div>
          <div
            className="text-2xl"
            style={{ fontFamily: brandFont.cssFamily, fontWeight: brandFont.displayWeight }}
          >
            {brand.name} em escala.
          </div>
        </div>

        <div
          className="border p-6"
          style={{
            borderColor: "rgba(255,255,255,0.12)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="bm-label mb-3" style={{ color: "rgba(255,255,255,0.55)" }}>
            Rótulo
          </div>
          <div className="bm-label text-white tabular-nums">SEÇÃO · COTA 1.00X · 01/02</div>
        </div>

        <div
          className="border p-6"
          style={{
            borderColor: "rgba(255,255,255,0.12)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="bm-label mb-3" style={{ color: "rgba(255,255,255,0.55)" }}>
            Apoio
          </div>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.76)" }}>
            {brand.tagline}
          </p>
        </div>
      </div>
    </BrandMediaSection>
  );
}
