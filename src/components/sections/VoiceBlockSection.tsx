"use client";

import React from "react";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

const VOICE_ITEMS = [
  {
    title: "Preciso",
    text: "Mostramos números reais, proporções e regras objetivas no lugar de adjetivos genéricos.",
  },
  {
    title: "Contido",
    text: "Frases curtas, sem exclamações artificiais e sem promessas exageradas.",
  },
  {
    title: "Aplicável",
    text: "Cada regra resolve uma dúvida real de quem vai colocar a marca no ar hoje.",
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
          boxShadow: "var(--shadow-subtle)",
        }}
      >
        {VOICE_ITEMS.map((item) => (
          <div
            key={item.title}
            className="p-7 sm:p-8 space-y-2.5"
            style={{ borderColor: "var(--rule)" }}
          >
            <h3
              className="text-[18px] font-medium tracking-[-0.025em]"
              style={{ color: "var(--ink)" }}
            >
              {item.title}
            </h3>
            <p className="text-[13.5px] leading-[1.6]" style={{ color: "var(--ink-2)" }}>
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </BrandMediaSection>
  );
}
