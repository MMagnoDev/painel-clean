"use client";

import React from "react";
import { SectionShell } from "../SectionShell";
import { KantoLogo, LogoVariant } from "../KantoLogo";

const COMBINATIONS: {
  bgLabel: string;
  bg: string;
  variant: LogoVariant;
  approved: boolean;
  reason: string;
}[] = [
  {
    bgLabel: "Papel Técnico (#F4F7F9)",
    bg: "var(--color-paper)",
    variant: "primary",
    approved: true,
    reason: "Contraste 16,4:1 · Uso prioritário",
  },
  {
    bgLabel: "Papel Mineral (#E9EFF3)",
    bg: "var(--color-paper-2)",
    variant: "dark",
    approved: true,
    reason: "Monocromático sobre superfície neutra",
  },
  {
    bgLabel: "Tinta Azul-Preta (#0F1722)",
    bg: "var(--color-ink)",
    variant: "light",
    approved: true,
    reason: "Versão clara com eixo cádmio",
  },
  {
    bgLabel: "Cádmio Sinal (#FF6B2B)",
    bg: "var(--color-accent)",
    variant: "accent",
    approved: true,
    reason: "Somente versão monocromática em tinta",
  },
  {
    bgLabel: "Cádmio Sinal (#FF6B2B)",
    bg: "var(--color-accent)",
    variant: "primary",
    approved: false,
    reason: "O eixo cádmio desaparece sobre o fundo",
  },
  {
    bgLabel: "Grafite Frio (#5A6675)",
    bg: "var(--color-muted)",
    variant: "dark",
    approved: false,
    reason: "Contraste insuficiente abaixo de 3:1",
  },
];

export function LogoColorsSection() {
  return (
    <SectionShell
      id="cores-logo"
      number="07"
      title="Cores do logo"
      description="Matriz de compatibilidade entre as versões do logo e os fundos da paleta oficial."
      band="paper"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {COMBINATIONS.map((item, idx) => (
          <div
            key={`${item.bgLabel}-${idx}`}
            className="border flex flex-col justify-between"
            style={{
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-card)",
              backgroundColor: "var(--color-paper-hi)",
            }}
          >
            <div
              className="h-36 flex items-center justify-center p-6 border-b"
              style={{
                backgroundColor: item.bg,
                borderColor: "var(--color-rule)",
              }}
            >
              <KantoLogo variant={item.variant} size={36} />
            </div>

            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
                  {item.bgLabel}
                </div>
                <div className="text-xs mt-1" style={{ color: "var(--color-muted)" }}>
                  {item.reason}
                </div>
              </div>
              <span
                className="shrink-0 px-2 py-0.5 text-xs font-medium border"
                style={{
                  borderRadius: "var(--radius-pill)",
                  borderColor: item.approved ? "var(--color-success)" : "var(--color-danger)",
                  color: item.approved ? "var(--color-success)" : "var(--color-danger)",
                }}
              >
                {item.approved ? "Aprovado" : "Reprovado"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
