"use client";

import React from "react";
import { BRAND_INFO, VOICE_COMPARISONS } from "@/lib/brand-data";
import { SectionShell } from "../SectionShell";

export function VoiceSection() {
  return (
    <SectionShell
      id="voz"
      number="13"
      title="Voz"
      description="A escrita da Kanto evita hipérboles e adjetivos vazios. Cada frase informa o que o objeto faz, como funciona ou onde se aplica."
      band="paper"
    >
      {/* 3 Tone Words */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        {BRAND_INFO.voiceWords.map((word, idx) => (
          <div
            key={word}
            className="border p-6"
            style={{
              backgroundColor: "var(--color-paper-hi)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-card)",
            }}
          >
            <div className="text-xs tabular-nums mb-2" style={{ color: "var(--color-accent)" }}>
              0{idx + 1}
            </div>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-2xl)",
                color: "var(--color-ink)",
              }}
            >
              {word}
            </div>
          </div>
        ))}
      </div>

      {/* Real Brand Phrases */}
      <div
        className="border p-6 sm:p-8 mb-10"
        style={{
          backgroundColor: "var(--color-ink)",
          borderColor: "var(--color-ink)",
          borderRadius: "var(--radius-card)",
        }}
      >
        <div className="text-xs mb-5" style={{ color: "var(--color-muted)" }}>
          Frases reais da marca
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BRAND_INFO.phrases.map((phrase) => (
            <blockquote
              key={phrase}
              className="border-l-2 pl-4 text-lg"
              style={{
                borderColor: "var(--color-accent)",
                fontFamily: "var(--font-display)",
                color: "var(--color-paper)",
                lineHeight: "var(--leading-snug)",
              }}
            >
              {phrase}
            </blockquote>
          ))}
        </div>
      </div>

      {/* Do / Don't Copy Table */}
      <div
        className="border divide-y"
        style={{
          backgroundColor: "var(--color-paper-hi)",
          borderColor: "var(--color-rule)",
          borderRadius: "var(--radius-card)",
        }}
      >
        {VOICE_COMPARISONS.map((item, idx) => (
          <div
            key={idx}
            className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5"
            style={{ borderColor: "var(--color-rule)" }}
          >
            <div className="lg:col-span-5">
              <div className="text-xs font-medium mb-1.5" style={{ color: "var(--color-success)" }}>
                Dizemos assim
              </div>
              <p className="text-sm" style={{ color: "var(--color-ink)" }}>
                {item.say}
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="text-xs font-medium mb-1.5" style={{ color: "var(--color-danger)" }}>
                Não dizemos assim
              </div>
              <p className="text-sm line-through" style={{ color: "var(--color-muted)" }}>
                {item.dont}
              </p>
            </div>
            <div className="lg:col-span-2 text-xs" style={{ color: "var(--color-ink-2)" }}>
              {item.note}
            </div>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
