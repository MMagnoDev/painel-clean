"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ClenimoBrand, MotionStyle } from "@/lib/clenimo-data";
import { SymbolPrimitives } from "../BrandMark";
import { ClenimoSection } from "../ClenimoSection";

const MOTION_SPECS: { id: MotionStyle; label: string; duration: string; desc: string }[] = [
  { id: "draw", label: "Draw", duration: "~2,4s", desc: "Traço se desenha, ponto nasce, nome letra a letra." },
  { id: "orbit", label: "Orbit", duration: "~2,4s", desc: "Símbolo gira -110° até assentar, ponto entra no centro." },
  { id: "reveal", label: "Reveal", duration: "~2,0s", desc: "Surge de baixo saindo do desfoque, sem girar." },
  { id: "type", label: "Type", duration: "~2,2s", desc: "Símbolo discreto; wordmark entra letra a letra." },
];

export function MotionStageSection({ brand }: { brand: ClenimoBrand }) {
  const [activeStyle, setActiveStyle] = useState<MotionStyle>(brand.motion);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringExpandRef = useRef<HTMLDivElement>(null);
  const symbolWrapRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    setActiveStyle(brand.motion);
  }, [brand.id, brand.motion]);

  const playMotion = useCallback(
    (styleToPlay: MotionStyle) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const symbolWrap = symbolWrapRef.current;
      const ringExpand = ringExpandRef.current;
      const tagline = taglineRef.current;
      const letters = lettersRef.current.filter((el): el is HTMLSpanElement => Boolean(el));

      if (!symbolWrap || !ringExpand || !tagline) return;

      tlRef.current?.kill();

      const drawParts = Array.from(symbolWrap.querySelectorAll<SVGGeometryElement>(".draw-part"));
      const dots = Array.from(symbolWrap.querySelectorAll<SVGElement>(".brand-dot"));

      // Reset baseline
      gsap.set(symbolWrap, { opacity: 1, scale: 1, rotation: 0, y: 0, filter: "blur(0px)" });
      gsap.set(ringExpand, { scale: 0.4, opacity: 0 });
      gsap.set(dots, { scale: 1, opacity: 1, transformOrigin: "center center" });
      drawParts.forEach((p) => {
        const len = p.getTotalLength?.() ?? 140;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: 0 });
      });
      gsap.set(letters, { opacity: 1, y: 0, letterSpacing: "-0.02em" });
      gsap.set(tagline, { opacity: 1, y: 0 });

      if (reduced) return;

      const tl = gsap.timeline();

      // Anel fino expande atrás do símbolo e some em todos os estilos
      tl.fromTo(
        ringExpand,
        { scale: 0.35, opacity: 0.7 },
        { scale: 1.9, opacity: 0, duration: 1.2, ease: "cubic-bezier(0.22, 1, 0.36, 1)" },
        0
      );

      if (styleToPlay === "draw") {
        drawParts.forEach((p) => {
          const len = p.getTotalLength?.() ?? 140;
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.set(dots, { scale: 0, opacity: 0 });
        gsap.set(letters, { opacity: 0, y: 8 });
        gsap.set(tagline, { opacity: 0, y: 8 });

        tl.to(drawParts, {
          strokeDashoffset: 0,
          duration: 1.05,
          stagger: 0.14,
          ease: "power3.out",
        }, 0.1)
          .to(dots, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, 0.9)
          .to(letters, { opacity: 1, y: 0, duration: 0.45, stagger: 0.075, ease: "power3.out" }, 1.1)
          .to(tagline, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.85);
      } else if (styleToPlay === "orbit") {
        gsap.set(symbolWrap, { rotation: -110, scale: 0.75, opacity: 0 });
        gsap.set(dots, { scale: 0, opacity: 0 });
        gsap.set(letters, { opacity: 0, y: 8 });
        gsap.set(tagline, { opacity: 0, y: 8 });

        tl.to(symbolWrap, {
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 1.25,
          ease: "cubic-bezier(0.22, 1, 0.36, 1)",
        }, 0.05)
          .to(dots, { scale: 1, opacity: 1, duration: 0.35, ease: "power3.out" }, 0.85)
          .to(letters, { opacity: 1, y: 0, duration: 0.45, stagger: 0.075, ease: "power3.out" }, 1.1)
          .to(tagline, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.85);
      } else if (styleToPlay === "reveal") {
        gsap.set(symbolWrap, { y: 18, opacity: 0, filter: "blur(10px)" });
        gsap.set(letters, { opacity: 0, y: 10 });
        gsap.set(tagline, { opacity: 0, y: 8 });

        tl.to(symbolWrap, {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.95,
          ease: "cubic-bezier(0.22, 1, 0.36, 1)",
        }, 0.05)
          .to(letters, { opacity: 1, y: 0, duration: 0.45, stagger: 0.075, ease: "power3.out" }, 0.75)
          .to(tagline, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.45);
      } else {
        // type
        gsap.set(symbolWrap, { scale: 0.9, opacity: 0 });
        gsap.set(letters, { opacity: 0, y: 6, letterSpacing: "0.14em" });
        gsap.set(tagline, { opacity: 0, y: 8 });

        tl.to(symbolWrap, { opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" }, 0.05)
          .to(
            letters,
            {
              opacity: 1,
              y: 0,
              letterSpacing: "-0.02em",
              duration: 0.5,
              stagger: 0.075,
              ease: "power3.out",
            },
            0.45
          )
          .to(tagline, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.55);
      }

      tlRef.current = tl;
    },
    []
  );

  useEffect(() => {
    playMotion(activeStyle);
    return () => {
      tlRef.current?.kill();
    };
  }, [activeStyle, brand.id, playMotion]);

  const wordChars = `${brand.name.toLowerCase()}.`.split("");
  lettersRef.current = [];

  return (
    <ClenimoSection
      id="motion"
      number="02"
      label="Motion"
      title="Movimento em um único tempo."
      subtitle="Velocidade contida transmite precisão. O sistema adapta quatro coreografias para o caráter de cada marca."
      dark
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div
          ref={stageRef}
          className="lg:col-span-8 p-8 sm:p-14 flex flex-col justify-between min-h-[320px] relative overflow-hidden border"
          style={{
            background: "var(--grad)",
            borderColor: "rgba(255,255,255,0.2)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="flex items-center justify-between text-xs" style={{ color: "rgba(255,255,255,0.8)" }}>
            <span className="clenimo-label">Estilo: {activeStyle}</span>
            <span className="tabular-nums">
              {MOTION_SPECS.find((m) => m.id === activeStyle)?.duration}
            </span>
          </div>

          <div className="my-auto py-10 flex flex-col items-center justify-center relative">
            {/* Anel fino expansivo */}
            <div
              ref={ringExpandRef}
              aria-hidden="true"
              className="absolute w-28 h-28 rounded-full border pointer-events-none"
              style={{ borderColor: "rgba(255,255,255,0.45)" }}
            />

            <div className="flex items-center gap-4">
              <div ref={symbolWrapRef}>
                <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <SymbolPrimitives symbolKey={brand.symbolKey} fg="#FFFFFF" accent="#FFFFFF" />
                </svg>
              </div>
              <div
                className="flex"
                style={{
                  fontFamily: "var(--font-display)",
                  fontWeight: 800,
                  fontSize: "clamp(2rem, 4vw, 3rem)",
                  color: "#FFFFFF",
                }}
              >
                {wordChars.map((ch, idx) => (
                  <span
                    key={`${brand.id}-${idx}`}
                    ref={(el) => {
                      lettersRef.current[idx] = el;
                    }}
                    className="inline-block"
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>

            <p
              ref={taglineRef}
              className="mt-5 text-sm text-center max-w-md"
              style={{ color: "rgba(255,255,255,0.85)" }}
            >
              {brand.tagline}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => playMotion(activeStyle)}
              className="px-5 h-10 text-xs font-medium uppercase tracking-[0.2em] border btn-press cursor-pointer"
              style={{
                borderRadius: "var(--radius-pill)",
                borderColor: "rgba(255,255,255,0.45)",
                backgroundColor: "rgba(10,11,15,0.25)",
                color: "#FFFFFF",
              }}
            >
              Repetir
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-3">
          {MOTION_SPECS.map((spec) => {
            const active = activeStyle === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => setActiveStyle(spec.id)}
                className="p-4 text-left border btn-press cursor-pointer flex-1"
                style={{
                  borderRadius: "var(--radius-card)",
                  borderColor: active ? "#FFFFFF" : "rgba(255,255,255,0.16)",
                  backgroundColor: active ? "rgba(255,255,255,0.1)" : "transparent",
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-white">{spec.label}</span>
                  <span className="text-xs tabular-nums" style={{ color: "rgba(255,255,255,0.65)" }}>
                    {spec.duration}
                  </span>
                </div>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.7)" }}>
                  {spec.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </ClenimoSection>
  );
}
