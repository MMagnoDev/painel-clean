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
          className="group rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[340px] lg:min-h-[390px] border transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div className="flex-1 flex items-start pt-2">
            <div
              className="w-full rounded-2xl overflow-hidden border"
              style={{
                borderColor: "var(--rule-strong)",
                backgroundColor: "var(--surface-2)",
              }}
            >
              {/* Tab strip */}
              <div className="flex items-end gap-1.5 px-2.5 pt-2.5 text-[13px]">
                <div
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded-t-xl font-medium shadow-xs min-w-0"
                  style={{ backgroundColor: "var(--surface)", color: "var(--ink)" }}
                >
                  <span className="w-5 h-5 flex items-center justify-center shrink-0 overflow-hidden">
                    <BrandSymbol
                      brand={brand}
                      variant="primary"
                      size={18}
                      className="max-w-full max-h-full"
                    />
                  </span>
                  <span className="truncate max-w-[140px]">
                    Visão geral · {brand.name}
                  </span>
                </div>
                <div className="px-3 py-2.5 shrink-0" style={{ color: "var(--muted)" }}>
                  Inbox
                </div>
              </div>

              {/* Address bar */}
              <div
                className="px-4 py-3 border-t text-[12.5px] flex items-center justify-between gap-2"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--rule)",
                  color: "var(--muted)",
                }}
              >
                <span className="truncate">{brand.name} · Brand guidelines</span>
                <span className="tabular-nums shrink-0">16 px</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <div className="text-[14px] font-semibold" style={{ color: "var(--ink)" }}>
              Favicon
            </div>
            <div className="text-[12.5px] mt-0.5" style={{ color: "var(--muted)" }}>
              Símbolo nítido a 16 px em abas congestionadas
            </div>
          </div>
        </div>

        {/* Card 2: App Icon on Blurred Brand Wallpaper Grid */}
        <div
          className="group rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[340px] lg:min-h-[390px] text-white relative overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md"
          style={{
            background: "var(--grad)",
            boxShadow: "var(--shadow-subtle)",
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
                    className={`aspect-square rounded-[18px] sm:rounded-[20px] flex items-center justify-center overflow-hidden transition-transform duration-300 ease-[var(--ease)] ${
                      isBrandApp ? "p-2.5 sm:p-3 group-hover:scale-105" : "border"
                    }`}
                    style={{
                      backgroundColor: isBrandApp ? "#0B0D12" : "rgba(255,255,255,0.25)",
                      borderColor: isBrandApp ? undefined : "rgba(255,255,255,0.28)",
                      backdropFilter: isBrandApp ? undefined : "blur(12px)",
                      boxShadow: isBrandApp
                        ? "0 14px 28px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.14)"
                        : "inset 0 1px 0 rgba(255,255,255,0.25)",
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

          <div className="pt-6 relative z-10">
            <div className="text-[14px] font-semibold text-white">Ícone de app</div>
            <div className="text-[12.5px] mt-0.5 text-white/80">
              Base escura com símbolo branco
            </div>
          </div>
        </div>

        {/* Card 3: Social Avatar & Post Card */}
        <div
          className="group rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[340px] lg:min-h-[390px] border transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div className="flex-1 flex flex-col justify-start pt-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-[52px] h-[52px] rounded-full flex items-center justify-center shrink-0 p-2.5 overflow-hidden"
                style={{ backgroundColor: "#0B0D12" }}
              >
                <BrandSymbol
                  brand={brand}
                  variant="on-brand"
                  size={28}
                  className="max-w-full max-h-full"
                />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[15.5px] font-semibold leading-tight truncate"
                  style={{ color: "var(--ink)" }}
                >
                  {brand.name}
                </div>
                <div className="text-[13px] mt-0.5 truncate" style={{ color: "var(--muted)" }}>
                  @{handle} · 2h
                </div>
              </div>
            </div>

            <p
              className="text-[15px] leading-[1.5]"
              style={{ color: "var(--ink)" }}
            >
              {postText}
            </p>
          </div>

          <div className="pt-6">
            <div className="text-[14px] font-semibold" style={{ color: "var(--ink)" }}>
              Avatar
            </div>
            <div className="text-[12.5px] mt-0.5" style={{ color: "var(--muted)" }}>
              Disco escuro com símbolo centralizado
            </div>
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
