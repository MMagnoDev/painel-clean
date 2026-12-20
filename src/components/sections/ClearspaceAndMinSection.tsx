"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandLockup, BrandSymbol } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function ClearspaceAndMinSection({ brand }: { brand: BrandIdentity }) {
  return (
    <>
      <BrandMediaSection
        id="respiro"
        title="Área de respiro"
        subtitle="Mantenha pelo menos um quarto da altura do símbolo livre em todos os lados. Nenhum texto, borda ou outro elemento entra nessa zona."
      >
        <div
          className="rounded-2xl p-10 sm:p-16 min-h-[380px] sm:min-h-[460px] lg:min-h-[56vh] flex flex-col items-center justify-center"
          style={{
            backgroundColor: "var(--surface)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div
            className="relative px-14 py-12 sm:px-20 sm:py-16 rounded-xl border border-dashed"
            style={{
              borderColor: "var(--brand)",
              backgroundColor: "color-mix(in srgb, var(--brand) 5%, transparent)",
            }}
          >
            <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[10.5px] tabular-nums" style={{ color: "var(--brand)" }}>
              0.25x
            </span>
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10.5px] tabular-nums" style={{ color: "var(--brand)" }}>
              0.25x
            </span>
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10.5px] tabular-nums" style={{ color: "var(--brand)" }}>
              0.25x
            </span>
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10.5px] tabular-nums" style={{ color: "var(--brand)" }}>
              0.25x
            </span>
            <BrandLockup brand={brand} variant="primary" size={128} />
          </div>
        </div>
      </BrandMediaSection>

      {/* Exact 2-card Minimum size layout matching steps/61/media_0.png */}
      <BrandMediaSection
        id="minimo"
        title="Tamanho mínimo"
        subtitle="O lockup permanece legível até 80 px de largura em tela e 22 mm impresso. Abaixo disso, use somente o símbolo isolado (mínimo 16 px)."
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Left Card: Lockup Scale */}
          <div
            className="rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[280px] sm:min-h-[340px]"
            style={{
              backgroundColor: "var(--surface)",
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            <div className="my-auto py-4 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="flex flex-col items-start gap-2">
                  <BrandLockup brand={brand} variant="primary" size={58} />
                  <span className="text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                    200 px
                  </span>
                </div>
                <div className="flex flex-col items-start gap-2">
                  <BrandLockup brand={brand} variant="primary" size={44} />
                  <span className="text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                    140 px
                  </span>
                </div>
                <div className="flex flex-col items-start gap-2">
                  <BrandLockup brand={brand} variant="primary" size={34} />
                  <span className="text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                    100 px
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-1.5 pt-2">
                <BrandLockup brand={brand} variant="primary" size={24} />
                <span className="text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                  80 px mín. · 22 mm impresso
                </span>
              </div>
            </div>

            <div className="text-[11px] pt-3" style={{ color: "var(--muted)" }}>
              Escala do lockup
            </div>
          </div>

          {/* Right Card: Symbol & Distance Blur Test */}
          <div
            className="rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-[280px] sm:min-h-[340px]"
            style={{
              backgroundColor: "var(--surface)",
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            <div className="my-auto py-6 flex items-end justify-center gap-8 sm:gap-10">
              <div className="flex flex-col items-center gap-2">
                <BrandSymbol brand={brand} variant="primary" size={58} />
                <span className="text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                  48 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <BrandSymbol brand={brand} variant="primary" size={38} />
                <span className="text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                  30 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <BrandSymbol brand={brand} variant="primary" size={22} />
                <span className="text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                  16 px
                </span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="blur-[1.4px] opacity-85">
                  <BrandSymbol brand={brand} variant="primary" size={44} />
                </div>
                <span className="text-[10.5px] tabular-nums" style={{ color: "var(--muted)" }}>
                  A 5 m
                </span>
              </div>
            </div>

            <div className="text-[11px] pt-3" style={{ color: "var(--muted)" }}>
              Teste de distância e símbolo
            </div>
          </div>
        </div>
      </BrandMediaSection>
    </>
  );
}
