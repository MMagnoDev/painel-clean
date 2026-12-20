"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandSymbol } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function InUseSection({ brand }: { brand: BrandIdentity; sectionNumber?: string }) {
  return (
    <BrandMediaSection
      id="aplicacoes"
      title="Em uso"
      subtitle="O símbolo carrega a marca onde o espaço é mínimo: abas do navegador, tela inicial do celular e avatares sociais."
    >
      {/* Exact 3-column Favicon / iOS App Icon Grid / Social Avatar trio from steps/18/media_0.png */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
        {/* Card 1: Favicon Browser Tab Bar */}
        <div
          className="group rounded-2xl p-6 flex flex-col justify-between min-h-[320px] lg:min-h-[380px] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md"
          style={{
            backgroundColor: "var(--surface)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div className="my-auto py-4">
            <div
              className="rounded-xl overflow-hidden border"
              style={{ borderColor: "var(--rule-strong)", backgroundColor: "var(--surface-2)" }}
            >
              {/* Tab strip */}
              <div className="flex items-end gap-1 px-2 pt-2 text-[10.5px]">
                <div
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-t-lg font-medium shadow-xs"
                  style={{ backgroundColor: "var(--surface)", color: "var(--ink)" }}
                >
                  <BrandSymbol brand={brand} variant="primary" size={13} />
                  <span className="truncate max-w-[110px]">Visão geral · {brand.name}</span>
                </div>
                <div className="px-2.5 py-1.5" style={{ color: "var(--muted)" }}>
                  Inbox
                </div>
              </div>
              {/* Address bar */}
              <div
                className="px-3 py-2 border-t text-[10.5px] flex items-center justify-between"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--rule)", color: "var(--muted)" }}
              >
                <span className="truncate">{brand.name} · Sistema 1.0</span>
                <span className="tabular-nums">16 px</span>
              </div>
            </div>
          </div>

          <div>
            <div className="text-[12.5px] font-semibold" style={{ color: "var(--ink)" }}>
              Favicon
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>
              Símbolo nítido a 16 px em abas congestionadas
            </div>
          </div>
        </div>

        {/* Card 2: App Icon on Blurred Brand Wallpaper Grid */}
        <div
          className="group rounded-2xl p-6 flex flex-col justify-between min-h-[320px] lg:min-h-[380px] text-white relative overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md"
          style={{
            background: "var(--grad)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div className="my-auto py-2 grid grid-cols-4 gap-2.5 max-w-[230px] mx-auto relative z-10">
            {Array.from({ length: 8 }).map((_, idx) => {
              const isBrandApp = idx === 5;
              return (
                <div
                  key={idx}
                  className={`aspect-square rounded-[12px] flex items-center justify-center transition-transform duration-200 ${
                    isBrandApp ? "group-hover:scale-110" : ""
                  }`}
                  style={{
                    backgroundColor: isBrandApp ? "#0B0D12" : "rgba(255,255,255,0.22)",
                    backdropFilter: isBrandApp ? undefined : "blur(10px)",
                    boxShadow: isBrandApp
                      ? "0 8px 20px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.14)"
                      : "inset 0 1px 0 rgba(255,255,255,0.25)",
                  }}
                >
                  {isBrandApp && <BrandSymbol brand={brand} variant="on-brand" size={24} />}
                </div>
              );
            })}
          </div>

          <div className="relative z-10">
            <div className="text-[12.5px] font-semibold text-white">Ícone de app</div>
            <div className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.78)" }}>
              Base escura com símbolo branco
            </div>
          </div>
        </div>

        {/* Card 3: Social Avatar & Post Card */}
        <div
          className="group rounded-2xl p-6 flex flex-col justify-between min-h-[320px] lg:min-h-[380px] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md"
          style={{
            backgroundColor: "var(--surface)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div className="my-auto py-4">
            <div
              className="rounded-xl p-4 border space-y-2.5"
              style={{ borderColor: "var(--rule)", backgroundColor: "var(--surface-2)" }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "#0B0D12" }}
                >
                  <BrandSymbol brand={brand} variant="on-brand" size={16} />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold leading-tight" style={{ color: "var(--ink)" }}>
                    {brand.name}
                  </div>
                  <div className="text-[10.5px]" style={{ color: "var(--muted)" }}>
                    @{brand.id} · 2h
                  </div>
                </div>
              </div>
              <p className="text-[11.5px] leading-relaxed" style={{ color: "var(--ink-2)" }}>
                {brand.tagline}
              </p>
            </div>
          </div>

          <div>
            <div className="text-[12.5px] font-semibold" style={{ color: "var(--ink)" }}>
              Avatar
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>
              Disco escuro com símbolo centralizado
            </div>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
