"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandLockup, BrandSymbol } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function ClearspaceAndMinSection({ brand }: { brand: BrandIdentity }) {
  const adaptiveVariant = "primary" as const;

  return (
    <>
      <BrandMediaSection
        id="respiro"
        title="Área de respiro"
        subtitle="Mantenha pelo menos um quarto da altura do símbolo livre em todos os lados. Nenhum texto, borda ou outro elemento entra nessa zona."
      >
        <div
          className="rounded-2xl border p-8 sm:p-14 min-h-[380px] sm:min-h-[460px] lg:min-h-[56vh] flex flex-col justify-between relative overflow-hidden"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          {/* Subtle architectural dot backdrop */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-45"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--rule-strong) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="my-auto py-8 flex items-center justify-center relative z-10">
            <div
              className="relative px-14 py-12 sm:px-20 sm:py-16 rounded-xl border border-dashed"
              style={{
                borderColor: "var(--brand)",
                backgroundColor: "color-mix(in srgb, var(--brand) 6%, transparent)",
              }}
            >
              {/* Architectural corner registration marks (crisp 90° crop ticks) */}
              <span aria-hidden="true" className="absolute -top-1 -left-1 w-2.5 h-2.5 border-t border-l" style={{ borderColor: "var(--brand)" }} />
              <span aria-hidden="true" className="absolute -top-1 -right-1 w-2.5 h-2.5 border-t border-r" style={{ borderColor: "var(--brand)" }} />
              <span aria-hidden="true" className="absolute -bottom-1 -left-1 w-2.5 h-2.5 border-b border-l" style={{ borderColor: "var(--brand)" }} />
              <span aria-hidden="true" className="absolute -bottom-1 -right-1 w-2.5 h-2.5 border-b border-r" style={{ borderColor: "var(--brand)" }} />

              <span className="absolute top-2.5 left-1/2 -translate-x-1/2 text-[10.5px] font-medium tabular-nums" style={{ color: "var(--brand)" }}>
                0,25x
              </span>
              <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[10.5px] font-medium tabular-nums" style={{ color: "var(--brand)" }}>
                0,25x
              </span>
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10.5px] font-medium tabular-nums" style={{ color: "var(--brand)" }}>
                0,25x
              </span>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-medium tabular-nums" style={{ color: "var(--brand)" }}>
                0,25x
              </span>

              {/* Inner mark bounding hairline */}
              <div
                className="p-3 sm:p-4 rounded-lg border"
                style={{
                  borderColor: "color-mix(in srgb, var(--brand) 28%, transparent)",
                  backgroundColor: "var(--surface)",
                }}
              >
                <BrandLockup brand={brand} variant={adaptiveVariant} size={120} />
              </div>
            </div>
          </div>

          <div
            className="pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-[11px] tabular-nums relative z-10"
            style={{ borderColor: "var(--rule)", color: "var(--muted)" }}
          >
            <span>
              Margem mínima de proteção:{" "}
              <strong className="font-medium" style={{ color: "var(--ink)" }}>
                0,25× altura do símbolo
              </strong>
            </span>
            <span>Digital & Impresso</span>
          </div>
        </div>
      </BrandMediaSection>

      <BrandMediaSection
        id="minimo"
        title="Tamanho mínimo"
        subtitle="O lockup permanece legível até 80 px de largura em tela e 22 mm impresso. Abaixo disso, use somente o símbolo isolado (mínimo 16 px)."
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Left Card: Lockup Scale */}
          <div
            className="rounded-2xl border p-6 sm:p-8 flex flex-col justify-between min-h-[300px] sm:min-h-[360px]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            <div className="my-auto py-4 space-y-7">
              <div
                className="flex flex-wrap items-end justify-between gap-6 pb-5 border-b"
                style={{ borderColor: "var(--rule)" }}
              >
                <div className="flex flex-col items-start gap-2.5">
                  <BrandLockup brand={brand} variant={adaptiveVariant} size={56} />
                  <span className="text-[10.5px] font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                    200 px
                  </span>
                </div>
                <div className="flex flex-col items-start gap-2.5">
                  <BrandLockup brand={brand} variant={adaptiveVariant} size={42} />
                  <span className="text-[10.5px] font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                    140 px
                  </span>
                </div>
                <div className="flex flex-col items-start gap-2.5">
                  <BrandLockup brand={brand} variant={adaptiveVariant} size={32} />
                  <span className="text-[10.5px] font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                    100 px
                  </span>
                </div>
              </div>

              <div
                className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3.5 rounded-xl border"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--rule)",
                }}
              >
                <BrandLockup brand={brand} variant={adaptiveVariant} size={24} />
                <span className="text-[11px] font-medium tabular-nums" style={{ color: "var(--ink-2)" }}>
                  80 px mín. · 22 mm impresso
                </span>
              </div>
            </div>

            <div
              className="flex items-center justify-between text-[11px] pt-4 border-t"
              style={{ borderColor: "var(--rule)", color: "var(--muted)" }}
            >
              <span className="font-medium" style={{ color: "var(--ink)" }}>Escala do lockup</span>
              <span className="tabular-nums">Mín. 80 px</span>
            </div>
          </div>

          {/* Right Card: Symbol & Distance Blur Test */}
          <div
            className="rounded-2xl border p-6 sm:p-8 flex flex-col justify-between min-h-[300px] sm:min-h-[360px]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            <div className="my-auto py-6 flex flex-wrap items-end justify-center gap-7 sm:gap-10">
              <div className="flex flex-col items-center gap-2.5">
                <BrandSymbol brand={brand} variant={adaptiveVariant} size={56} />
                <span className="text-[10.5px] font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                  48 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2.5">
                <BrandSymbol brand={brand} variant={adaptiveVariant} size={36} />
                <span className="text-[10.5px] font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                  30 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2.5">
                <BrandSymbol brand={brand} variant={adaptiveVariant} size={20} />
                <span className="text-[10.5px] font-medium tabular-nums" style={{ color: "var(--brand)" }}>
                  16 px mín.
                </span>
              </div>
              <span
                aria-hidden="true"
                className="hidden sm:block h-14 w-px self-center"
                style={{ backgroundColor: "var(--rule)" }}
              />
              <div className="flex flex-col items-center gap-2.5">
                <div className="blur-[1.3px] opacity-85">
                  <BrandSymbol brand={brand} variant={adaptiveVariant} size={44} />
                </div>
                <span className="text-[10.5px] font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                  A 5 m
                </span>
              </div>
            </div>

            <div
              className="flex items-center justify-between text-[11px] pt-4 border-t"
              style={{ borderColor: "var(--rule)", color: "var(--muted)" }}
            >
              <span className="font-medium" style={{ color: "var(--ink)" }}>Teste de distância e símbolo</span>
              <span className="tabular-nums">Mín. 16 px</span>
            </div>
          </div>
        </div>
      </BrandMediaSection>
    </>
  );
}
