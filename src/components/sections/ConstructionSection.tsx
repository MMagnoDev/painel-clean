"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { SymbolPrimitives } from "@/components/brand/BrandMark";
import {
  parseAndNormalizeSvg,
  resetSvgDrawState,
} from "@/lib/svg-motion";
import { sanitizeSafeImageUrl } from "@/lib/security";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

gsap.registerPlugin(ScrollTrigger);

export function ConstructionSection({ brand }: { brand: BrandIdentity }) {
  const [showGeometry, setShowGeometry] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showClearspace, setShowClearspace] = useState(true);

  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const brandMain = brand.colors[0]?.hex ?? "#2B7DE9";

  const customParsedSvg = useMemo(() => {
    if (!brand.customLogo?.svgMarkup) return null;
    return parseAndNormalizeSvg(brand.customLogo.svgMarkup, brandMain);
  }, [brand.customLogo?.svgMarkup, brandMain]);

  const safeCustomLogoUrl = useMemo(
    () => sanitizeSafeImageUrl(brand.customLogo?.imageUrl),
    [brand.customLogo?.imageUrl]
  );

  const playDraw = useCallback(() => {
    const svg = svgRef.current;
    const sweep = lightSweepRef.current;
    if (!svg) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = Array.from(svg.querySelectorAll<SVGElement>(".brand-dot"));
    const gridLayer = svg.querySelector<SVGElement>(".construction-grid");
    const clearspaceLayer = svg.querySelector<SVGElement>(".construction-clearspace");
    const geometryLayer = svg.querySelector<SVGElement>(".construction-geometry");
    const circleEl = svg.querySelector<SVGElement>(".construction-circle");
    const calloutLines = Array.from(
      svg.querySelectorAll<SVGElement>(".construction-callout-line")
    );
    const calloutTexts = Array.from(
      svg.querySelectorAll<SVGElement>(".construction-callout-text")
    );
    const markWrap = svg.querySelector<SVGElement>(".construction-mark");

    tlRef.current?.kill();
    resetSvgDrawState(svg);

    if (reduced) {
      if (gridLayer) gsap.set(gridLayer, { opacity: 0.55 });
      if (clearspaceLayer) gsap.set(clearspaceLayer, { opacity: 1, scale: 1 });
      if (geometryLayer) gsap.set(geometryLayer, { opacity: 1 });
      if (circleEl) gsap.set(circleEl, { opacity: 0.75, scale: 1, rotation: 0 });
      gsap.set(calloutLines, { scaleX: 1, opacity: 1 });
      gsap.set(calloutTexts, { x: 0, opacity: 1 });
      if (markWrap) {
        gsap.set(markWrap, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)" });
      }
      if (sweep) gsap.set(sweep, { opacity: 0, xPercent: 140 });
      gsap.set(dots, { scale: 1, opacity: 1 });
      return;
    }

    // Initial cinema state: deep optical blur + soft scale + hidden technical layers
    if (gridLayer) gsap.set(gridLayer, { opacity: 0 });
    if (clearspaceLayer) {
      gsap.set(clearspaceLayer, {
        opacity: 0,
        scale: 0.97,
        transformOrigin: "320px 180px",
      });
    }
    if (geometryLayer) gsap.set(geometryLayer, { opacity: 1 });
    if (circleEl) {
      gsap.set(circleEl, {
        opacity: 0,
        scale: 0.94,
        rotation: -18,
        transformOrigin: "320px 180px",
      });
    }
    gsap.set(calloutLines, { scaleX: 0, opacity: 0, transformOrigin: "left center" });
    gsap.set(calloutTexts, { x: -10, opacity: 0 });
    if (markWrap) {
      gsap.set(markWrap, {
        opacity: 0,
        scale: 1.14,
        y: 12,
        filter: "blur(22px)",
        transformOrigin: "320px 180px",
      });
    }
    if (sweep) {
      gsap.set(sweep, { opacity: 0, xPercent: -130 });
    }
    gsap.set(dots, { scale: 1, opacity: 1 });

    const tl = gsap.timeline();

    // 1. Subtle architectural canvas breathes in
    if (gridLayer) {
      tl.to(gridLayer, { opacity: 0.55, duration: 1.6, ease: "sine.out" }, 0);
    }

    // 2. Optical rack-focus reveal of the brand mark (luxury film style)
    if (markWrap) {
      tl.to(
        markWrap,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 3.2,
          ease: "expo.out",
        },
        0.25
      );
    }

    // 3. Diagonal cinematic light sweep gliding smoothly across the logo
    if (sweep) {
      tl.to(sweep, { opacity: 0.85, duration: 0.65, ease: "sine.out" }, 0.95)
        .to(sweep, { xPercent: 145, duration: 2.6, ease: "sine.inOut" }, 0.95)
        .to(sweep, { opacity: 0, duration: 0.7, ease: "sine.in" }, 2.95);
    }

    // 4. Clearspace, geometry ring, and callouts settle delicately around the focused mark
    if (clearspaceLayer) {
      tl.to(
        clearspaceLayer,
        { opacity: 1, scale: 1, duration: 1.8, ease: "power2.out" },
        1.2
      );
    }
    if (circleEl) {
      tl.to(
        circleEl,
        { opacity: 0.75, scale: 1, rotation: 0, duration: 2.3, ease: "expo.out" },
        1.35
      );
    }
    if (calloutLines.length > 0) {
      tl.to(
        calloutLines,
        { scaleX: 1, opacity: 1, duration: 1.25, stagger: 0.28, ease: "power2.out" },
        2.0
      );
    }
    if (calloutTexts.length > 0) {
      tl.to(
        calloutTexts,
        { x: 0, opacity: 1, duration: 1.15, stagger: 0.16, ease: "power2.out" },
        2.35
      );
    }

    tlRef.current = tl;
  }, []);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        once: true,
        onEnter: () => playDraw(),
      });
    }, boxRef);

    return () => {
      ctx.revert();
      tlRef.current?.kill();
    };
  }, [brand.id, brand.customLogo?.svgMarkup, brand.customLogo?.imageUrl, playDraw]);

  return (
    <BrandMediaSection
      id="construcao"
      title="Construção"
      subtitle={`${brand.concept} Alterne as camadas abaixo para inspecionar a malha e o respiro.`}
    >
      {/* Pure white rounded-2xl card matching steps/49/media_0.png */}
      <div
        ref={boxRef}
        className="rounded-2xl p-6 sm:p-8 min-h-[420px] sm:min-h-[520px] lg:min-h-[64vh] flex flex-col justify-between relative overflow-hidden"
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
                className="px-3 h-7 text-[11.5px] font-medium rounded-full bm-state-transition cursor-pointer hover:-translate-y-px"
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
            className="px-3 h-7 text-[11.5px] font-medium rounded-full bm-state-transition cursor-pointer hover:-translate-y-px"
            style={{
              backgroundColor: "var(--surface-recessed)",
              color: "var(--ink-2)",
            }}
          >
            Repetir animação
          </button>
        </div>

        {/* Diagonal Cinema Light Sweep */}
        <div
          ref={lightSweepRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-20"
          style={{
            opacity: 0,
            background:
              "linear-gradient(108deg, transparent 15%, rgba(255,255,255,0.68) 48%, rgba(255,255,255,0.18) 60%, transparent 82%)",
            mixBlendMode: "screen",
          }}
        />

        {/* Technical Diagram Stage */}
        <div className="relative my-auto flex items-center justify-center py-8 sm:py-12">
          <svg
            ref={svgRef}
            viewBox="0 0 640 360"
            className="w-full max-w-[820px] h-auto"
            role="img"
            aria-label={`Diagrama técnico de construção de ${brand.name}`}
          >
            {/* Grid layer */}
            {showGrid && (
              <g className="construction-grid" opacity="0.55">
                {Array.from({ length: 26 }).map((_, i) => (
                  <line
                    key={`v-${i}`}
                    x1={120 + i * 16}
                    y1={12}
                    x2={120 + i * 16}
                    y2={348}
                    stroke="var(--rule-strong)"
                    strokeWidth="0.6"
                  />
                ))}
                {Array.from({ length: 22 }).map((_, i) => (
                  <line
                    key={`h-${i}`}
                    x1={120}
                    y1={12 + i * 16}
                    x2={520}
                    y2={12 + i * 16}
                    stroke="var(--rule-strong)"
                    strokeWidth="0.6"
                  />
                ))}
                {/* Center axes */}
                <line x1="100" y1="180" x2="540" y2="180" stroke="var(--muted)" strokeWidth="0.7" strokeDasharray="3 3" />
                <line x1="320" y1="2" x2="320" y2="358" stroke="var(--muted)" strokeWidth="0.7" strokeDasharray="3 3" />
              </g>
            )}

            {/* Clearspace layer (generous 0.25x breathing margin around logo) */}
            {showClearspace && (
              <g className="construction-clearspace">
                <rect
                  x="156"
                  y="24"
                  width="328"
                  height="312"
                  rx="12"
                  fill={brandMain}
                  fillOpacity="0.06"
                  stroke={brandMain}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text x="168" y="42" fill={brandMain} fontSize="10.5" fontFamily="var(--font-body)">
                  Respiro 0,25x
                </text>
              </g>
            )}

            {/* Geometry callouts layer */}
            {showGeometry && (
              <g className="construction-geometry">
                <circle
                  className="construction-circle"
                  cx="320"
                  cy="180"
                  r="118"
                  fill="none"
                  stroke={brandMain}
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                  opacity="0.75"
                />
                <line className="construction-callout-line" x1="436" y1="128" x2="508" y2="128" stroke="var(--muted)" strokeWidth="0.8" />
                <text className="construction-callout-text" x="516" y="126" fill="var(--ink)" fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Grade 64 × 64 u
                </text>
                <text className="construction-callout-text" x="516" y="140" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-body)">
                  Proporção 1:1 fixa
                </text>

                <line className="construction-callout-line" x1="418" y1="240" x2="508" y2="240" stroke="var(--muted)" strokeWidth="0.8" />
                <text className="construction-callout-text" x="516" y="238" fill="var(--ink)" fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Traço 3,5 u
                </text>
                <text className="construction-callout-text" x="516" y="252" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-body)">
                  Peso óptico constante
                </text>
              </g>
            )}

            {/* Brand Symbol centered (custom SVG / raster logo / template fallback) */}
            <g className="construction-mark">
              {customParsedSvg ? (
                <svg
                  x="208"
                  y="68"
                  width="224"
                  height="224"
                  viewBox={customParsedSvg.viewBox}
                  fill="none"
                  dangerouslySetInnerHTML={{ __html: customParsedSvg.innerHtml }}
                />
              ) : safeCustomLogoUrl ? (
                <image
                  href={safeCustomLogoUrl}
                  x="208"
                  y="68"
                  width="224"
                  height="224"
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : (
                <g transform="translate(212, 72) scale(3.375)">
                  <SymbolPrimitives symbolKey={brand.symbolKey} fg={brandMain} accent={brandMain} />
                </g>
              )}
            </g>
          </svg>
        </div>
      </div>
    </BrandMediaSection>
  );
}
