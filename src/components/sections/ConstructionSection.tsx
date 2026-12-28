"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { SymbolPrimitives } from "@/components/brand/BrandMark";
import { getContrastRatio } from "@/lib/gradient";
import { parseAndNormalizeSvg, resetSvgDrawState } from "@/lib/svg-motion";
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

  const brandMain = brand.colors[0]?.hex ?? "#2B7DE9";
  const needsDarkLift = getContrastRatio(brandMain, "#12141A") < 3.2;

  useEffect(() => {
    if (!needsDarkLift) {
      setIsDarkTheme(false);
      return;
    }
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
  }, [needsDarkLift]);

  const markColor = isDarkTheme && needsDarkLift ? "#F4F5F7" : brandMain;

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
      if (gridLayer) gsap.set(gridLayer, { opacity: 0.55 });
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
        scale: 1.04,
        y: 6,
        filter: "blur(6px)",
        transformOrigin: "340px 180px",
      });
    }
    if (sweep) {
      gsap.set(sweep, { opacity: 0, xPercent: -48 });
    }
    gsap.set(dots, { scale: 1, opacity: 1 });

    const tl = gsap.timeline();

    if (gridLayer) {
      tl.to(gridLayer, { opacity: 0.55, duration: 0.6, ease: "power2.out" }, 0);
    }

    if (markWrap) {
      tl.to(
        markWrap,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.1,
          ease: "expo.out",
          onComplete: () => {
            gsap.set(markWrap, { clearProps: "filter" });
          },
        },
        0.1
      );
    }

    if (sweep) {
      tl.to(sweep, { opacity: 1, duration: 0.3, ease: "sine.out" }, 0.3)
        .to(sweep, { xPercent: 48, duration: 1.1, ease: "power2.inOut" }, 0.3)
        .to(sweep, { opacity: 0, duration: 0.3, ease: "sine.in" }, 1.1);
    }

    if (clearspaceLayer) {
      tl.to(
        clearspaceLayer,
        { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" },
        0.5
      );
    }
    if (circleEl) {
      tl.to(
        circleEl,
        { opacity: 0.75, scale: 1, rotation: 0, duration: 0.95, ease: "expo.out" },
        0.6
      );
    }
    if (calloutLines.length > 0) {
      tl.to(
        calloutLines,
        { scaleX: 1, opacity: 1, duration: 0.55, stagger: 0.14, ease: "power3.out" },
        0.9
      );
    }
    if (calloutTexts.length > 0) {
      tl.to(
        calloutTexts,
        { x: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: "power2.out" },
        1.05
      );
    }

    tl.timeScale(0.5);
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
                className="px-3 h-7 text-[11.5px] font-medium rounded-full bm-state-transition cursor-pointer"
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
            className="px-3 h-7 text-[11.5px] font-medium rounded-full bm-state-transition cursor-pointer"
            style={{
              backgroundColor: "var(--surface-recessed)",
              color: "var(--ink-2)",
            }}
          >
            Repetir animação
          </button>
        </div>

        {/* Wide Feathered Sheen (full-span, zero sharp edge seam) */}
        <div
          ref={lightSweepRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-12 -inset-x-[35%] z-20"
          style={{
            opacity: 0,
            background: `linear-gradient(108deg, transparent 36%, color-mix(in srgb, ${markColor} 9%, transparent) 50%, transparent 64%)`,
          }}
        />

        {/* Technical Diagram Stage */}
        <div className="relative my-auto flex items-center justify-center py-8 sm:py-12">
          <svg
            ref={svgRef}
            viewBox="0 0 680 360"
            className="w-full max-w-[840px] h-auto"
            role="img"
            aria-label={`Diagrama técnico de construção de ${brand.name}`}
          >
            {showGrid && (
              <g className="construction-grid" opacity="0.55">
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
                <line x1="120" y1="180" x2="560" y2="180" stroke="var(--muted)" strokeWidth="0.7" strokeDasharray="3 3" />
                <line x1="340" y1="4" x2="340" y2="356" stroke="var(--muted)" strokeWidth="0.7" strokeDasharray="3 3" />
              </g>
            )}

            {showClearspace && (
              <g className="construction-clearspace">
                <rect
                  x="176"
                  y="24"
                  width="328"
                  height="312"
                  rx="12"
                  fill={markColor}
                  fillOpacity="0.06"
                  stroke={markColor}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text x="188" y="42" fill={markColor} fontSize="10.5" fontFamily="var(--font-body)">
                  Respiro 0,25x
                </text>
              </g>
            )}

            {showGeometry && (
              <g className="construction-geometry">
                <circle
                  className="construction-circle"
                  cx="340"
                  cy="180"
                  r="118"
                  fill="none"
                  stroke={markColor}
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                  opacity="0.75"
                />
                <line className="construction-callout-line" x1="456" y1="128" x2="524" y2="128" stroke="var(--muted)" strokeWidth="0.8" />
                <text className="construction-callout-text" x="532" y="126" fill="var(--ink)" fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Grade 64 × 64 u
                </text>
                <text className="construction-callout-text" x="532" y="140" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-body)">
                  Proporção 1:1 fixa
                </text>

                <line className="construction-callout-line" x1="438" y1="240" x2="524" y2="240" stroke="var(--muted)" strokeWidth="0.8" />
                <text className="construction-callout-text" x="532" y="238" fill="var(--ink)" fontSize="10.5" fontWeight="500" fontFamily="var(--font-body)">
                  Traço 3,5 u
                </text>
                <text className="construction-callout-text" x="532" y="252" fill="var(--muted)" fontSize="9.5" fontFamily="var(--font-body)">
                  Peso óptico constante
                </text>
              </g>
            )}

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
      </div>
    </BrandMediaSection>
  );
}
