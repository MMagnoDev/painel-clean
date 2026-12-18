"use client";

import React, { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionShell } from "../SectionShell";

gsap.registerPlugin(ScrollTrigger);

export function LogoConstruction() {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<SVGPathElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const axisRef = useRef<SVGLineElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const guidesRef = useRef<SVGGElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const playAnimation = useCallback(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = frameRef.current;
    const circle = circleRef.current;
    const axis = axisRef.current;
    const dot = dotRef.current;
    const guides = guidesRef.current;

    if (!frame || !circle || !axis || !dot || !guides) return;

    tlRef.current?.kill();

    const frameLen = frame.getTotalLength();
    const circleLen = circle.getTotalLength();
    const axisLen = axis.getTotalLength();

    if (prefersReduced) {
      gsap.set(frame, { strokeDasharray: frameLen, strokeDashoffset: 0 });
      gsap.set(circle, { strokeDasharray: circleLen, strokeDashoffset: 0 });
      gsap.set(axis, { strokeDasharray: axisLen, strokeDashoffset: 0 });
      gsap.set(dot, { scale: 1, opacity: 1 });
      gsap.set(guides, { opacity: 1 });
      return;
    }

    gsap.set(frame, { strokeDasharray: frameLen, strokeDashoffset: frameLen });
    gsap.set(circle, { strokeDasharray: circleLen, strokeDashoffset: circleLen });
    gsap.set(axis, { strokeDasharray: axisLen, strokeDashoffset: axisLen });
    gsap.set(dot, { scale: 0, opacity: 0, transformOrigin: "center center" });
    gsap.set(guides, { opacity: 0 });

    const tl = gsap.timeline();
    tl.to(guides, { opacity: 1, duration: 0.35, ease: "power2.out" })
      .to(frame, { strokeDashoffset: 0, duration: 0.7, ease: "power3.out" }, "-=0.1")
      .to(circle, { strokeDashoffset: 0, duration: 0.6, ease: "power3.out" }, "-=0.25")
      .to(axis, { strokeDashoffset: 0, duration: 0.4, ease: "power3.out" }, "-=0.2")
      .to(dot, { scale: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, "-=0.1");

    tlRef.current = tl;
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 75%",
        once: true,
        onEnter: () => playAnimation(),
      });
    }, containerRef);

    return () => {
      ctx.revert();
      tlRef.current?.kill();
    };
  }, [playAnimation]);

  return (
    <SectionShell
      id="construcao"
      number="02"
      title="Construção do logo"
      description="O símbolo nasce da interseção entre três primitivas: um quadrado com chanfro de 45°, um círculo inscrito de raio 0,27x e um eixo diagonal que orienta a leitura."
      band="paper-2"
    >
      <div ref={containerRef} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div
          className="lg:col-span-7 border p-6 sm:p-10 proof-grid crop-frame flex items-center justify-center"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <svg
            viewBox="0 0 320 260"
            className="w-full max-w-md h-auto"
            role="img"
            aria-label="Diagrama geométrico de construção do símbolo Kanto"
          >
            {/* Grade técnica e cotas */}
            <g ref={guidesRef}>
              <line x1="60" y1="30" x2="260" y2="30" stroke="var(--color-rule)" strokeWidth="1" />
              <line x1="60" y1="230" x2="260" y2="230" stroke="var(--color-rule)" strokeWidth="1" />
              <line x1="60" y1="30" x2="60" y2="230" stroke="var(--color-rule)" strokeWidth="1" />
              <line x1="260" y1="30" x2="260" y2="230" stroke="var(--color-rule)" strokeWidth="1" />

              {/* Cota superior 1x */}
              <line x1="80" y1="42" x2="240" y2="42" stroke="var(--color-accent)" strokeWidth="1" />
              <line x1="80" y1="37" x2="80" y2="47" stroke="var(--color-accent)" strokeWidth="1" />
              <line x1="240" y1="37" x2="240" y2="47" stroke="var(--color-accent)" strokeWidth="1" />
              <text
                x="160"
                y="36"
                textAnchor="middle"
                fill="var(--color-muted)"
                fontSize="11"
                fontFamily="var(--font-body)"
              >
                1.00x (48u)
              </text>

              {/* Cota lateral direita */}
              <line x1="252" y1="54" x2="252" y2="214" stroke="var(--color-accent)" strokeWidth="1" />
              <line x1="247" y1="54" x2="257" y2="54" stroke="var(--color-accent)" strokeWidth="1" />
              <line x1="247" y1="214" x2="257" y2="214" stroke="var(--color-accent)" strokeWidth="1" />
              <text
                x="266"
                y="138"
                fill="var(--color-muted)"
                fontSize="11"
                fontFamily="var(--font-body)"
              >
                1.00x
              </text>

              {/* Eixos centrais pontilhados */}
              <line
                x1="160"
                y1="54"
                x2="160"
                y2="214"
                stroke="var(--color-rule)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <line
                x1="80"
                y1="134"
                x2="240"
                y2="134"
                stroke="var(--color-rule)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <text
                x="222"
                y="94"
                fill="var(--color-accent)"
                fontSize="11"
                fontFamily="var(--font-body)"
              >
                45°
              </text>
            </g>

            {/* Símbolo animado em traço */}
            <path
              ref={frameRef}
              d="M80 54H193L240 101V214H80V54Z"
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="10"
              strokeLinejoin="miter"
            />
            <circle
              ref={circleRef}
              cx="160"
              cy="134"
              r="43"
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="10"
            />
            <line
              ref={axisRef}
              x1="120"
              y1="174"
              x2="200"
              y2="94"
              stroke="var(--color-accent)"
              strokeWidth="10"
            />
            <circle ref={dotRef} cx="160" cy="134" r="9" fill="var(--color-ink)" />
          </svg>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="border-t pt-4" style={{ borderColor: "var(--color-rule)" }}>
            <div className="text-sm font-medium mb-1" style={{ color: "var(--color-ink)" }}>
              01. Moldura com chanfro
            </div>
            <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
              O corte superior direito a 45° cria direção de leitura e identifica a orientação correta do símbolo.
            </p>
          </div>

          <div className="border-t pt-4" style={{ borderColor: "var(--color-rule)" }}>
            <div className="text-sm font-medium mb-1" style={{ color: "var(--color-ink)" }}>
              02. Círculo inscrito (r = 0,27x)
            </div>
            <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
              Equilibra o peso ortogonal da moldura e garante estabilidade óptica em tamanhos reduzidos.
            </p>
          </div>

          <div className="border-t pt-4" style={{ borderColor: "var(--color-rule)" }}>
            <div className="text-sm font-medium mb-1" style={{ color: "var(--color-ink)" }}>
              03. Eixo cádmio e ponto nodal
            </div>
            <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>
              A diagonal atravessa o centro geométrico e aponta para o chanfro, ancorada pelo ponto central.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={playAnimation}
              className="inline-flex items-center gap-2 px-5 h-11 text-sm font-medium border btn-press cursor-pointer"
              style={{
                borderColor: "var(--color-ink)",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "var(--color-paper-hi)",
                color: "var(--color-ink)",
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
              <span>Repetir animação</span>
            </button>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
