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

  const gridColsClass =
    phases.length <= 2
      ? "md:grid-cols-2"
      : phases.length === 3
        ? "lg:grid-cols-3"
        : "md:grid-cols-2 lg:grid-cols-4";

  return (
    <BrandMediaSection id="mentoria" title={title} subtitle={subtitle} dark>
      <div className={`grid grid-cols-1 ${gridColsClass} gap-3.5 items-stretch`}>
        {phases.map((phase) => {
          const isActive = phase.id === activePhaseId;
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => setActivePhaseId(phase.id)}
              aria-pressed={isActive}
              className="group min-h-[360px] rounded-2xl p-8 sm:p-9 flex flex-col justify-between text-left border cursor-pointer transition-all duration-400 ease-[var(--ease)] hover:-translate-y-0.5"
              style={{
                background: isActive ? "var(--grad)" : "rgba(255,255,255,0.035)",
                borderColor: isActive ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)",
                color: "#FFFFFF",
              }}
            >
              <div className="w-full space-y-6">
                <span
                  className="block text-[12px] tabular-nums"
                  style={{
                    color: isActive ? "rgba(255,255,255,0.78)" : "rgba(255,255,255,0.48)",
                  }}
                >
                  {phase.duration}
                </span>

                <div className="space-y-3">
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "clamp(1.3rem, 1.8vw, 1.55rem)",
                      fontWeight: 500,
                      letterSpacing: "-0.03em",
                      lineHeight: 1.18,
                      color: "#FFFFFF",
                    }}
                  >
                    {phase.title}
                  </h3>
                  <p
                    className="text-[13.5px] leading-[1.6]"
                    style={{
                      color: isActive ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.62)",
                    }}
                  >
                    {phase.objective}
                  </p>
                </div>
              </div>

              <ul
                className="pt-6 mt-8 border-t w-full space-y-2 text-[13px] leading-[1.5]"
                style={{
                  borderColor: isActive ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)",
                  color: isActive ? "rgba(255,255,255,0.94)" : "rgba(255,255,255,0.76)",
                }}
              >
                {phase.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>
    </BrandMediaSection>
  );
}
