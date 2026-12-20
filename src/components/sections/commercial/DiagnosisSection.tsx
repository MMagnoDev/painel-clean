"use client";

import React from "react";
import type { BrandIdentity } from "@/domain/brand";
import type { BrandDiagnosis } from "@/domain/commercial";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

interface DiagnosisSectionProps {
  brand: BrandIdentity;
  diagnosis: BrandDiagnosis;
}

export function DiagnosisSection({ brand, diagnosis }: DiagnosisSectionProps) {
  return (
    <BrandMediaSection
      id="diagnostico"
      title="Diagnóstico & posicionamento"
      subtitle={diagnosis.summary}
    >
      <div className="space-y-4">
        {/* Highlight Positioning Card */}
        <div
          className="rounded-2xl p-8 sm:p-10 lg:p-12 min-h-[300px] flex flex-col justify-between gap-8"
          style={{
            backgroundColor: "var(--surface)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11.5px] font-medium"
              style={{
                backgroundColor: "var(--surface-recessed)",
                color: "var(--ink)",
              }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: "var(--brand)" }}
              />
              <span>Arquétipo · {diagnosis.archetype}</span>
            </div>

            <span className="text-[11.5px]" style={{ color: "var(--muted)" }}>
              {brand.name} · {brand.sector}
            </span>
          </div>

          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.75rem, 3vw, 2.75rem)",
              fontWeight: 500,
              letterSpacing: "-0.035em",
              lineHeight: 1.08,
              color: "var(--ink)",
              maxWidth: "28ch",
            }}
          >
            {diagnosis.headline}
          </h3>

          <blockquote
            className="pl-5 sm:pl-6 border-l-2 max-w-3xl"
            style={{
              borderColor: "var(--brand)",
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(1.05rem, 1.45vw, 1.25rem)",
              lineHeight: 1.55,
              color: "var(--ink-2)",
            }}
          >
            “{diagnosis.positioningStatement}”
          </blockquote>
        </div>

        {/* 3 Strategic Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {diagnosis.pillars.map((pillar, idx) => (
            <div
              key={`${pillar.label}-${idx}`}
              className="rounded-2xl p-6 sm:p-7 min-h-[220px] flex flex-col justify-between transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md"
              style={{
                backgroundColor: "var(--surface)",
                boxShadow: "var(--shadow-subtle)",
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-[11px] font-medium uppercase tracking-[0.08em]"
                  style={{ color: "var(--muted)" }}
                >
                  {pillar.label}
                </span>
                <span
                  className="text-[11px] font-medium tabular-nums"
                  style={{ color: "var(--brand)" }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="my-auto py-5">
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "clamp(1.375rem, 2vw, 1.75rem)",
                    fontWeight: 500,
                    letterSpacing: "-0.03em",
                    lineHeight: 1.15,
                    color: "var(--ink)",
                  }}
                >
                  {pillar.value}
                </div>
              </div>

              <p className="text-[12.5px] leading-[1.55]" style={{ color: "var(--muted)" }}>
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </BrandMediaSection>
  );
}
