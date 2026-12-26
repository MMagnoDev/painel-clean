"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandSymbol } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

function buildSocialHandle(brand: BrandIdentity): string {
  const slug = brand.name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
  return slug || brand.id;
}

export function InUseSection({ brand }: { brand: BrandIdentity; sectionNumber?: string }) {
  const handle = buildSocialHandle(brand);
  const postText =
    brand.tagline.trim().length < 18 && brand.concept.trim().length > brand.tagline.trim().length
      ? brand.concept.trim()
      : brand.tagline.trim();

  return (
    <BrandMediaSection
      id="aplicacoes"
      title="Em uso"
      subtitle="O símbolo carrega a marca onde o espaço é mínimo: abas do navegador, tela inicial do celular e avatares sociais."
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Favicon Browser Tab Bar */}
        <div
          className="group bm-card-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[340px] lg:min-h-[390px] border"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex-1 flex items-center pt-1">
            <div
              className="w-full rounded-xl overflow-hidden border"
              style={{
                borderColor: "var(--rule-strong)",
                backgroundColor: "var(--surface-2)",
              }}
            >
              {/* Tab strip */}
              <div className="flex items-end gap-1.5 px-2.5 pt-2.5 text-[12.5px]">
                <div className="flex items-center gap-1 pb-2.5 pr-1.5 pl-1" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--rule-strong)" }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--rule-strong)" }} />
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--rule-strong)" }} />
                </div>

                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-t-lg font-medium border-t border-x min-w-0"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--rule)",
                    color: "var(--ink)",
                  }}
                >
                  <span className="w-4 h-4 flex items-center justify-center shrink-0 overflow-hidden">
                    <BrandSymbol
                      brand={brand}
                      variant="primary"
                      size={16}
                      className="max-w-full max-h-full"
                    />
                  </span>
                  <span className="truncate max-w-[130px] text-[12px]">
                    {brand.name}
                  </span>
                </div>
                <div className="px-2.5 py-2 shrink-0 text-[12px]" style={{ color: "var(--muted)" }}>
                  Inbox
                </div>
              </div>

              {/* Address bar */}
              <div
                className="px-3.5 py-2.5 border-t text-[11.5px] flex items-center justify-between gap-2"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--rule)",
                  color: "var(--muted)",
                }}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0 opacity-60">
                    <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                  <span className="truncate">{brand.name} · Brand guidelines</span>
                </span>
                <span className="tabular-nums shrink-0 text-[10.5px]">16 px</span>
              </div>
            </div>
          </div>

          <div
            className="pt-5 mt-6 border-t flex items-end justify-between gap-3"
            style={{ borderColor: "var(--rule)" }}
          >
            <div>
              <div className="text-[14px] font-medium tracking-[-0.015em]" style={{ color: "var(--ink)" }}>
                Favicon
              </div>
              <div className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>
                Símbolo nítido a 16 px em abas congestionadas
              </div>
            </div>
            <span className="text-[10.5px] font-medium tabular-nums shrink-0" style={{ color: "var(--muted)" }}>
              16 × 16
            </span>
          </div>
        </div>

        {/* Card 2: App Icon on Blurred Brand Wallpaper Grid */}
        <div
          className="group bm-card-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[340px] lg:min-h-[390px] text-white relative overflow-hidden border"
          style={{
            background: "var(--grad)",
            borderColor: "rgba(255,255,255,0.14)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          {/* Soft atmospheric glow for wallpaper depth */}
          <span
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.22) 0%, transparent 62%)",
            }}
          />

          <div className="flex-1 flex items-center relative z-10">
            <div className="w-full grid grid-cols-4 gap-3.5 sm:gap-4">
              {Array.from({ length: 8 }).map((_, idx) => {
                const isBrandApp = idx === 5;
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-[22%] flex items-center justify-center overflow-hidden transition-transform duration-300 ease-[var(--ease-out)] ${
                      isBrandApp ? "p-2.5 sm:p-3 group-hover:scale-[1.07]" : "border"
                    }`}
                    style={{
                      backgroundColor: isBrandApp ? "#0B0D12" : "rgba(255,255,255,0.2)",
                      borderColor: isBrandApp ? undefined : "rgba(255,255,255,0.26)",
                      backdropFilter: isBrandApp ? undefined : "blur(8px)",
                      boxShadow: isBrandApp
                        ? "0 14px 28px -6px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)"
                        : "inset 0 1px 0 rgba(255,255,255,0.22)",
                    }}
                  >
                    {isBrandApp && (
                      <BrandSymbol
                        brand={brand}
                        variant="on-brand"
                        size={40}
                        className="max-w-full max-h-full"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-5 mt-6 border-t border-white/15 flex items-end justify-between gap-3 relative z-10">
            <div>
              <div className="text-[14px] font-medium tracking-[-0.015em] text-white">
                Ícone de app
              </div>
              <div className="text-[12px] mt-0.5 text-white/80">
                Base escura com símbolo branco
              </div>
            </div>
            <span className="text-[10.5px] font-medium tabular-nums text-white/75 shrink-0">
              iOS · Android
            </span>
          </div>
        </div>

        {/* Card 3: Social Avatar & Post Card */}
        <div
          className="group bm-card-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[340px] lg:min-h-[390px] border"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex-1 flex items-center pt-1">
            <div
              className="w-full rounded-xl p-4 sm:p-5 border space-y-3.5"
              style={{
                backgroundColor: "var(--surface-2)",
                borderColor: "var(--rule)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 p-2.5 overflow-hidden border border-white/10"
                  style={{ backgroundColor: "#0B0D12" }}
                >
                  <BrandSymbol
                    brand={brand}
                    variant="on-brand"
                    size={26}
                    className="max-w-full max-h-full"
                  />
                </div>
                <div className="min-w-0">
                  <div
                    className="text-[14.5px] font-medium tracking-[-0.015em] leading-tight truncate"
                    style={{ color: "var(--ink)" }}
                  >
                    {brand.name}
                  </div>
                  <div className="text-[12px] mt-0.5 tabular-nums truncate" style={{ color: "var(--muted)" }}>
                    @{handle} · 2h
                  </div>
                </div>
              </div>

              <p
                className="text-[13.5px] leading-[1.55]"
                style={{ color: "var(--ink-2)" }}
              >
                {postText}
              </p>
            </div>
          </div>

          <div
            className="pt-5 mt-6 border-t flex items-end justify-between gap-3"
            style={{ borderColor: "var(--rule)" }}
          >
            <div>
              <div className="text-[14px] font-medium tracking-[-0.015em]" style={{ color: "var(--ink)" }}>
                Avatar
              </div>
              <div className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>
                Disco escuro com símbolo centralizado
              </div>
            </div>
            <span className="text-[10.5px] font-medium tabular-nums shrink-0" style={{ color: "var(--muted)" }}>
              1:1 · Social
            </span>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
