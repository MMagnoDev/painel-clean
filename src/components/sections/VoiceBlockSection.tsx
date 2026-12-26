"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

const VOICE_PILLARS = [
  {
    index: "01",
    title: "Preciso",
    description:
      "Mostramos números reais, proporções e regras objetivas no lugar de adjetivos genéricos.",
  },
  {
    index: "02",
    title: "Contido",
    description:
      "Frases curtas, sem exclamações artificiais e sem promessas exageradas.",
  },
  {
    index: "03",
    title: "Aplicável",
    description:
      "Cada regra resolve uma dúvida real de quem vai colocar a marca no ar hoje.",
  },
];

export function VoiceBlockSection({ brand }: { brand: BrandIdentity }) {
  return (
    <BrandMediaSection
      id="voz"
      number="07"
      label="Voz"
      title="Direto, claro e sem excessos."
      subtitle={`A comunicação da ${brand.name} prioriza fatos, medidas e orientação prática para quem decide rápido.`}
    >
      <div
        className="rounded-2xl border grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x overflow-hidden"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--rule)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        {VOICE_PILLARS.map((pillar) => (
          <div
            key={pillar.index}
            className="p-7 sm:p-8 flex flex-col justify-between gap-7"
            style={{ borderColor: "var(--rule)" }}
          >
            <div className="flex items-center justify-between gap-3">
              <span
                className="text-[11.5px] font-medium tabular-nums"
                style={{ color: "var(--brand)" }}
              >
                {pillar.index}
              </span>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "var(--rule-strong)" }}
              />
            </div>

            <div className="space-y-2.5">
              <h3
                className="text-[20px] font-medium tracking-[-0.03em] leading-tight"
                style={{ color: "var(--ink)" }}
              >
                {pillar.title}
              </h3>
              <p
                className="text-[13.5px] leading-[1.6]"
                style={{ color: "var(--ink-2)" }}
              >
                {pillar.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </BrandMediaSection>
  );
}
