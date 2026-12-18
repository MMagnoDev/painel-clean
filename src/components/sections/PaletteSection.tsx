"use client";

import React, { useState } from "react";
import { BRAND_COLORS } from "@/lib/brand-data";
import { SectionShell } from "../SectionShell";

export function PaletteSection() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const copyHex = async (hex: string) => {
    await navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1600);
  };

  return (
    <SectionShell
      id="paleta"
      number="09"
      title="Paleta"
      description="Cinco cores estruturam todo o sistema. Clique em qualquer código hexadecimal para copiar."
      band="paper"
    >
      {/* Proportion bar */}
      <div className="mb-10">
        <div className="flex items-center justify-between text-xs mb-2" style={{ color: "var(--color-muted)" }}>
          <span>Proporção de uso recomendada</span>
          <span className="tabular-nums">Total: 100%</span>
        </div>
        <div
          className="h-8 w-full flex overflow-hidden border"
          style={{ borderColor: "var(--color-ink)", borderRadius: "var(--radius-sm)" }}
        >
          {BRAND_COLORS.map((c) => (
            <div
              key={c.id}
              title={`${c.name}: ${c.ratio}%`}
              style={{
                width: `${c.ratio}%`,
                backgroundColor: c.hex,
              }}
              className="h-full flex items-center justify-center text-xs tabular-nums font-medium"
            >
              {c.ratio >= 15 && (
                <span style={{ color: c.onDarkText ? "var(--color-paper)" : "var(--color-ink)" }}>
                  {c.ratio}%
                </span>
              )}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3 text-xs" style={{ color: "var(--color-ink-2)" }}>
          {BRAND_COLORS.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <span
                className="w-3 h-3 border inline-block"
                style={{ backgroundColor: c.hex, borderColor: "var(--color-rule)" }}
              />
              <span>
                {c.name} (<span className="tabular-nums">{c.ratio}%</span>)
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Color Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {BRAND_COLORS.map((c) => {
          const isCopied = copiedHex === c.hex;
          return (
            <div
              key={c.id}
              className="border flex flex-col justify-between"
              style={{
                borderColor: "var(--color-rule)",
                borderRadius: "var(--radius-card)",
                backgroundColor: "var(--color-paper-hi)",
              }}
            >
              <button
                type="button"
                onClick={() => copyHex(c.hex)}
                className="h-28 w-full p-4 flex items-end justify-between border-b text-left btn-press cursor-pointer"
                style={{
                  backgroundColor: c.hex,
                  borderColor: "var(--color-rule)",
                  color: c.onDarkText ? "var(--color-paper)" : "var(--color-ink)",
                }}
                aria-label={`Copiar código ${c.hex} da cor ${c.name}`}
              >
                <span className="text-sm font-medium">{c.name}</span>
                <span
                  className="px-2 py-0.5 text-xs tabular-nums border"
                  style={{
                    borderRadius: "var(--radius-sm)",
                    borderColor: c.onDarkText ? "rgba(244,247,249,0.4)" : "rgba(15,23,34,0.25)",
                    backgroundColor: c.onDarkText ? "rgba(15,23,34,0.35)" : "rgba(255,255,255,0.55)",
                  }}
                >
                  {isCopied ? "Copiado" : c.hex}
                </span>
              </button>

              <div className="p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span style={{ color: "var(--color-muted)" }}>Token</span>
                  <code style={{ color: "var(--color-ink)" }}>{c.token}</code>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--color-muted)" }}>RGB</span>
                  <span className="tabular-nums" style={{ color: "var(--color-ink)" }}>
                    {c.rgb}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--color-muted)" }}>CMYK</span>
                  <span className="tabular-nums" style={{ color: "var(--color-ink)" }}>
                    {c.cmyk}
                  </span>
                </div>
                <p className="pt-2 border-t" style={{ borderColor: "var(--color-rule)", color: "var(--color-ink-2)" }}>
                  {c.role}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </SectionShell>
  );
}
