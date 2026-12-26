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

  const activeIndex = Math.max(
    0,
    phases.findIndex((p) => p.id === activePhaseId)
  );

  const gridColsClass =
    phases.length <= 2
      ? "md:grid-cols-2"
      : phases.length === 3
        ? "lg:grid-cols-3"
        : "md:grid-cols-2 lg:grid-cols-4";

  return (
    <BrandMediaSection id="mentoria" title={title} subtitle={subtitle} dark>
      <div className="space-y-4">
        {/* Desktop Architectural Timeline Rail */}
        {phases.length > 1 && (
          <div
            aria-hidden="true"
            className="hidden lg:flex items-center justify-between px-2 py-1 relative"
          >
            <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-px bg-white/12" />
            <div
              className="absolute left-4 top-1/2 -translate-y-1/2 h-px transition-[width] duration-400 ease-[var(--ease-out)]"
              style={{
                background: "var(--grad)",
                width:
                  phases.length > 1
                    ? `calc((100% - 2rem) * ${activeIndex / (phases.length - 1)})`
                    : "0%",
              }}
            />
            {phases.map((phase, idx) => {
              const isPassed = idx <= activeIndex;
              const isCurrent = phase.id === activePhaseId;
              return (
                <button
                  key={`rail-${phase.id}`}
                  type="button"
                  onClick={() => setActivePhaseId(phase.id)}
                  tabIndex={-1}
                  className="relative z-10 inline-flex items-center gap-2 px-2.5 h-6 rounded-full text-[11px] font-medium tabular-nums cursor-pointer transition-[background-color,color,border-color] duration-200 border"
                  style={{
                    backgroundColor: isCurrent ? "#FFFFFF" : "#11131A",
                    borderColor: isCurrent
                      ? "#FFFFFF"
                      : isPassed
                        ? "rgba(255,255,255,0.28)"
                        : "rgba(255,255,255,0.12)",
                    color: isCurrent
                      ? "#0B0D12"
                      : isPassed
                        ? "rgba(255,255,255,0.9)"
                        : "rgba(255,255,255,0.45)",
                  }}
                >
                  <span>{phase.step || String(idx + 1).padStart(2, "0")}</span>
                  <span className="hidden xl:inline">{phase.duration}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Phase Cards Grid */}
        <div className={`grid grid-cols-1 ${gridColsClass} gap-3.5 items-stretch`}>
          {phases.map((phase, idx) => {
            const isActive = phase.id === activePhaseId;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => setActivePhaseId(phase.id)}
                aria-pressed={isActive}
                className="group relative min-h-[360px] rounded-2xl p-7 sm:p-8 flex flex-col justify-between text-left border cursor-pointer overflow-hidden transition-[transform,border-color,background-color,box-shadow] duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 active:scale-[0.985]"
                style={{
                  background: isActive ? "var(--grad)" : "rgba(255,255,255,0.032)",
                  borderColor: isActive ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.09)",
                  boxShadow: isActive
                    ? "inset 0 1px 0 rgba(255,255,255,0.22), 0 18px 36px -20px rgba(0,0,0,0.6)"
                    : "inset 0 1px 0 rgba(255,255,255,0.04)",
                  color: "#FFFFFF",
                }}
              >
                {/* Controlled contrast scrim over active gradient for guaranteed readability */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(10,11,15,0.22) 0%, rgba(10,11,15,0.42) 100%)",
                    }}
                  />
                )}

                <div className="relative z-10 w-full space-y-6">
                  <div className="flex items-center justify-between gap-2 text-[11.5px] tabular-nums">
                    <span
                      className="font-medium"
                      style={{
                        color: isActive ? "#FFFFFF" : "rgba(255,255,255,0.48)",
                      }}
                    >
                      {phase.step || String(idx + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="px-2.5 py-0.5 rounded-full border"
                      style={{
                        backgroundColor: isActive ? "rgba(10,11,15,0.24)" : "rgba(255,255,255,0.05)",
                        borderColor: isActive ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.1)",
                        color: isActive ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.62)",
                      }}
                    >
                      {phase.duration}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <h3
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "clamp(1.3rem, 1.8vw, 1.55rem)",
                        fontWeight: 500,
                        letterSpacing: "-0.03em",
                        lineHeight: 1.16,
                        color: "#FFFFFF",
                      }}
                    >
                      {phase.title}
                    </h3>
                    <p
                      className="text-[13.5px] leading-[1.6]"
                      style={{
                        color: isActive ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.64)",
                      }}
                    >
                      {phase.objective}
                    </p>
                  </div>
                </div>

                <ul
                  className="relative z-10 pt-5 mt-8 border-t w-full space-y-2.5 text-[12.5px] leading-[1.45]"
                  style={{
                    borderColor: isActive ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.09)",
                    color: isActive ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.78)",
                  }}
                >
                  {phase.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                        className="shrink-0 mt-0.5 opacity-80"
                      >
                        <path
                          d="M3.5 8.5L6.5 11.5L12.5 4.5"
                          stroke="currentColor"
                          strokeWidth="1.65"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>
      </div>
    </BrandMediaSection>
  );
}
