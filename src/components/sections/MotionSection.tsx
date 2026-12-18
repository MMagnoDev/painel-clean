"use client";

import React, { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { SectionShell } from "../SectionShell";

export function MotionSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const symbolGroupRef = useRef<SVGGElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const frameRef = useRef<SVGPathElement>(null);
  const axisRef = useRef<SVGLineElement>(null);
  const wordmarkRef = useRef<SVGTextElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const playSequence = useCallback(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const symbolGroup = symbolGroupRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const frame = frameRef.current;
    const axis = axisRef.current;
    const wordmark = wordmarkRef.current;

    if (!symbolGroup || !dot || !ring || !frame || !axis || !wordmark) return;

    tlRef.current?.kill();

    if (prefersReduced) {
      gsap.set(symbolGroup, { rotation: 0, scale: 1, opacity: 1 });
      gsap.set([dot, ring, frame, axis], { opacity: 1, scale: 1 });
      gsap.set(wordmark, { opacity: 1, x: 0 });
      return;
    }

    gsap.set(symbolGroup, {
      transformOrigin: "32px 32px",
      rotation: -180,
      scale: 0.2,
      opacity: 0,
    });
    gsap.set(dot, { scale: 0, opacity: 1, transformOrigin: "32px 32px" });
    gsap.set([ring, frame, axis], { opacity: 0, scale: 0.6, transformOrigin: "32px 32px" });
    gsap.set(wordmark, { opacity: 0, x: -16 });

    // Sequência ~2.0s: ponto nasce -> gira abrindo a forma -> wordmark entra
    const tl = gsap.timeline();
    tl.to(symbolGroup, { opacity: 1, scale: 1, duration: 0.25, ease: "power2.out" })
      .to(dot, { scale: 1, duration: 0.3, ease: "power3.out" }, 0)
      .to(
        symbolGroup,
        { rotation: 0, duration: 1.05, ease: "cubic-bezier(0.22, 1, 0.36, 1)" },
        0.2
      )
      .to(
        [ring, frame],
        { opacity: 1, scale: 1, duration: 0.65, stagger: 0.12, ease: "power3.out" },
        0.35
      )
      .to(axis, { opacity: 1, scale: 1, duration: 0.4, ease: "power3.out" }, 0.85)
      .to(wordmark, { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }, 1.25);

    tlRef.current = tl;
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          playSequence();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      tlRef.current?.kill();
    };
  }, [playSequence]);

  return (
    <SectionShell
      id="motion"
      number="03"
      title="Motion"
      description="O movimento da Kanto é contido e mecânico: começa em um ponto de registro, gira até assentar na grade e revela o wordmark sem quiques artificiais."
      band="paper"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div
          ref={stageRef}
          className="lg:col-span-7 border p-8 sm:p-12 flex flex-col justify-between min-h-[260px] crop-frame"
          style={{
            backgroundColor: "var(--color-ink)",
            borderColor: "var(--color-ink)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="flex items-center justify-between text-xs" style={{ color: "var(--color-muted)" }}>
            <span className="tabular-nums">Sequência: 2.00 s</span>
            <span>ease-brand (0.22, 1, 0.36, 1)</span>
          </div>

          <div className="my-auto py-8 flex items-center justify-center">
            <svg
              viewBox="0 0 210 64"
              className="w-64 sm:w-80 h-auto"
              role="img"
              aria-label="Animação de assinatura da marca Kanto"
            >
              <g ref={symbolGroupRef}>
                <path
                  ref={frameRef}
                  d="M8 8H42L56 22V56H8V8Z"
                  stroke="#F4F7F9"
                  strokeWidth="3.5"
                  fill="none"
                />
                <circle
                  ref={ringRef}
                  cx="32"
                  cy="32"
                  r="13"
                  stroke="#F4F7F9"
                  strokeWidth="3.5"
                  fill="none"
                />
                <line
                  ref={axisRef}
                  x1="20"
                  y1="44"
                  x2="44"
                  y2="20"
                  stroke="#FF6B2B"
                  strokeWidth="3.5"
                />
                <circle ref={dotRef} cx="32" cy="32" r="3" fill="#F4F7F9" />
              </g>
              <text
                ref={wordmarkRef}
                x="76"
                y="44"
                fill="#F4F7F9"
                fontFamily="'Hedvig Letters Serif', Georgia, serif"
                fontSize="36"
                fontWeight="400"
                letterSpacing="-0.8"
              >
                kanto.
              </text>
            </svg>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={playSequence}
              className="inline-flex items-center gap-2 px-4 h-10 text-sm font-medium border btn-press cursor-pointer"
              style={{
                borderColor: "var(--color-muted)",
                borderRadius: "var(--radius-sm)",
                color: "var(--color-paper)",
                backgroundColor: "transparent",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M2.5 7A4.5 4.5 0 1 1 4.2 10.5M2.5 7V3.5M2.5 7H6"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="square"
                />
              </svg>
              <span>Replay (2s)</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div
            className="border p-5"
            style={{
              backgroundColor: "var(--color-paper-hi)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-card)",
            }}
          >
            <div className="text-sm font-medium mb-3" style={{ color: "var(--color-ink)" }}>
              Durações e curvas oficiais
            </div>
            <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
              <dt style={{ color: "var(--color-muted)" }}>Microinteração</dt>
              <dd className="tabular-nums text-right" style={{ color: "var(--color-ink)" }}>
                150 ms
              </dd>
              <dt style={{ color: "var(--color-muted)" }}>Entrada de seção</dt>
              <dd className="tabular-nums text-right" style={{ color: "var(--color-ink)" }}>
                400 ms
              </dd>
              <dt style={{ color: "var(--color-muted)" }}>Revelação do logo</dt>
              <dd className="tabular-nums text-right" style={{ color: "var(--color-ink)" }}>
                800 ms
              </dd>
              <dt style={{ color: "var(--color-muted)" }}>Curva principal</dt>
              <dd className="tabular-nums text-right text-xs" style={{ color: "var(--color-ink)" }}>
                (0.22, 1, 0.36, 1)
              </dd>
            </dl>
          </div>

          <div
            className="border p-5"
            style={{
              backgroundColor: "var(--color-paper-hi)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-card)",
            }}
          >
            <div className="text-sm font-medium mb-2" style={{ color: "var(--color-danger)" }}>
              O que nunca fazer
            </div>
            <ul className="space-y-1.5 text-sm" style={{ color: "var(--color-ink-2)" }}>
              <li>• Nunca usar curvas elásticas ou bounce exagerado.</li>
              <li>• Nunca animar ações disparadas por atalho de teclado.</li>
              <li>• Nunca usar <code className="text-xs">transition: all</code> ou animar largura/altura.</li>
              <li>• Sempre desativar movimento em <code className="text-xs">prefers-reduced-motion</code>.</li>
            </ul>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
