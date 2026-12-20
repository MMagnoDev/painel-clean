"use client";

import React, { useEffect, useState } from "react";
import type { MentorshipPhase } from "@/domain/commercial";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

interface MentorshipSectionProps {
  title: string;
  subtitle: string;
  phases: MentorshipPhase[];
}

export function MentorshipSection({ title, subtitle, phases }: MentorshipSectionProps) {
  const [activePhaseId, setActivePhaseId] = useState<string>(phases[0]?.id ?? "");

  useEffect(() => {
    if (!phases.some((p) => p.id === activePhaseId)) {
      setActivePhaseId(phases[0]?.id ?? "");
    }
  }, [phases, activePhaseId]);

  return (
    <BrandMediaSection id="mentoria" title={title} subtitle={subtitle} dark>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
          {phases.map((phase) => {
            const isActive = phase.id === activePhaseId;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => setActivePhaseId(phase.id)}
                aria-pressed={isActive}
                className="group bm-card-interactive min-h-[340px] rounded-2xl p-6 flex flex-col justify-between text-left border cursor-pointer"
                style={{
                  background: isActive ? "var(--grad)" : "rgba(255,255,255,0.03)",
                  borderColor: isActive ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.12)",
                  color: "#FFFFFF",
                }}
              >
                <div className="w-full space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[13px] font-semibold tabular-nums"
                      style={{ color: isActive ? "#FFFFFF" : "rgba(255,255,255,0.6)" }}
                    >
                      {phase.step}
                    </span>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-medium tabular-nums"
                      style={{
                        backgroundColor: isActive
                          ? "rgba(255,255,255,0.22)"
                          : "rgba(255,255,255,0.08)",
                        color: isActive ? "#FFFFFF" : "rgba(255,255,255,0.8)",
                      }}
                    >
                      {phase.duration}
                    </span>
                  </div>

                  <div>
                    <h3
                      className="mb-2.5"
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "1.25rem",
                        fontWeight: 500,
                        letterSpacing: "-0.025em",
                        lineHeight: 1.2,
                        color: "#FFFFFF",
                      }}
                    >
                      {phase.title}
                    </h3>
                    <p
                      className="text-[12.5px] leading-[1.55]"
                      style={{
                        color: isActive ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.68)",
                      }}
                    >
                      {phase.objective}
                    </p>
                  </div>
                </div>

                <div
                  className="pt-5 mt-6 border-t w-full"
                  style={{
                    borderColor: isActive ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.1)",
                  }}
                >
                  <div
                    className="text-[10.5px] font-medium uppercase tracking-[0.08em] mb-2.5"
                    style={{
                      color: isActive ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.52)",
                    }}
                  >
                    Entregáveis
                  </div>
                  <ul className="space-y-1.5">
                    {phase.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[12px] leading-[1.45]"
                        style={{
                          color: isActive ? "#FFFFFF" : "rgba(255,255,255,0.78)",
                        }}
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                          className="shrink-0 mt-0.5"
                        >
                          <path
                            d="M3.5 8.5L6.5 11.5L12.5 4.5"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </button>
            );
          })}
        </div>

        {/* Cadence Summary Strip */}
        <div
          className="rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-4 border text-[12px]"
          style={{
            borderColor: "rgba(255,255,255,0.12)",
            backgroundColor: "rgba(255,255,255,0.03)",
            color: "rgba(255,255,255,0.72)",
          }}
        >
          <span>Encontros executivos semanais · Acompanhamento direto com a liderança</span>
          <span className="tabular-nums text-white font-medium">
            {phases.length} etapas · Portal vivo atualizado a cada entrega
          </span>
        </div>
      </div>
    </BrandMediaSection>
  );
}
