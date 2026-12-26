"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { SymbolPrimitives } from "@/components/brand/BrandMark";
import { getContrastRatio } from "@/lib/gradient";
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
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const syncTheme = () => {
      setIsDarkTheme(document.documentElement.getAttribute("data-theme") === "dark");
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  const brandMain = brand.colors[0]?.hex ?? "#2B7DE9";

  // Keep the diagram mark high-contrast in dark mode when brand primary is very dark
  const markColor = useMemo(() => {
    if (!isDarkTheme) return brandMain;
    return getContrastRatio(brandMain, "#12141A") >= 3.2 ? brandMain : "#F4F5F7";
  }, [isDarkTheme, brandMain]);

  const guideColor = useMemo(() => {
    if (!isDarkTheme) return brandMain;
    return getContrastRatio(brandMain, "#12141A") >= 2.8 ? brandMain : "#93C5FD";
  }, [isDarkTheme, brandMain]);

  const customParsedSvg = useMemo(() => {
    if (!brand.customLogo?.svgMarkup) return null;
    return parseAndNormalizeSvg(brand.customLogo.svgMarkup, markColor);
  }, [brand.customLogo?.svgMarkup, markColor]);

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
      if (gridLayer) gsap.set(gridLayer, { opacity: 0.6 });
      if (clearspaceLayer) gsap.set(clearspaceLayer, { opacity: 1, scale: 1 });
      if (geometryLayer) gsap.set(geometryLayer, { opacity: 1 });
      if (circleEl) gsap.set(circleEl, { opacity: 0.75, scale: 1, rotation: 0 });
      gsap.set(calloutLines, { scaleX: 1, opacity: 1 });
      gsap.set(calloutTexts, { x: 0, opacity: 1 });
      if (markWrap) {
        gsap.set(markWrap, { opacity: 1, scale: 1, y: 0, clearProps: "filter" });
      }
      if (sweep) gsap.set(sweep, { opacity: 0, xPercent: 100 });
      gsap.set(dots, { scale: 1, opacity: 1 });
      return;
    }

    // Crisp architectural start state (restraint on blur, zero lingering artifacts)
    if (gridLayer) gsap.set(gridLayer, { opacity: 0 });
    if (clearspaceLayer) {
      gsap.set(clearspaceLayer, {
        opacity: 0,
        scale: 0.975,
        transformOrigin: "340px 180px",
      });
    }
    if (geometryLayer) gsap.set(geometryLayer, { opacity: 1 });
    if (circleEl) {
      gsap.set(circleEl, {
        opacity: 0,
        scale: 0.94,
        rotation: -12,
        transformOrigin: "340px 180px",
      });
    }
    gsap.set(calloutLines, { scaleX: 0, opacity: 0, transformOrigin: "left center" });
    gsap.set(calloutTexts, { x: -8, opacity: 0 });
    if (markWrap) {
      gsap.set(markWrap, {
        opacity: 0,
        scale: 1.05,
        y: 6,
        filter: "blur(8px)",
        transformOrigin: "340px 180px",
      });
    }
    if (sweep) {
      gsap.set(sweep, { opacity: 0, xPercent: -48 });
    }
    gsap.set(dots, { scale: 1, opacity: 1 });

    const tl = gsap.timeline();

    // 1. Subtle blueprint grid settles in
    if (gridLayer) {
      tl.to(gridLayer, { opacity: 0.6, duration: 0.65, ease: "power2.out" }, 0);
    }

    // 2. Optical rack-focus reveal of the brand mark (~1.15s crisp settle)
    if (markWrap) {
      tl.to(
        markWrap,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.15,
          ease: "expo.out",
          onComplete: () => {
            gsap.set(markWrap, { clearProps: "filter" });
          },
        },
        0.12
      );
    }

    // 3. Soft wide-feathered optical sheen (never clips edges, clears cleanly to 0)
    if (sweep) {
      tl.to(sweep, { opacity: 1, duration: 0.35, ease: "sine.out" }, 0.35)
        .to(sweep, { xPercent: 48, duration: 1.15, ease: "power2.inOut" }, 0.35)
        .to(sweep, { opacity: 0, duration: 0.35, ease: "sine.in" }, 1.15);
    }

    // 4. Clearspace, geometry ring, and callouts lock in with architectural precision
    if (clearspaceLayer) {
      tl.to(
        clearspaceLayer,
        { opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" },
        0.52
      );
    }
    if (circleEl) {
      tl.to(
        circleEl,
        { opacity: 0.78, scale: 1, rotation: 0, duration: 1.05, ease: "expo.out" },
        0.62
      );
    }
    if (calloutLines.length > 0) {
      tl.to(
        calloutLines,
        { scaleX: 1, opacity: 1, duration: 0.62, stagger: 0.14, ease: "power3.out" },
        0.92
      );
    }
    if (calloutTexts.length > 0) {
      tl.to(
        calloutTexts,
        { x: 0, opacity: 1, duration: 0.52, stagger: 0.08, ease: "power2.out" },
        1.08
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
        start: "top 65%",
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
      <div
        ref={boxRef}
        className="rounded-2xl border p-6 sm:p-8 min-h-[420px] sm:min-h-[520px] lg:min-h-[64vh] flex flex-col justify-between relative overflow-hidden"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--rule)",
          boxShadow: "var(--shadow-subtle)",
        }}
      >
        {/* Top Interactive Layer Segmented Control + Replay */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 relative z-10">
          <div
            className="inline-flex items-center gap-0.5 p-1 rounded-full border"
            style={{
              backgroundColor: "var(--surface-recessed)",
              borderColor: "var(--rule)",
            }}
          >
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
                className="px-3 h-7 text-[11.5px] font-medium rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-[background-color,color,transform,box-shadow] duration-200 ease-[var(--ease)] active:scale-[0.97]"
                style={{
                  backgroundColor: pill.active ? "var(--ink)" : "transparent",
                  color: pill.active ? "var(--surface)" : "var(--muted)",
                  boxShadow: pill.active ? "var(--shadow-subtle)" : "none",
                }}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full transition-opacity duration-200"
                  style={{
                    backgroundColor: pill.active ? guideColor : "var(--muted)",
                    opacity: pill.active ? 1 : 0.4,
                  }}
                />
                {pill.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={playDraw}
            className="px-3.5 h-8 text-[11.5px] font-medium rounded-full border inline-flex items-center gap-1.5 cursor-pointer transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease)] hover:bg-[var(--surface-recessed)] active:scale-[0.97]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule-strong)",
              color: "var(--ink-2)",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M2.5 8A5.5 5.5 0 1 1 4.2 12M2.5 4.5V8H6"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Repetir animação</span>
          </button>
        </div>

        {/* Wide Feathered Optical Sheen (full-span, zero sharp edge seam) */}
        <div
          ref={lightSweepRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-12 -inset-x-[35%] z-20"
          style={{
            opacity: 0,
            background: isDarkTheme
              ? "linear-gradient(108deg, transparent 36%, rgba(255,255,255,0.09) 50%, transparent 64%)"
              : `linear-gradient(108deg, transparent 36%, color-mix(in srgb, ${brandMain} 10%, transparent) 50%, transparent 64%)`,
          }}
        />

        {/* Technical Diagram Stage */}
        <div className="relative my-auto flex items-center justify-center py-6 sm:py-10">
          <svg
            ref={svgRef}
            viewBox="0 0 680 360"
            className="w-full max-w-[860px] h-auto"
            role="img"
            aria-label={`Diagrama técnico de construção de ${brand.name}`}
          >
            {/* Grid layer */}
            {showGrid && (
              <g className="construction-grid" opacity="0.6">
                {Array.from({ length: 26 }).map((_, i) => (
                  <line
                    key={`v-${i}`}
                    x1={140 + i * 16}
                    y1={12}
                    x2={140 + i * 16}
                    y2={348}
                    stroke="var(--rule-strong)"
                    strokeWidth="0.6"
                  />
                ))}
                {Array.from({ length: 22 }).map((_, i) => (
                  <line
                    key={`h-${i}`}
                    x1={140}
                    y1={12 + i * 16}
                    x2={540}
                    y2={12 + i * 16}
                    stroke="var(--rule-strong)"
                    strokeWidth="0.6"
                  />
                ))}
                {/* Center axes */}
                <line x1="118" y1="180" x2="562" y2="180" stroke="var(--muted)" strokeOpacity="0.65" strokeWidth="0.7" strokeDasharray="3 3" />
                <line x1="340" y1="4" x2="340" y2="356" stroke="var(--muted)" strokeOpacity="0.65" strokeWidth="0.7" strokeDasharray="3 3" />
              </g>
            )}

            {/* Clearspace layer (generous 0.25x breathing margin around logo) */}
            {showClearspace && (
              <g className="construction-clearspace">
                <rect
                  x="176"
                  y="24"
                  width="328"
                  height="312"
                  rx="12"
                  fill={guideColor}
                  fillOpacity={isDarkTheme ? "0.08" : "0.05"}
                  stroke={guideColor}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                {/* Crisp architectural registration corners */}
                <path d="M176 38V24H190" fill="none" stroke={guideColor} strokeWidth="1.4" strokeLinecap="round" />
                <path d="M504 38V24H490" fill="none" stroke={guideColor} strokeWidth="1.4" strokeLinecap="round" />
                <path d="M176 322V336H190" fill="none" stroke={guideColor} strokeWidth="1.4" strokeLinecap="round" />
                <path d="M504 322V336H490" fill="none" stroke={guideColor} strokeWidth="1.4" strokeLinecap="round" />

                <text x="190" y="42" fill={guideColor} fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Respiro 0,25x
                </text>
              </g>
            )}

            {/* Geometry callouts layer */}
            {showGeometry && (
              <g className="construction-geometry">
                <circle
                  className="construction-circle"
                  cx="340"
                  cy="180"
                  r="118"
                  fill="none"
                  stroke={guideColor}
                  strokeWidth="0.95"
                  strokeDasharray="3 3"
                  opacity="0.78"
                />
                {/* Cardinal ticks on geometry circle */}
                <line x1="340" y1="58" x2="340" y2="66" stroke={guideColor} strokeWidth="1" opacity="0.75" />
                <line x1="340" y1="294" x2="340" y2="302" stroke={guideColor} strokeWidth="1" opacity="0.75" />
                <line x1="218" y1="180" x2="226" y2="180" stroke={guideColor} strokeWidth="1" opacity="0.75" />
                <line x1="454" y1="180" x2="462" y2="180" stroke={guideColor} strokeWidth="1" opacity="0.75" />

                {/* Top callout */}
                <circle cx="456" cy="128" r="2.2" fill={guideColor} className="construction-callout-text" />
                <line className="construction-callout-line" x1="458" y1="128" x2="524" y2="128" stroke="var(--muted)" strokeWidth="0.85" />
                <text className="construction-callout-text" x="532" y="125" fill="var(--ink)" fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Grade 64 × 64 u
                </text>
                <text className="construction-callout-text" x="532" y="139" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-body)">
                  Proporção 1:1 fixa
                </text>

                {/* Bottom callout */}
                <circle cx="438" cy="240" r="2.2" fill={guideColor} className="construction-callout-text" />
                <line className="construction-callout-line" x1="440" y1="240" x2="524" y2="240" stroke="var(--muted)" strokeWidth="0.85" />
                <text className="construction-callout-text" x="532" y="237" fill="var(--ink)" fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Traço 3,5 u
                </text>
                <text className="construction-callout-text" x="532" y="251" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-body)">
                  Peso óptico constante
                </text>
              </g>
            )}

            {/* Brand Symbol centered (custom SVG / raster logo / template fallback) */}
            <g className="construction-mark">
              {customParsedSvg ? (
                <svg
                  x="228"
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
                  x="228"
                  y="68"
                  width="224"
                  height="224"
                  preserveAspectRatio="xMidYMid meet"
                />
              ) : (
                <g transform="translate(232, 72) scale(3.375)">
                  <SymbolPrimitives symbolKey={brand.symbolKey} fg={markColor} accent={markColor} />
                </g>
              )}
            </g>
          </svg>
        </div>

        {/* Architectural Spec Telemetry Footer */}
        <div
          className="pt-4 mt-2 border-t flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[11px] tabular-nums relative z-10"
          style={{ borderColor: "var(--rule)", color: "var(--muted)" }}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span>
              Malha <strong className="font-medium" style={{ color: "var(--ink)" }}>64 × 64 u</strong>
            </span>
            <span>
              Proporção <strong className="font-medium" style={{ color: "var(--ink)" }}>1:1</strong>
            </span>
            <span>
              Respiro <strong className="font-medium" style={{ color: "var(--ink)" }}>0,25x</strong>
            </span>
            <span>
              Traço <strong className="font-medium" style={{ color: "var(--ink)" }}>3,5 u</strong>
            </span>
          </div>
          <span>Eixo óptico centralizado</span>
        </div>
      </div>
    </BrandMediaSection>
  );
}
