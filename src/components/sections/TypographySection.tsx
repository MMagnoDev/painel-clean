"use client";

import React from "react";
import { TYPE_SCALE } from "@/lib/brand-data";
import { SectionShell } from "../SectionShell";

export function TypographySection() {
  return (
    <SectionShell
      id="tipografia"
      number="10"
      title="Tipografia"
      description="Hedvig Letters Serif conduz títulos e wordmark; Public Sans sustenta interface, texto corrido e leituras tabulares."
      band="paper-2"
    >
      {/* Specimen Hero */}
      <div
        className="border p-6 sm:p-10 mb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end crop-frame"
        style={{
          backgroundColor: "var(--color-paper-hi)",
          borderColor: "var(--color-rule)",
          borderRadius: "var(--radius-card)",
        }}
      >
        <div className="lg:col-span-6">
          <div className="text-xs mb-3" style={{ color: "var(--color-accent)" }}>
            Display · Hedvig Letters Serif (400)
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(3.25rem, 6vw, 5.25rem)",
              lineHeight: 0.95,
              letterSpacing: "var(--tracking-display)",
              color: "var(--color-ink)",
            }}
          >
            Aa Bb Cc
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3 text-sm" style={{ color: "var(--color-ink-2)" }}>
          <div className="tracking-normal break-words">
            ABCDEFGHIJKLMNOPQRSTUVWXYZ
          </div>
          <div className="tracking-normal break-words">
            abcdefghijklmnopqrstuvwxyz
          </div>
          <div className="tabular-nums" style={{ color: "var(--color-ink)" }}>
            0123456789 · .,;:?! — % / ° ( )
          </div>
        </div>
      </div>

      {/* Scale Table */}
      <div
        className="border divide-y mb-8"
        style={{
          backgroundColor: "var(--color-paper-hi)",
          borderColor: "var(--color-rule)",
          borderRadius: "var(--radius-card)",
        }}
      >
        {TYPE_SCALE.map((row) => (
          <div
            key={row.name}
            className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-baseline"
            style={{ borderColor: "var(--color-rule)" }}
          >
            <div className="lg:col-span-4 space-y-1">
              <div className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
                {row.name}
              </div>
              <div className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                {row.family} · {row.weight} · {row.size} · lh {row.leading}
              </div>
            </div>
            <div
              className="lg:col-span-8"
              style={{
                fontFamily:
                  row.family === "Hedvig Letters Serif" ? "var(--font-display)" : "var(--font-body)",
                fontWeight: Number(row.weight),
                fontSize:
                  row.name === "Hero / Capa"
                    ? "var(--text-3xl)"
                    : row.name === "Título de Seção"
                      ? "var(--text-2xl)"
                      : row.name === "Subtítulo"
                        ? "var(--text-xl)"
                        : row.name === "Corpo de Texto"
                          ? "var(--text-base)"
                          : "var(--text-xs)",
                lineHeight: row.leading,
                color: "var(--color-ink)",
              }}
            >
              {row.sample}
            </div>
          </div>
        ))}
      </div>

      {/* Short Rules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          className="border p-5"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="text-sm font-medium mb-1.5" style={{ color: "var(--color-ink)" }}>
            1. Caixa de sentença
          </div>
          <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
            Títulos e rótulos usam caixa de sentença, sem letras espaçadas em caixa alta.
          </p>
        </div>

        <div
          className="border p-5"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="text-sm font-medium mb-1.5" style={{ color: "var(--color-ink)" }}>
            2. Números tabulares
          </div>
          <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
            Medidas, cotas, códigos e tabelas aplicam sempre <code className="text-xs">tabular-nums</code>.
          </p>
        </div>

        <div
          className="border p-5"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="text-sm font-medium mb-1.5" style={{ color: "var(--color-ink)" }}>
            3. Separação de papéis
          </div>
          <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
            Hedvig nunca é usada em parágrafos longos; Public Sans nunca substitui o wordmark.
          </p>
        </div>
      </div>
    </SectionShell>
  );
}
