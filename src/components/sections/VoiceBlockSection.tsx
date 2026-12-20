"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function VoiceBlockSection({ brand }: { brand: BrandIdentity }) {
  return (
    <BrandMediaSection
      id="voz"
      number="07"
      label="Voz"
      title="Direto, claro e sem excessos."
      subtitle={`A comunicação da ${brand.name} prioriza fatos, medidas e orientação prática para quem decide rápido.`}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div
          className="border p-6"
          style={{
            borderColor: "var(--rule)",
            borderRadius: "var(--radius-card)",
            backgroundColor: "var(--surface-2)",
          }}
        >
          <div className="bm-label mb-2" style={{ color: "var(--brand)" }}>
            01 · Preciso
          </div>
          <p className="text-sm" style={{ color: "var(--ink-2)" }}>
            Mostramos números reais, proporções e regras objetivas no lugar de adjetivos genéricos.
          </p>
        </div>

        <div
          className="border p-6"
          style={{
            borderColor: "var(--rule)",
            borderRadius: "var(--radius-card)",
            backgroundColor: "var(--surface-2)",
          }}
        >
          <div className="bm-label mb-2" style={{ color: "var(--brand)" }}>
            02 · Contido
          </div>
          <p className="text-sm" style={{ color: "var(--ink-2)" }}>
            Frases curtas, sem exclamações artificiais e sem promessas exageradas.
          </p>
        </div>

        <div
          className="border p-6"
          style={{
            borderColor: "var(--rule)",
            borderRadius: "var(--radius-card)",
            backgroundColor: "var(--surface-2)",
          }}
        >
          <div className="bm-label mb-2" style={{ color: "var(--brand)" }}>
            03 · Aplicável
          </div>
          <p className="text-sm" style={{ color: "var(--ink-2)" }}>
            Cada regra resolve uma dúvida real de quem vai colocar a marca no ar hoje.
          </p>
        </div>
      </div>
    </BrandMediaSection>
  );
}
