"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ClenimoBrand } from "@/lib/clenimo-data";
import { SymbolPrimitives } from "../BrandMark";
import { ClenimoSection } from "../ClenimoSection";

gsap.registerPlugin(ScrollTrigger);

export function ConstructionSection({ brand }: { brand: ClenimoBrand }) {
  const [showGeometry, setShowGeometry] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showClearspace, setShowClearspace] = useState(true);

  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const playDraw = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parts = Array.from(svg.querySelectorAll<SVGGeometryElement>(".draw-part"));
    const dots = Array.from(svg.querySelectorAll<SVGElement>(".brand-dot"));

    tlRef.current?.kill();

    if (reduced) {
      parts.forEach((p) => gsap.set(p, { strokeDashoffset: 0 }));
      gsap.set(dots, { scale: 1, opacity: 1 });
      return;
    }

    parts.forEach((p) => {
      const len = p.getTotalLength?.() ?? 160;
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    gsap.set(dots, { scale: 0, opacity: 0, transformOrigin: "center center" });

    const tl = gsap.timeline();
    tl.to(parts, {
      strokeDashoffset: 0,
      duration: 1.45,
      stagger: 0.24,
      ease: "power2.inOut",
    }).to(dots, { scale: 1, opacity: 1, duration: 0.55, ease: "power2.out" }, "-=0.25");

    tlRef.current = tl;
  }, []);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 78%",
        once: true,
        onEnter: () => playDraw(),
      });
    }, boxRef);

    return () => {
      ctx.revert();
      tlRef.current?.kill();
    };
  }, [brand.id, playDraw]);

  const brandMain = brand.colors[0]?.hex ?? "#2B7DE9";

  return (
    <ClenimoSection
      id="construcao"
      title="Construção"
      subtitle={`${brand.concept} Alterne as camadas abaixo para inspecionar a malha e o respiro.`}
    >
      {/* Pure white rounded-2xl card matching steps/49/media_0.png */}
      <div
        ref={boxRef}
        className="rounded-2xl p-6 sm:p-8 relative overflow-hidden"
        style={{
          backgroundColor: "var(--surface)",
          boxShadow: "var(--shadow-subtle)",
        }}
      >
        {/* Top-left interactive layer pills: Geometria / Grade / Respiro */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 relative z-10">
          <div className="flex items-center gap-1.5">
            {[
              { label: "Geometria", active: showGeometry, toggle: () => setShowGeometry((v) => !v) },
              { label: "Grade", active: showGrid, toggle: () => setShowGrid((v) => !v) },
              { label: "Respiro", active: showClearspace, toggle: () => setShowClearspace((v) => !v) },
            ].map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={pill.toggle}
                aria-pressed={pill.active}
                className="px-3 h-7 text-[11.5px] font-medium rounded-full btn-press cursor-pointer transition-colors duration-150"
                style={{
                  backgroundColor: pill.active ? "var(--ink)" : "var(--surface-recessed)",
                  color: pill.active ? "var(--surface)" : "var(--muted)",
                }}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={playDraw}
            className="px-3 h-7 text-[11.5px] font-medium rounded-full btn-press cursor-pointer"
            style={{
              backgroundColor: "var(--surface-recessed)",
              color: "var(--ink-2)",
            }}
          >
            Repetir desenho
          </button>
        </div>

        {/* Technical Diagram Stage */}
        <div className="relative flex items-center justify-center py-10 sm:py-14">
          <svg
            ref={svgRef}
            viewBox="0 0 560 300"
            className="w-full max-w-[560px] h-auto"
            role="img"
            aria-label={`Diagrama técnico de construção de ${brand.name}`}
          >
            {/* Grid layer */}
            {showGrid && (
              <g opacity="0.55">
                {Array.from({ length: 21 }).map((_, i) => (
                  <line
                    key={`v-${i}`}
                    x1={130 + i * 15}
                    y1={15}
                    x2={130 + i * 15}
                    y2={285}
                    stroke="var(--rule-strong)"
                    strokeWidth="0.6"
                  />
                ))}
                {Array.from({ length: 19 }).map((_, i) => (
                  <line
                    key={`h-${i}`}
                    x1={130}
                    y1={15 + i * 15}
                    x2={430}
                    y2={15 + i * 15}
                    stroke="var(--rule-strong)"
                    strokeWidth="0.6"
                  />
                ))}
                {/* Center axes */}
                <line x1="115" y1="150" x2="445" y2="150" stroke="var(--muted)" strokeWidth="0.7" strokeDasharray="3 3" />
                <line x1="280" y1="5" x2="280" y2="295" stroke="var(--muted)" strokeWidth="0.7" strokeDasharray="3 3" />
              </g>
            )}

            {/* Clearspace layer */}
            {showClearspace && (
              <g>
                <rect
                  x="160"
                  y="30"
                  width="240"
                  height="240"
                  rx="8"
                  fill={brandMain}
                  fillOpacity="0.06"
                  stroke={brandMain}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text x="168" y="46" fill={brandMain} fontSize="10" fontFamily="var(--font-body)">
                  Respiro 0,25x
                </text>
              </g>
            )}

            {/* Geometry callouts layer */}
            {showGeometry && (
              <g>
                <circle
                  cx="280"
                  cy="150"
                  r="90"
                  fill="none"
                  stroke={brandMain}
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                  opacity="0.75"
                />
                <line x1="370" y1="108" x2="442" y2="108" stroke="var(--muted)" strokeWidth="0.8" />
                <text x="448" y="106" fill="var(--ink)" fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Grade 64 × 64 u
                </text>
                <text x="448" y="120" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-body)">
                  Proporção 1:1 fixa
                </text>

                <line x1="342" y1="212" x2="442" y2="212" stroke="var(--muted)" strokeWidth="0.8" />
                <text x="448" y="210" fill="var(--ink)" fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Traço 3,5 u
                </text>
                <text x="448" y="224" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-body)">
                  Peso óptico constante
                </text>
              </g>
            )}

            {/* Brand Symbol centered (scaled 3x from 64x64 -> 192x192 at x=184, y=54) */}
            <g transform="translate(184, 54) scale(3)">
              <SymbolPrimitives symbolKey={brand.symbolKey} fg={brandMain} accent={brandMain} />
            </g>
          </svg>
        </div>
      </div>
    </ClenimoSection>
  );
}
