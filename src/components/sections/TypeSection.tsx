"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { getBrandFont } from "@/lib/brand-fonts";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function TypeSection({ brand }: { brand: BrandIdentity }) {
  const brandFont = getBrandFont(brand.fontFamily);

  const scaleLevels = [
    {
      index: "01",
      role: "Título",
      specs: `${brandFont.label} · ${brandFont.displayWeight} · -0,03em`,
      sample: (
        <div
          className="text-[26px] sm:text-[28px] leading-[1.08] tracking-[-0.03em] text-white"
          style={{
            fontFamily: brandFont.cssFamily,
            fontWeight: brandFont.displayWeight,
          }}
        >
          {brand.name} em escala.
        </div>
      ),
    },
    {
      index: "02",
      role: "Rótulo",
      specs: "DM Sans · 500 · +0,08em",
      sample: (
        <div className="text-[11.5px] font-medium uppercase tracking-[0.08em] tabular-nums text-white/90">
          SEÇÃO · COTA 1.00X · 01/02
        </div>
      ),
    },
    {
      index: "03",
      role: "Apoio",
      specs: "DM Sans · 400 · 1,55 entrelinha",
      sample: (
        <p className="text-[14px] leading-[1.6] text-white/76 max-w-md">
          {brand.tagline}
        </p>
      ),
    },
  ];

  return (
    <BrandMediaSection
      id="tipografia"
      number="08"
      label="Tipografia"
      title="Três níveis, sempre iguais."
      subtitle={`Display em ${brandFont.label} (${brandFont.displayWeight}) para a identidade de ${brand.name}; rótulos discretos e corpo limpo para leitura contínua.`}
      dark
    >
      {/* Hero Typographic Specimen Plate */}
      <div
        className="rounded-2xl border p-7 sm:p-10 lg:p-12 mb-5 relative overflow-hidden"
        style={{
          backgroundColor: "rgba(255,255,255,0.03)",
          borderColor: "rgba(255,255,255,0.11)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-7 mb-8 border-b border-white/10 text-[11.5px]">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "var(--brand)" }}
            />
            <span className="font-medium text-white">
              {brandFont.label}
            </span>
            <span className="text-white/40">·</span>
            <span className="text-white/60">{brandFont.category}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-white/55 tabular-nums">
            <span>Peso {brandFont.displayWeight}</span>
            <span>Tracking -0,03em</span>
            <span>Entrelinha 0,94</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          <div className="lg:col-span-6 relative">
            <div
              className="text-white select-none"
              style={{
                fontFamily: brandFont.cssFamily,
                fontWeight: brandFont.displayWeight,
                fontSize: "clamp(3.25rem, 6.4vw, 5.5rem)",
                lineHeight: 0.94,
                letterSpacing: "-0.035em",
              }}
            >
              Aa Bb Cc
            </div>
          </div>

          <div
            className="lg:col-span-6 space-y-3 text-[13.5px] sm:text-[14.5px] lg:pl-8 lg:border-l border-white/10"
            style={{ fontFamily: brandFont.cssFamily }}
          >
            <div className="break-words tracking-[0.04em] text-white/85 leading-relaxed">
              ABCDEFGHIJKLMNOPQRSTUVWXYZ
            </div>
            <div className="break-words tracking-[0.03em] text-white/62 leading-relaxed">
              abcdefghijklmnopqrstuvwxyz
            </div>
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 tabular-nums">
              <span className="text-white tracking-[0.06em]">0123456789</span>
              <span className="text-[12px] text-white/50 font-sans">
                {brand.name} · Algarismos tabulares
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Unified 3-Level Editorial Scale Strip */}
      <div
        className="rounded-2xl border grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10 overflow-hidden"
        style={{
          backgroundColor: "rgba(255,255,255,0.025)",
          borderColor: "rgba(255,255,255,0.11)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {scaleLevels.map((level) => (
          <div
            key={level.index}
            className="p-6 sm:p-8 flex flex-col justify-between gap-7"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-medium text-white/70">
                <span className="tabular-nums text-white/40 mr-1.5">{level.index}</span>
                {level.role}
              </span>
            </div>

            <div className="my-auto py-1">{level.sample}</div>

            <div className="pt-4 border-t border-white/10 text-[11px] tabular-nums text-white/45">
              {level.specs}
            </div>
          </div>
        ))}
      </div>
    </BrandMediaSection>
  );
}
