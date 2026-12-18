"use client";

import React from "react";
import { SectionShell } from "../SectionShell";
import { KantoLogo, KantoSymbol } from "../KantoLogo";

export function ApplicationsSection() {
  return (
    <SectionShell
      id="aplicacoes"
      number="14"
      title="Aplicações"
      description="Simulações estruturais construídas em CSS puro utilizando apenas os design tokens da marca."
      band="paper-2"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. Outdoor */}
        <div
          className="border p-5 flex flex-col justify-between crop-frame md:col-span-2"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div
            className="aspect-[21/9] w-full p-6 sm:p-8 flex flex-col justify-between border"
            style={{
              backgroundColor: "var(--color-ink)",
              borderColor: "var(--color-ink)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <div className="flex items-center justify-between">
              <KantoLogo variant="light" size={28} />
              <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                SÃO PAULO · 9 × 3 M
              </span>
            </div>
            <div
              className="max-w-md"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(1.25rem, 2.5vw, 2rem)",
                color: "var(--color-paper)",
                lineHeight: 1.05,
              }}
            >
              Menos superfície, mais estrutura.
            </div>
          </div>
          <div className="pt-3 flex justify-between text-xs" style={{ color: "var(--color-muted)" }}>
            <span>Outdoor horizontal</span>
            <span className="tabular-nums">Proporção 21:9</span>
          </div>
        </div>

        {/* 2. Post de rede social */}
        <div
          className="border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div
            className="aspect-square w-full p-6 flex flex-col justify-between border proof-grid"
            style={{
              backgroundColor: "var(--color-paper)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <div className="flex justify-between items-center text-xs" style={{ color: "var(--color-muted)" }}>
              <span>@kanto.studio</span>
              <span className="tabular-nums">01/04</span>
            </div>
            <div className="my-auto">
              <KantoSymbol size={44} />
              <div
                className="mt-4 text-xl"
                style={{ fontFamily: "var(--font-display)", color: "var(--color-ink)", lineHeight: 1.1 }}
              >
                Sistemas feitos para durar em qualquer escala.
              </div>
            </div>
            <div className="h-1 w-12" style={{ backgroundColor: "var(--color-accent)" }} />
          </div>
          <div className="pt-3 flex justify-between text-xs" style={{ color: "var(--color-muted)" }}>
            <span>Post social</span>
            <span className="tabular-nums">1:1</span>
          </div>
        </div>

        {/* 3. Ícone de App + 4. Favicons */}
        <div
          className="border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="py-4 flex items-center justify-around gap-4">
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-20 h-20 flex items-center justify-center border"
                style={{
                  backgroundColor: "var(--color-ink)",
                  borderColor: "var(--color-ink)",
                  borderRadius: "18px",
                  boxShadow: "var(--shadow-sheet)",
                }}
              >
                <KantoSymbol fg="#F4F7F9" accent="#FF6B2B" size={42} />
              </div>
              <span className="text-xs" style={{ color: "var(--color-muted)" }}>
                Ícone de app
              </span>
            </div>

            <div className="flex flex-col items-start gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 flex items-center justify-center border"
                  style={{
                    backgroundColor: "var(--color-paper)",
                    borderColor: "var(--color-rule)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <KantoSymbol size={24} />
                </div>
                <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                  48 px
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 flex items-center justify-center border"
                  style={{
                    backgroundColor: "var(--color-paper)",
                    borderColor: "var(--color-rule)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <KantoSymbol size={18} />
                </div>
                <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                  32 px
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="w-5 h-5 flex items-center justify-center border"
                  style={{
                    backgroundColor: "var(--color-paper)",
                    borderColor: "var(--color-rule)",
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <KantoSymbol size={12} />
                </div>
                <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                  16 px
                </span>
              </div>
            </div>
          </div>
          <div className="pt-3 flex justify-between text-xs border-t" style={{ borderColor: "var(--color-rule)", color: "var(--color-muted)" }}>
            <span>App & Favicons</span>
            <span>Símbolo isolado</span>
          </div>
        </div>

        {/* 5. Camiseta */}
        <div
          className="border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div
            className="h-48 flex items-center justify-center relative border"
            style={{
              backgroundColor: "var(--color-paper-2)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            {/* Silhueta minimalista de camiseta em CSS */}
            <div
              className="w-36 h-40 relative flex items-start justify-end pt-10 pr-7 border"
              style={{
                backgroundColor: "var(--color-ink)",
                borderColor: "var(--color-ink)",
                clipPath:
                  "polygon(22% 0%, 38% 8%, 62% 8%, 78% 0%, 100% 18%, 88% 36%, 80% 30%, 80% 100%, 20% 100%, 20% 30%, 12% 36%, 0% 18%)",
              }}
            >
              <KantoSymbol fg="#F4F7F9" accent="#FF6B2B" size={18} />
            </div>
          </div>
          <div className="pt-3 flex justify-between text-xs" style={{ color: "var(--color-muted)" }}>
            <span>Camiseta (peito esquerdo)</span>
            <span className="tabular-nums">28 mm</span>
          </div>
        </div>

        {/* 6. Cartão de visita */}
        <div
          className="border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div
            className="h-48 flex items-center justify-center p-4 border"
            style={{
              backgroundColor: "var(--color-paper-2)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <div
              className="w-full max-w-[260px] aspect-[85/55] p-4 flex flex-col justify-between border"
              style={{
                backgroundColor: "var(--color-paper-hi)",
                borderColor: "var(--color-rule)",
                borderRadius: "var(--radius-sm)",
                boxShadow: "var(--shadow-sheet)",
              }}
            >
              <KantoLogo variant="primary" size={20} />
              <div className="flex items-end justify-between text-[11px]" style={{ color: "var(--color-ink-2)" }}>
                <div>
                  <div className="font-medium" style={{ color: "var(--color-ink)" }}>
                    Clara Mendes
                  </div>
                  <div style={{ color: "var(--color-muted)" }}>Direção de sistema</div>
                </div>
                <div className="tabular-nums text-right" style={{ color: "var(--color-muted)" }}>
                  kanto.studio
                </div>
              </div>
            </div>
          </div>
          <div className="pt-3 flex justify-between text-xs" style={{ color: "var(--color-muted)" }}>
            <span>Cartão de visita</span>
            <span className="tabular-nums">85 × 55 mm</span>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
