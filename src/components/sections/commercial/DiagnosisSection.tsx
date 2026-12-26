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
      <div className="space-y-3.5">
        {/* Balanced 12-Column Editorial Positioning Card */}
        <div
          className="rounded-2xl border p-8 sm:p-11 lg:p-12 flex flex-col justify-between gap-10 lg:gap-12"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
            <span
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full border font-medium"
              style={{
                backgroundColor: "var(--surface-2)",
                borderColor: "var(--rule)",
                color: "var(--ink)",
              }}
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: "var(--brand)" }}
              />
              {diagnosis.archetype}
            </span>
            <span style={{ color: "var(--muted)" }}>
              {brand.name} · {brand.sector}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <h3
              className="lg:col-span-7"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(1.85rem, 3.2vw, 2.75rem)",
                fontWeight: 500,
                letterSpacing: "-0.035em",
                lineHeight: 1.06,
                color: "var(--ink)",
              }}
            >
              {diagnosis.headline}
            </h3>

            <blockquote
              className="lg:col-span-5 lg:pl-8 lg:border-l pt-6 lg:pt-0 border-t lg:border-t-0"
              style={{
                borderColor: "var(--rule)",
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(1rem, 1.3vw, 1.15rem)",
                lineHeight: 1.6,
                color: "var(--ink-2)",
              }}
            >
              “{diagnosis.positioningStatement}”
            </blockquote>
          </div>
        </div>

        {/* Unified 3-Column Architectural Pillar Strip */}
        <div
          className="rounded-2xl border grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x overflow-hidden"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          {diagnosis.pillars.map((pillar, idx) => (
            <div
              key={`${pillar.label}-${idx}`}
              className="p-7 sm:p-8 flex flex-col justify-between gap-6"
              style={{ borderColor: "var(--rule)" }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[12px] font-medium"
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

              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.4rem, 2.1vw, 1.8rem)",
                  fontWeight: 500,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.15,
                  color: "var(--ink)",
                }}
              >
                {pillar.value}
              </div>

              <p
                className="text-[13px] leading-[1.58]"
                style={{ color: "var(--muted)" }}
              >
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </BrandMediaSection>
  );
}
