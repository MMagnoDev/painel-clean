"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BrandIdentity, MotionStyle } from "@/lib/brandmedia-data";
import { isFullCustomLogo } from "@/domain/brand";
import { shouldUseLightForeground } from "@/lib/gradient";
import { getBrandFont } from "@/lib/brand-fonts";
import { CustomLogoSvg } from "@/components/brand/CustomLogoSvg";
import { animateSvgDraw, resetSvgDrawState } from "@/lib/svg-motion";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

const MOTION_SPECS: { id: MotionStyle; label: string; duration: string; desc: string }[] = [
  {
    id: "reveal",
    label: "Luz & Foco",
    duration: "~5,2s",
    desc: "Nasce do desfoque óptico com zoom lento e feixe de luz diagonal.",
  },
  {
    id: "type",
    label: "Cortina Editorial",
    duration: "~4,8s",
    desc: "Revelação limpa por máscara suave de baixo para cima com desaceleração lenta.",
  },
  {
    id: "orbit",
    label: "Montagem Magnética",
    duration: "~5,4s",
    desc: "Elementos flutuam de camadas distintas e se encaixam com precisão no centro.",
  },
  {
    id: "draw",
    label: "Traço Arquitetural",
    duration: "~5,8s",
    desc: "Contorno vetorial caligráfico seguido de preenchimento suave.",
  },
];

export function MotionStageSection({ brand }: { brand: BrandIdentity }) {
  const brandFont = getBrandFont(brand.fontFamily);
  const fullCustom = isFullCustomLogo(brand);
  const defaultStyle: MotionStyle = fullCustom ? "reveal" : brand.motion;
  const [activeStyle, setActiveStyle] = useState<MotionStyle>(defaultStyle);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringExpandRef = useRef<HTMLDivElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const curtainLineRef = useRef<HTMLDivElement>(null);
  const symbolWrapRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const primaryHex = brand.colors[0]?.hex ?? "#2B7DE9";
  const useDarkFg = !shouldUseLightForeground(primaryHex);
  const stageFg = useDarkFg ? "#0B0D12" : "#FFFFFF";
  const stageMuted = useDarkFg ? "rgba(11,13,18,0.72)" : "rgba(255,255,255,0.82)";
  const stageBorder = useDarkFg ? "rgba(11,13,18,0.2)" : "rgba(255,255,255,0.2)";
  const stageRing = useDarkFg ? "rgba(11,13,18,0.38)" : "rgba(255,255,255,0.45)";

  useEffect(() => {
    setActiveStyle(fullCustom ? "reveal" : brand.motion);
  }, [brand.id, brand.motion, fullCustom]);

  const playMotion = useCallback(
    (styleToPlay: MotionStyle) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const symbolWrap = symbolWrapRef.current;
      const ringExpand = ringExpandRef.current;
      const lightSweep = lightSweepRef.current;
      const curtainLine = curtainLineRef.current;
      const tagline = taglineRef.current;
      const letters = lettersRef.current.filter((el): el is HTMLSpanElement => Boolean(el));

      if (!symbolWrap || !ringExpand || !tagline) return;

      tlRef.current?.kill();

      const dots = Array.from(symbolWrap.querySelectorAll<SVGElement>(".brand-dot"));
      const svgParts = Array.from(symbolWrap.querySelectorAll<SVGElement>(".draw-part"));

      // Reset baseline cleanly across all styles
      resetSvgDrawState(symbolWrap);
      gsap.killTweensOf([symbolWrap, ringExpand, tagline, ...letters, ...svgParts]);
      if (lightSweep) gsap.killTweensOf(lightSweep);
      if (curtainLine) gsap.killTweensOf(curtainLine);

      gsap.set(symbolWrap, {
        opacity: 1,
        scale: 1,
        rotation: 0,
        x: 0,
        y: 0,
        filter: "blur(0px)",
        clipPath: "inset(0% 0% 0% 0%)",
      });
      gsap.set(svgParts, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        filter: "blur(0px)",
        transformOrigin: "center center",
      });
      gsap.set(ringExpand, { scale: 0.4, opacity: 0 });
      if (lightSweep) gsap.set(lightSweep, { opacity: 0, xPercent: -135 });
      if (curtainLine) gsap.set(curtainLine, { scaleX: 0, opacity: 0 });
      gsap.set(dots, { scale: 1, opacity: 1, transformOrigin: "center center" });
      gsap.set(letters, { opacity: 1, y: 0, letterSpacing: "-0.02em", filter: "blur(0px)" });
      gsap.set(tagline, { opacity: 1, y: 0 });

      if (reduced) return;

      const tl = gsap.timeline();

      // Subtle atmospheric halo pulse
      tl.fromTo(
        ringExpand,
        { scale: 0.35, opacity: 0.42 },
        { scale: 2.25, opacity: 0, duration: 3.8, ease: "sine.out" },
        0
      );

      if (styleToPlay === "reveal") {
        // 1. Luz & Foco Cinematográfico (Apple / Luxo)
        gsap.set(symbolWrap, {
          opacity: 0,
          scale: 1.16,
          y: 10,
          filter: "blur(24px)",
          transformOrigin: "center center",
        });
        gsap.set(letters, { opacity: 0, y: 12, filter: "blur(8px)" });
        gsap.set(tagline, { opacity: 0, y: 12 });

        tl.to(
          symbolWrap,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 3.2,
            ease: "expo.out",
          },
          0.15
        );

        if (lightSweep) {
          tl.to(lightSweep, { opacity: 0.72, duration: 0.6, ease: "sine.out" }, 0.8)
            .to(lightSweep, { xPercent: 150, duration: 2.6, ease: "sine.inOut" }, 0.8)
            .to(lightSweep, { opacity: 0, duration: 0.7, ease: "sine.in" }, 2.8);
        }

        tl.to(
          letters,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.35,
            stagger: 0.11,
            ease: "expo.out",
          },
          1.45
        ).to(tagline, { opacity: 1, y: 0, duration: 1.4, ease: "sine.out" }, 2.75);
      } else if (styleToPlay === "type") {
        // 2. Cortina Editorial (A24 / Alta Costura)
        gsap.set(symbolWrap, {
          opacity: 1,
          y: 38,
          scale: 1.05,
          clipPath: "inset(100% 0% 0% 0%)",
          transformOrigin: "center bottom",
        });
        gsap.set(letters, { opacity: 0, y: 26 });
        gsap.set(tagline, { opacity: 0, y: 14 });

        if (curtainLine) {
          tl.to(curtainLine, { opacity: 0.55, scaleX: 1, duration: 1.3, ease: "expo.out" }, 0.1)
            .to(curtainLine, { opacity: 0, duration: 1.1, ease: "sine.inOut" }, 2.3);
        }

        tl.to(
          symbolWrap,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            scale: 1,
            duration: 2.85,
            ease: "expo.out",
          },
          0.25
        )
          .to(
            letters,
            {
              opacity: 1,
              y: 0,
              duration: 1.45,
              stagger: 0.09,
              ease: "expo.out",
            },
            1.15
          )
          .to(tagline, { opacity: 1, y: 0, duration: 1.4, ease: "sine.out" }, 2.65);
      } else if (styleToPlay === "orbit") {
        // 3. Montagem Magnética em Camadas
        gsap.set(letters, { opacity: 0, y: 16, filter: "blur(6px)" });
        gsap.set(tagline, { opacity: 0, y: 12 });

        if (svgParts.length > 1) {
          gsap.set(symbolWrap, { scale: 1.07, transformOrigin: "center center" });
          svgParts.forEach((part, idx) => {
            const angle = (idx / svgParts.length) * Math.PI * 2;
            const radius = 16 + (idx % 3) * 10;
            gsap.set(part, {
              x: Math.cos(angle) * radius,
              y: Math.sin(angle) * radius + 12,
              scale: 0.84,
              opacity: 0,
              filter: "blur(10px)",
              transformOrigin: "center center",
            });
          });

          tl.to(symbolWrap, { scale: 1, duration: 3.8, ease: "sine.out" }, 0.15).to(
            svgParts,
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              filter: "blur(0px)",
              duration: 2.9,
              stagger: { amount: 1.15, from: "center" },
              ease: "expo.out",
            },
            0.2
          );
        } else {
          gsap.set(symbolWrap, {
            y: 30,
            scale: 0.88,
            rotation: -3,
            opacity: 0,
            filter: "blur(14px)",
          });
          tl.to(
            symbolWrap,
            {
              y: 0,
              scale: 1,
              rotation: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 3.1,
              ease: "expo.out",
            },
            0.15
          );
        }

        tl.to(
          letters,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.35,
            stagger: 0.11,
            ease: "expo.out",
          },
          1.9
        ).to(tagline, { opacity: 1, y: 0, duration: 1.4, ease: "sine.out" }, 3.25);
      } else {
        // 4. Traço Arquitetural (clássico caligráfico)
        gsap.set(symbolWrap, { scale: 0.96, transformOrigin: "center center" });
        gsap.set(dots, { scale: 0, opacity: 0 });
        gsap.set(letters, { opacity: 0, y: 14 });
        gsap.set(tagline, { opacity: 0, y: 12 });

        tl.to(symbolWrap, { scale: 1, duration: 4.4, ease: "sine.out" }, 0.25);

        animateSvgDraw(tl, symbolWrap, {
          startTime: 0.25,
          strokeColor: stageFg,
          duration: 3.2,
          stagger: 0.24,
          maxSpread: 2.0,
          fillDuration: 1.6,
        });

        if (lightSweep) {
          tl.to(lightSweep, { opacity: 0.5, duration: 0.5, ease: "sine.out" }, 3.2)
            .to(lightSweep, { xPercent: 150, duration: 2.2, ease: "sine.inOut" }, 3.2)
            .to(lightSweep, { opacity: 0, duration: 0.6, ease: "sine.in" }, 4.9);
        }

        tl.to(dots, { scale: 1, opacity: 1, duration: 1.0, ease: "power2.out" }, 3.2)
          .to(letters, { opacity: 1, y: 0, duration: 1.3, stagger: 0.13, ease: "power2.out" }, 3.0)
          .to(tagline, { opacity: 1, y: 0, duration: 1.4, ease: "sine.out" }, 4.2);
      }

      tlRef.current = tl;
    },
    [stageFg]
  );

  useEffect(() => {
    playMotion(activeStyle);
    return () => {
      tlRef.current?.kill();
    };
  }, [activeStyle, brand.id, brand.customLogo?.svgMarkup, brand.customLogo?.imageUrl, playMotion]);

  const wordChars = brand.name.split("");
  lettersRef.current = [];

  return (
    <BrandMediaSection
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
          className="lg:col-span-8 p-8 sm:p-14 flex flex-col justify-between min-h-[420px] sm:min-h-[500px] lg:min-h-[62vh] relative overflow-hidden border"
          style={{
            background: "var(--grad)",
            borderColor: stageBorder,
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="flex items-center justify-between text-xs relative z-10" style={{ color: stageMuted }}>
            <span className="bm-label">
              {MOTION_SPECS.find((m) => m.id === activeStyle)?.label ?? activeStyle}
            </span>
            <span className="tabular-nums">
              {MOTION_SPECS.find((m) => m.id === activeStyle)?.duration}
            </span>
          </div>

          {/* Diagonal Cinema Light Sweep */}
          <div
            ref={lightSweepRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 z-20"
            style={{
              opacity: 0,
              background: useDarkFg
                ? "linear-gradient(108deg, transparent 15%, rgba(255,255,255,0.65) 48%, rgba(255,255,255,0.18) 60%, transparent 82%)"
                : "linear-gradient(108deg, transparent 15%, rgba(255,255,255,0.34) 48%, rgba(255,255,255,0.08) 60%, transparent 82%)",
              mixBlendMode: "screen",
            }}
          />

          <div className="my-auto py-10 flex flex-col items-center justify-center relative z-10">
            {/* Subtle horizontal editorial curtain hairline */}
            <div
              ref={curtainLineRef}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-12 w-56 h-px"
              style={{
                backgroundColor: stageFg,
                opacity: 0,
                transformOrigin: "center center",
              }}
            />
            {/* Anel fino expansivo */}
            <div
              ref={ringExpandRef}
              aria-hidden="true"
              className={`rounded-full border pointer-events-none absolute ${
                fullCustom ? "w-56 h-56" : "w-44 h-44"
              }`}
              style={{ borderColor: stageRing }}
            />

            {fullCustom ? (
              <div
                ref={symbolWrapRef}
                className="max-w-[460px] sm:max-w-[560px] flex items-center justify-center"
              >
                <CustomLogoSvg
                  brand={brand}
                  asset={brand.customLogo}
                  size={240}
                  monochromeColor={stageFg}
                  className="max-w-full"
                />
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8">
                <div
                  ref={symbolWrapRef}
                  className="w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center shrink-0"
                >
                  <CustomLogoSvg
                    brand={brand}
                    size={152}
                    monochromeColor={stageFg}
                    className="max-w-full max-h-full"
                  />
                </div>
                <div
                  className="flex flex-wrap justify-center"
                  style={{
                    fontFamily: brandFont.cssFamily,
                    fontWeight: brandFont.displayWeight,
                    fontSize: "clamp(2.75rem, 5vw, 4.5rem)",
                    lineHeight: 1.02,
                    color: stageFg,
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
                      {ch === " " ? "\u00A0" : ch}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p
              ref={taglineRef}
              className="mt-6 text-sm text-center max-w-md"
              style={{ color: stageMuted }}
            >
              {brand.tagline}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => playMotion(activeStyle)}
              className="px-5 h-10 text-xs font-medium uppercase tracking-[0.2em] border bm-state-transition cursor-pointer hover:-translate-y-0.5 hover:bg-white/15"
              style={{
                borderRadius: "var(--radius-pill)",
                borderColor: useDarkFg ? "rgba(11,13,18,0.35)" : "rgba(255,255,255,0.45)",
                backgroundColor: useDarkFg ? "rgba(255,255,255,0.35)" : "rgba(10,11,15,0.25)",
                color: stageFg,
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
                className="p-4 text-left border bm-state-transition cursor-pointer flex-1 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.06]"
                style={{
                  borderRadius: "var(--radius-card)",
                  borderColor: active ? "#FFFFFF" : "rgba(255,255,255,0.16)",
                  backgroundColor: active ? "rgba(255,255,255,0.1)" : "transparent",
                  boxShadow: active
                    ? "0 14px 32px -14px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.22)"
                    : "none",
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
    </BrandMediaSection>
  );
}
