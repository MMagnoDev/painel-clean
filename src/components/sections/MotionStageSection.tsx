"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BrandIdentity, MotionStyle } from "@/lib/brandmedia-data";
import { isFullCustomLogo } from "@/domain/brand";
import { shouldUseLightForeground } from "@/lib/gradient";
import { getBrandFont } from "@/lib/brand-fonts";
import { CustomLogoSvg } from "@/components/brand/CustomLogoSvg";
import { animateSvgDraw, resetSvgDrawState, sortSvgPartsSpatially } from "@/lib/svg-motion";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

const MOTION_SPECS: { id: MotionStyle; label: string; duration: string; desc: string }[] = [
  {
    id: "reveal",
    label: "Luz & Foco",
    duration: "2,5s",
    desc: "Nasce do foco óptico contido com varredura suave de luz.",
  },
  {
    id: "type",
    label: "Cortina Editorial",
    duration: "2,3s",
    desc: "Revelação limpa por máscara ascendente com desaceleração firme.",
  },
  {
    id: "orbit",
    label: "Montagem Magnética",
    duration: "2,6s",
    desc: "Elementos convergem ao centro óptico com encaixe preciso.",
  },
  {
    id: "draw",
    label: "Traço Arquitetural",
    duration: "3,0s",
    desc: "Contorno vetorial caligráfico seguido de preenchimento suave.",
  },
];

function getViewBoxHeight(svg: SVGSVGElement | null): number {
  const h = svg?.viewBox?.baseVal?.height;
  if (h && h > 0) return h;
  const nums = svg?.getAttribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
  return nums && nums.length === 4 && Number.isFinite(nums[3]) && nums[3] > 0 ? nums[3] : 64;
}

export function MotionStageSection({ brand }: { brand: BrandIdentity }) {
  const brandFont = getBrandFont(brand.fontFamily);
  const fullCustom = isFullCustomLogo(brand);
  const [activeStyle, setActiveStyle] = useState<MotionStyle>(fullCustom ? "reveal" : brand.motion);

  const stageRef = useRef<HTMLDivElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const symbolWrapRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const userInteractedRef = useRef(false);

  const primaryHex = brand.colors[0]?.hex ?? "#2B7DE9";
  const useDarkFg = !shouldUseLightForeground(primaryHex);
  const stageFg = useDarkFg ? "#0B0D12" : "#FFFFFF";
  const stageMuted = useDarkFg ? "rgba(11,13,18,0.72)" : "rgba(255,255,255,0.88)";
  const stageBorder = useDarkFg ? "rgba(11,13,18,0.16)" : "rgba(255,255,255,0.16)";

  useEffect(() => {
    userInteractedRef.current = false;
    setActiveStyle(fullCustom ? "reveal" : brand.motion);
  }, [brand.id, brand.motion, fullCustom]);

  const playMotion = useCallback(
    (styleToPlay: MotionStyle) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const symbolWrap = symbolWrapRef.current;
      const lightSweep = lightSweepRef.current;
      const tagline = taglineRef.current;
      const letters = lettersRef.current.filter((el): el is HTMLSpanElement => Boolean(el));
      if (!symbolWrap || !tagline) return;

      tlRef.current?.kill();
      tlRef.current = null;

      const dots = Array.from(symbolWrap.querySelectorAll<SVGElement>(".brand-dot"));
      const svgParts = Array.from(symbolWrap.querySelectorAll<SVGElement>(".draw-part"));

      resetSvgDrawState(symbolWrap);
      gsap.killTweensOf([symbolWrap, tagline, ...letters, ...svgParts, ...dots]);
      if (lightSweep) {
        gsap.killTweensOf(lightSweep);
        gsap.set(lightSweep, { opacity: 0, xPercent: -48, visibility: "hidden" });
      }

      gsap.set(symbolWrap, {
        opacity: 1, scale: 1, rotation: 0, x: 0, y: 0,
        clearProps: "filter,clipPath,willChange",
      });
      gsap.set(svgParts, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, clearProps: "filter,clipPath,willChange" });
      gsap.set(dots, { scale: 1, opacity: 1, transformOrigin: "center center" });
      gsap.set(letters, { opacity: 1, y: 0, clearProps: "filter" });
      gsap.set(tagline, { opacity: 1, y: 0, clearProps: "filter" });

      if (reduced) {
        const reducedTl = gsap.timeline();
        gsap.set([symbolWrap, ...letters, tagline], { opacity: 0 });
        reducedTl.to([symbolWrap, ...letters, tagline], { opacity: 1, duration: 0.22, ease: "power2.out" });
        tlRef.current = reducedTl;
        return;
      }

      const tl = gsap.timeline({ defaults: { overwrite: "auto" } });

      if (styleToPlay === "reveal") {
        gsap.set(symbolWrap, { opacity: 0, scale: 1.07, y: 10, filter: "blur(7px)", transformOrigin: "center center" });
        gsap.set(letters, { opacity: 0, y: 12 });
        gsap.set(tagline, { opacity: 0, y: 8 });

        tl.to(symbolWrap, { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", duration: 1.38, ease: "expo.out" }, 0.06)
          .set(symbolWrap, { filter: "none" }, 1.46);

        if (lightSweep) {
          tl.set(lightSweep, { visibility: "visible", xPercent: -48, opacity: 0 }, 0.36)
            .to(lightSweep, { opacity: 1, duration: 0.4, ease: "power2.out" }, 0.38)
            .to(lightSweep, { xPercent: 48, duration: 1.32, ease: "power2.inOut" }, 0.38)
            .to(lightSweep, { opacity: 0, duration: 0.4, ease: "power2.in" }, 1.32)
            .set(lightSweep, { visibility: "hidden" }, 1.74);
        }

        if (letters.length) {
          tl.to(letters, { opacity: 1, y: 0, duration: 0.76, stagger: { amount: 0.32, ease: "power2.out" }, ease: "expo.out" }, 0.56);
        }
        tl.to(tagline, { opacity: 1, y: 0, duration: 0.78, ease: "power3.out" }, 1.15);
      } else if (styleToPlay === "type") {
        gsap.set(symbolWrap, { opacity: 1, y: 22, scale: 1.02, clipPath: "inset(100% 0% 0% 0%)", transformOrigin: "center bottom" });
        gsap.set(letters, { opacity: 0, y: 18 });
        gsap.set(tagline, { opacity: 0, y: 10 });

        tl.to(symbolWrap, { clipPath: "inset(0% 0% 0% 0%)", y: 0, scale: 1, duration: 1.22, ease: "power4.out" }, 0.08)
          .set(symbolWrap, { clipPath: "none" }, 1.32);

        if (letters.length) {
          tl.to(letters, { opacity: 1, y: 0, duration: 0.72, stagger: { amount: 0.3, ease: "power2.out" }, ease: "power4.out" }, 0.44);
        }
        tl.to(tagline, { opacity: 1, y: 0, duration: 0.76, ease: "power3.out" }, 1.02);
      } else if (styleToPlay === "orbit") {
        gsap.set(letters, { opacity: 0, y: 14 });
        gsap.set(tagline, { opacity: 0, y: 10 });
        gsap.set(dots, { scale: 0.55, opacity: 0, transformOrigin: "center center" });

        if (svgParts.length > 1) {
          const ordered = sortSvgPartsSpatially(svgParts);
          const vbH = getViewBoxHeight(ordered[0]?.ownerSVGElement ?? null);
          const travel = vbH * 0.11;

          let sumX = 0, sumY = 0;
          const boxes = ordered.map((el) => {
            try {
              const b = (el as unknown as SVGGraphicsElement).getBBox();
              const cx = b.x + b.width * 0.5;
              const cy = b.y + b.height * 0.5;
              sumX += cx; sumY += cy;
              return { cx, cy };
            } catch {
              return { cx: 0, cy: 0 };
            }
          });
          const meanX = sumX / ordered.length;
          const meanY = sumY / ordered.length;

          gsap.set(symbolWrap, { scale: 1.035, transformOrigin: "center center" });
          ordered.forEach((part, idx) => {
            const { cx, cy } = boxes[idx];
            const dx = cx - meanX;
            const dy = cy - meanY;
            const dist = Math.hypot(dx, dy);
            const angle = (idx / ordered.length) * Math.PI * 2 - Math.PI * 0.5;
            const dirX = dist > vbH * 0.02 ? dx / dist : Math.cos(angle);
            const dirY = dist > vbH * 0.02 ? dy / dist : Math.sin(angle);
            const factor = 0.74 + (idx % 3) * 0.16;

            gsap.set(part, {
              x: dirX * travel * factor,
              y: dirY * travel * factor + vbH * 0.03,
              scale: 0.91,
              opacity: 0,
              svgOrigin: `${cx} ${cy}`,
            });
          });

          tl.to(symbolWrap, { scale: 1, duration: 1.7, ease: "power3.out" }, 0.06)
            .to(ordered, { x: 0, y: 0, scale: 1, opacity: 1, duration: 1.22, stagger: { amount: 0.58, from: "start", ease: "power2.out" }, ease: "expo.out" }, 0.08);
        } else {
          gsap.set(symbolWrap, { y: 20, scale: 0.92, rotation: -1.5, opacity: 0, transformOrigin: "center center" });
          tl.to(symbolWrap, { y: 0, scale: 1, rotation: 0, opacity: 1, duration: 1.35, ease: "expo.out" }, 0.08);
        }

        if (dots.length) {
          tl.to(dots, { scale: 1, opacity: 1, duration: 0.46, ease: "back.out(1.7)" }, 1.08);
        }
        if (letters.length) {
          tl.to(letters, { opacity: 1, y: 0, duration: 0.74, stagger: { amount: 0.32, ease: "power2.out" }, ease: "expo.out" }, 0.88);
        }
        tl.to(tagline, { opacity: 1, y: 0, duration: 0.78, ease: "power3.out" }, 1.42);
      } else {
        gsap.set(symbolWrap, { scale: 0.975, transformOrigin: "center center" });
        gsap.set(dots, { scale: 0.58, opacity: 0, transformOrigin: "center center" });
        gsap.set(letters, { opacity: 0, y: 12 });
        gsap.set(tagline, { opacity: 0, y: 8 });

        tl.to(symbolWrap, { scale: 1, duration: 2.3, ease: "power2.out" }, 0.08);
        const timing = animateSvgDraw(tl, symbolWrap, {
          startTime: 0.08,
          strokeColor: stageFg,
          duration: 1.34,
          stagger: 0.075,
          maxSpread: 0.76,
          fillDuration: 0.58,
          strokeWidth: 1.35,
          ease: "power3.inOut",
          sortSpatial: true,
        });

        const sweepAt = Math.min(1.6, timing.fillStartTime + 0.12);
        if (lightSweep) {
          tl.set(lightSweep, { visibility: "visible", xPercent: -48, opacity: 0 }, sweepAt)
            .to(lightSweep, { opacity: 0.75, duration: 0.35, ease: "power2.out" }, sweepAt + 0.02)
            .to(lightSweep, { xPercent: 48, duration: 1.12, ease: "power2.inOut" }, sweepAt + 0.02)
            .to(lightSweep, { opacity: 0, duration: 0.35, ease: "power2.in" }, sweepAt + 0.8)
            .set(lightSweep, { visibility: "hidden" }, sweepAt + 1.18);
        }

        if (dots.length) {
          tl.to(dots, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.7)" }, Math.min(1.5, timing.fillStartTime));
        }
        if (letters.length) {
          tl.to(letters, { opacity: 1, y: 0, duration: 0.72, stagger: { amount: 0.34, ease: "power2.out" }, ease: "expo.out" }, Math.min(1.38, timing.fillStartTime));
        }
        tl.to(tagline, { opacity: 1, y: 0, duration: 0.76, ease: "power3.out" }, Math.min(2.0, Math.max(1.5, timing.endTime - 0.5)));
      }

      tlRef.current = tl;
    },
    [stageFg]
  );

  useEffect(() => {
    playMotion(activeStyle);
    return () => { tlRef.current?.kill(); };
  }, [activeStyle, brand.id, brand.customLogo?.svgMarkup, brand.customLogo?.imageUrl, playMotion]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let entered = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || entered) return;
        entered = true;
        if (!userInteractedRef.current) playMotion(activeStyle);
        io.disconnect();
      },
      { threshold: 0.38 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [activeStyle, brand.id, playMotion]);

  const activeSpec = MOTION_SPECS.find((m) => m.id === activeStyle) ?? MOTION_SPECS[0];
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div
          ref={stageRef}
          className="lg:col-span-8 p-8 sm:p-12 lg:p-14 flex flex-col justify-between min-h-[420px] sm:min-h-[500px] lg:min-h-[60vh] relative overflow-hidden border"
          style={{
            background: "var(--grad)",
            borderColor: stageBorder,
            borderRadius: "var(--radius-card)",
          }}
        >
          {/* Subtle contrast depth so white marks and tagline stay legible over bright gradients */}
          {!useDarkFg && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(8,10,14,0.08) 0%, transparent 44%, rgba(8,10,14,0.24) 100%)",
              }}
            />
          )}

          {/* Oversized feathered light sweep — zero box-edge clipping seam */}
          <div
            ref={lightSweepRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-16 -left-[60%] w-[220%] z-20"
            style={{
              opacity: 0,
              visibility: "hidden",
              background: useDarkFg
                ? "linear-gradient(106deg, transparent 38%, rgba(255,255,255,0.08) 44%, rgba(255,255,255,0.36) 50%, rgba(255,255,255,0.08) 56%, transparent 62%)"
                : "linear-gradient(106deg, transparent 38%, rgba(255,255,255,0.04) 44%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0.04) 56%, transparent 62%)",
              mixBlendMode: "screen",
            }}
          />

          <div className="flex items-center justify-between text-xs relative z-10" style={{ color: stageMuted }}>
            <span className="bm-label">{activeSpec.label}</span>
            <span className="tabular-nums">{activeSpec.duration}</span>
          </div>

          <div className="my-auto py-10 flex flex-col items-center justify-center relative z-10">
            {fullCustom ? (
              <div ref={symbolWrapRef} className="max-w-[440px] sm:max-w-[540px] flex items-center justify-center">
                <CustomLogoSvg
                  brand={brand}
                  asset={brand.customLogo}
                  size={230}
                  monochromeColor={stageFg}
                  decomposePaths
                  className="max-w-full"
                />
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8">
                <div ref={symbolWrapRef} className="w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center shrink-0">
                  <CustomLogoSvg
                    brand={brand}
                    size={150}
                    monochromeColor={stageFg}
                    decomposePaths
                    className="max-w-full max-h-full"
                  />
                </div>
                <div
                  className="flex flex-wrap justify-center"
                  style={{
                    fontFamily: brandFont.cssFamily,
                    fontWeight: brandFont.displayWeight,
                    fontSize: "clamp(2.75rem, 5vw, 4.4rem)",
                    lineHeight: 1.02,
                    letterSpacing: "-0.025em",
                    color: stageFg,
                  }}
                >
                  {wordChars.map((ch, idx) => (
                    <span
                      key={`${brand.id}-${idx}`}
                      ref={(el) => { lettersRef.current[idx] = el; }}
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
              className="mt-6 text-sm text-center max-w-md leading-[1.5]"
              style={{
                color: useDarkFg ? "rgba(11,13,18,0.82)" : "rgba(255,255,255,0.92)",
              }}
            >
              {brand.tagline}
            </p>
          </div>

          <div className="flex justify-end relative z-10">
            <button
              type="button"
              onClick={() => {
                userInteractedRef.current = true;
                playMotion(activeStyle);
              }}
              className="px-5 h-9 text-xs font-medium uppercase tracking-[0.16em] border cursor-pointer transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out,var(--ease))] [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:bg-white/15 active:scale-[0.97]"
              style={{
                borderRadius: "var(--radius-pill)",
                borderColor: useDarkFg ? "rgba(11,13,18,0.3)" : "rgba(255,255,255,0.38)",
                backgroundColor: useDarkFg ? "rgba(255,255,255,0.36)" : "rgba(10,11,15,0.28)",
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
                aria-pressed={active}
                onClick={() => {
                  userInteractedRef.current = true;
                  if (spec.id === activeStyle) playMotion(spec.id);
                  else setActiveStyle(spec.id);
                }}
                className="p-4 text-left border cursor-pointer flex-1 transition-[background-color,border-color,transform] duration-150 ease-[var(--ease-out,var(--ease))] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-white/35 [@media(hover:hover)]:hover:bg-white/[0.05] active:scale-[0.985]"
                style={{
                  borderRadius: "var(--radius-card)",
                  borderColor: active ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.14)",
                  backgroundColor: active ? "rgba(255,255,255,0.08)" : "transparent",
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-white">{spec.label}</span>
                  <span className="text-xs tabular-nums" style={{ color: "rgba(255,255,255,0.62)" }}>
                    {spec.duration}
                  </span>
                </div>
                <p className="text-xs leading-[1.48]" style={{ color: "rgba(255,255,255,0.68)" }}>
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
