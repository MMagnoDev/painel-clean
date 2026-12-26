"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BrandIdentity, MotionStyle } from "@/lib/brandmedia-data";
import { isFullCustomLogo } from "@/domain/brand";
import { shouldUseLightForeground } from "@/lib/gradient";
import { getBrandFont } from "@/lib/brand-fonts";
import { CustomLogoSvg } from "@/components/brand/CustomLogoSvg";
import {
  animateSvgDraw,
  resetSvgDrawState,
  sortSvgPartsSpatially,
} from "@/lib/svg-motion";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

interface MotionSpecItem {
  id: MotionStyle;
  index: string;
  label: string;
  curveTag: string;
  durationLabel: string;
  durationSec: number;
  desc: string;
}

const MOTION_SPECS: MotionSpecItem[] = [
  {
    id: "reveal",
    index: "01",
    label: "Luz & Foco",
    curveTag: "Expo · Óptico",
    durationLabel: "2,5s",
    durationSec: 2.5,
    desc: "Foco óptico contido com assentamento de escala e varredura especular.",
  },
  {
    id: "type",
    index: "02",
    label: "Cortina Editorial",
    curveTag: "Power4 · Máscara",
    durationLabel: "2,3s",
    durationSec: 2.3,
    desc: "Revelação por máscara ascendente com linha-base arquitetural.",
  },
  {
    id: "orbit",
    index: "03",
    label: "Montagem Magnética",
    curveTag: "Expo · Vetorial",
    durationLabel: "2,7s",
    durationSec: 2.7,
    desc: "Partes vetoriais convergem ao eixo óptico com desaceleração progressiva.",
  },
  {
    id: "draw",
    index: "04",
    label: "Traço Arquitetural",
    curveTag: "Power3 · Caligráfico",
    durationLabel: "3,1s",
    durationSec: 3.1,
    desc: "Desenho caligráfico ordenado por leitura seguido de fusão ao preenchimento.",
  },
];

function formatSecPt(sec: number): string {
  return `${sec.toFixed(1).replace(".", ",")}s`;
}

function getSvgViewBoxHeight(svg: SVGSVGElement | null): number {
  if (!svg) return 64;
  const vb = svg.viewBox?.baseVal;
  if (vb && vb.height > 0) return vb.height;
  const attr = svg.getAttribute("viewBox");
  if (attr) {
    const nums = attr.trim().split(/[\s,]+/).map(Number);
    if (nums.length === 4 && Number.isFinite(nums[3]) && nums[3] > 0) {
      return nums[3];
    }
  }
  return 64;
}

export function MotionStageSection({ brand }: { brand: BrandIdentity }) {
  const brandFont = getBrandFont(brand.fontFamily);
  const fullCustom = isFullCustomLogo(brand);
  const defaultStyle: MotionStyle = fullCustom ? "reveal" : brand.motion;

  const [activeStyle, setActiveStyle] = useState<MotionStyle>(defaultStyle);
  const [playbackRate, setPlaybackRate] = useState<1 | 0.5>(1);
  const [playbackState, setPlaybackState] = useState<
    "playing" | "paused" | "settled"
  >("playing");
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const symbolWrapRef = useRef<HTMLDivElement>(null);
  const hairlineRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const progressThumbRef = useRef<HTMLDivElement>(null);
  const timeDisplayRef = useRef<HTMLSpanElement>(null);
  const scrubberTrackRef = useRef<HTMLDivElement>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const rateRef = useRef<1 | 0.5>(1);
  const runIdRef = useRef(0);
  const userInteractedRef = useRef(false);
  const scrubbingRef = useRef(false);

  const primaryHex = brand.colors[0]?.hex ?? "#2B7DE9";
  const useDarkFg = !shouldUseLightForeground(primaryHex);
  const stageFg = useDarkFg ? "#0B0D12" : "#FFFFFF";
  const stageTaglineColor = useDarkFg
    ? "rgba(11,13,18,0.84)"
    : "rgba(255,255,255,0.92)";
  const stageMuted = useDarkFg
    ? "rgba(11,13,18,0.68)"
    : "rgba(255,255,255,0.78)";
  const stageBorder = useDarkFg
    ? "rgba(11,13,18,0.16)"
    : "rgba(255,255,255,0.16)";
  const stagePillBg = useDarkFg
    ? "rgba(255,255,255,0.42)"
    : "rgba(10,11,16,0.34)";
  const stagePillBorder = useDarkFg
    ? "rgba(11,13,18,0.22)"
    : "rgba(255,255,255,0.26)";

  const activeSpec =
    MOTION_SPECS.find((m) => m.id === activeStyle) ?? MOTION_SPECS[0];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    rateRef.current = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    userInteractedRef.current = false;
    setActiveStyle(fullCustom ? "reveal" : brand.motion);
  }, [brand.id, brand.motion, fullCustom]);

  // Direct DOM progress update — zero React re-renders per frame
  const syncProgressDom = useCallback((progress: number, totalDur: number) => {
    const clamped = Math.max(0, Math.min(1, progress));
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleX(${clamped})`;
    }
    if (progressThumbRef.current) {
      progressThumbRef.current.style.left = `${clamped * 100}%`;
    }
    if (timeDisplayRef.current) {
      const elapsed = clamped * totalDur;
      timeDisplayRef.current.textContent = `${formatSecPt(elapsed)} / ${formatSecPt(totalDur)}`;
    }
  }, []);

  const playMotion = useCallback(
    (styleToPlay: MotionStyle, overrideRate?: 1 | 0.5) => {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const symbolWrap = symbolWrapRef.current;
      const lightSweep = lightSweepRef.current;
      const hairline = hairlineRef.current;
      const tagline = taglineRef.current;
      const letters = lettersRef.current.filter(
        (el): el is HTMLSpanElement => Boolean(el)
      );

      if (!symbolWrap || !tagline) return;

      const currentRun = ++runIdRef.current;
      const effectiveRate = overrideRate ?? rateRef.current;

      // Kill any running timeline immediately for spotless interruptibility
      if (tlRef.current) {
        tlRef.current.kill();
        tlRef.current = null;
      }

      const dots = Array.from(
        symbolWrap.querySelectorAll<SVGElement>(".brand-dot")
      );
      const rawSvgParts = Array.from(
        symbolWrap.querySelectorAll<SVGElement>(".draw-part")
      );

      // Spotless baseline reset — removes temporary strokes, blurs, clips, offsets
      resetSvgDrawState(symbolWrap);
      gsap.killTweensOf([symbolWrap, tagline, ...letters, ...rawSvgParts, ...dots]);
      if (lightSweep) gsap.killTweensOf(lightSweep);
      if (hairline) gsap.killTweensOf(hairline);

      gsap.set(symbolWrap, {
        opacity: 1,
        scale: 1,
        rotation: 0,
        x: 0,
        y: 0,
        clearProps: "filter,clipPath,willChange",
      });
      gsap.set(rawSvgParts, {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        opacity: 1,
        clearProps: "filter,clipPath,willChange",
      });
      if (lightSweep) {
        gsap.set(lightSweep, {
          opacity: 0,
          xPercent: -48,
          visibility: "hidden",
        });
      }
      if (hairline) {
        gsap.set(hairline, {
          opacity: 0,
          scaleX: 0,
          transformOrigin: "center center",
        });
      }
      gsap.set(dots, {
        scale: 1,
        opacity: 1,
        transformOrigin: "center center",
      });
      gsap.set(letters, {
        opacity: 1,
        y: 0,
        clearProps: "filter,willChange",
      });
      gsap.set(tagline, {
        opacity: 1,
        y: 0,
        clearProps: "filter,willChange",
      });

      const spec =
        MOTION_SPECS.find((m) => m.id === styleToPlay) ?? MOTION_SPECS[0];

      if (reduced) {
        // Gentle non-vestibular crossfade only — no slides, blurs, or path offsets
        const reducedTl = gsap.timeline({
          onComplete: () => {
            if (runIdRef.current !== currentRun) return;
            syncProgressDom(1, 0.22);
            setPlaybackState("settled");
          },
        });
        gsap.set([symbolWrap, tagline, ...letters], { opacity: 0 });
        reducedTl.to([symbolWrap, ...letters, tagline], {
          opacity: 1,
          duration: 0.22,
          ease: "power2.out",
        });
        tlRef.current = reducedTl;
        syncProgressDom(1, 0.22);
        return;
      }

      const tl = gsap.timeline({
        defaults: { overwrite: "auto" },
        onUpdate: () => {
          if (runIdRef.current !== currentRun) return;
          syncProgressDom(tl.progress(), tl.duration() || spec.durationSec);
        },
        onComplete: () => {
          if (runIdRef.current !== currentRun) return;
          syncProgressDom(1, tl.duration() || spec.durationSec);
          setPlaybackState("settled");
        },
      });

      if (styleToPlay === "reveal") {
        // 01 · Luz & Foco (2.5s — Cinema Optical Rack Focus, restrained GPU-safe blur)
        gsap.set(symbolWrap, {
          opacity: 0,
          scale: 1.07,
          y: 10,
          filter: "blur(8px)",
          transformOrigin: "center center",
        });
        gsap.set(letters, { opacity: 0, y: 12 });
        gsap.set(tagline, { opacity: 0, y: 9 });

        tl.to(
          symbolWrap,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.42,
            ease: "expo.out",
          },
          0.06
        ).set(symbolWrap, { filter: "none" }, 1.5);

        if (lightSweep) {
          tl.set(lightSweep, { visibility: "visible", xPercent: -48, opacity: 0 }, 0.36)
            .to(
              lightSweep,
              { opacity: 1, duration: 0.42, ease: "power2.out" },
              0.38
            )
            .to(
              lightSweep,
              { xPercent: 48, duration: 1.38, ease: "power2.inOut" },
              0.38
            )
            .to(
              lightSweep,
              { opacity: 0, duration: 0.42, ease: "power2.in" },
              1.36
            )
            .set(lightSweep, { visibility: "hidden" }, 1.8);
        }

        if (letters.length > 0) {
          tl.to(
            letters,
            {
              opacity: 1,
              y: 0,
              duration: 0.78,
              stagger: { amount: 0.34, ease: "power2.out" },
              ease: "expo.out",
            },
            0.58
          );
        }

        tl.to(
          tagline,
          { opacity: 1, y: 0, duration: 0.82, ease: "power3.out" },
          1.18
        );
        // Subtle quiet settle buffer so scrubber finishes cleanly at ~2.5s
        tl.to({}, { duration: 0.45 }, 2.02);
      } else if (styleToPlay === "type") {
        // 02 · Cortina Editorial (2.3s — Pure compositor clip-path + baseline hairline)
        gsap.set(symbolWrap, {
          opacity: 1,
          y: 22,
          scale: 1.02,
          clipPath: "inset(100% 0% 0% 0%)",
          transformOrigin: "center bottom",
        });
        gsap.set(letters, { opacity: 0, y: 18 });
        gsap.set(tagline, { opacity: 0, y: 10 });

        tl.to(
          symbolWrap,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            scale: 1,
            duration: 1.24,
            ease: "power4.out",
          },
          0.08
        ).set(symbolWrap, { clipPath: "none" }, 1.34);

        if (hairline) {
          tl.to(
            hairline,
            { opacity: 0.55, scaleX: 1, duration: 0.92, ease: "expo.out" },
            0.14
          ).to(
            hairline,
            { opacity: 0.24, duration: 0.65, ease: "power2.out" },
            1.15
          );
        }

        if (letters.length > 0) {
          tl.to(
            letters,
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: { amount: 0.32, ease: "power2.out" },
              ease: "power4.out",
            },
            0.46
          );
        }

        tl.to(
          tagline,
          { opacity: 1, y: 0, duration: 0.78, ease: "power3.out" },
          1.08
        );
        tl.to({}, { duration: 0.4 }, 1.88);
      } else if (styleToPlay === "orbit") {
        // 03 · Montagem Magnética (2.7s — ViewBox-normalized vector assembly, zero path blur)
        gsap.set(letters, { opacity: 0, y: 14 });
        gsap.set(tagline, { opacity: 0, y: 10 });
        gsap.set(dots, { scale: 0.55, opacity: 0, transformOrigin: "center center" });

        if (rawSvgParts.length > 1) {
          const orderedParts = sortSvgPartsSpatially(rawSvgParts);
          const parentSvg = orderedParts[0]?.ownerSVGElement ?? null;
          const vbH = getSvgViewBoxHeight(parentSvg);
          // Proportional travel capped to ~11% of SVG height so 64px & 9461px logos move identically
          const baseTravel = vbH * 0.11;

          // Compute overall centroid of parts so outward vectors feel genuinely radial & balanced
          let sumCx = 0;
          let sumCy = 0;
          const boxes: { cx: number; cy: number }[] = [];
          orderedParts.forEach((part) => {
            try {
              const b = (part as unknown as SVGGraphicsElement).getBBox();
              const cx = b.x + b.width * 0.5;
              const cy = b.y + b.height * 0.5;
              boxes.push({ cx, cy });
              sumCx += cx;
              sumCy += cy;
            } catch {
              boxes.push({ cx: 0, cy: 0 });
            }
          });
          const meanCx = boxes.length > 0 ? sumCx / boxes.length : 0;
          const meanCy = boxes.length > 0 ? sumCy / boxes.length : 0;

          gsap.set(symbolWrap, { scale: 1.035, transformOrigin: "center center" });

          orderedParts.forEach((part, idx) => {
            const box = boxes[idx];
            const dx = box.cx - meanCx;
            const dy = box.cy - meanCy;
            const dist = Math.hypot(dx, dy);

            let dirX: number;
            let dirY: number;
            if (dist > vbH * 0.02) {
              dirX = dx / dist;
              dirY = dy / dist;
            } else {
              const fallbackAngle = (idx / orderedParts.length) * Math.PI * 2 - Math.PI * 0.5;
              dirX = Math.cos(fallbackAngle);
              dirY = Math.sin(fallbackAngle);
            }

            const layerScale = 0.72 + (idx % 3) * 0.18;
            const offsetX = dirX * baseTravel * layerScale;
            const offsetY = dirY * baseTravel * layerScale + vbH * 0.035;

            gsap.set(part, {
              x: offsetX,
              y: offsetY,
              scale: 0.91,
              opacity: 0,
              svgOrigin: `${box.cx} ${box.cy}`,
            });
          });

          tl.to(
            symbolWrap,
            { scale: 1, duration: 1.75, ease: "power3.out" },
            0.06
          ).to(
            orderedParts,
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 1.24,
              stagger: { amount: 0.62, from: "start", ease: "power2.out" },
              ease: "expo.out",
            },
            0.08
          );
        } else {
          // Single-node / raster fallback: tight architectural settle without blur jank
          gsap.set(symbolWrap, {
            y: 20,
            scale: 0.92,
            rotation: -1.5,
            opacity: 0,
            transformOrigin: "center center",
          });
          tl.to(
            symbolWrap,
            {
              y: 0,
              scale: 1,
              rotation: 0,
              opacity: 1,
              duration: 1.38,
              ease: "expo.out",
            },
            0.08
          );
        }

        if (dots.length > 0) {
          tl.to(
            dots,
            { scale: 1, opacity: 1, duration: 0.48, ease: "back.out(1.7)" },
            1.1
          );
        }

        if (letters.length > 0) {
          tl.to(
            letters,
            {
              opacity: 1,
              y: 0,
              duration: 0.76,
              stagger: { amount: 0.34, ease: "power2.out" },
              ease: "expo.out",
            },
            0.9
          );
        }

        tl.to(
          tagline,
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
          1.45
        );
        tl.to({}, { duration: 0.42 }, 2.26);
      } else {
        // 04 · Traço Arquitetural (3.1s — Spatially ordered calligraphic draw + fill crossfade)
        gsap.set(symbolWrap, { scale: 0.975, transformOrigin: "center center" });
        gsap.set(dots, { scale: 0.58, opacity: 0, transformOrigin: "center center" });
        gsap.set(letters, { opacity: 0, y: 12 });
        gsap.set(tagline, { opacity: 0, y: 9 });

        tl.to(symbolWrap, { scale: 1, duration: 2.35, ease: "power2.out" }, 0.08);

        const drawTiming = animateSvgDraw(tl, symbolWrap, {
          startTime: 0.08,
          strokeColor: stageFg,
          duration: 1.36,
          stagger: 0.075,
          maxSpread: 0.78,
          fillDuration: 0.62,
          strokeWidth: 1.35,
          ease: "power3.inOut",
          sortSpatial: true,
        });

        const accentSync = Math.min(1.65, drawTiming.fillStartTime + 0.14);

        if (lightSweep) {
          tl.set(
            lightSweep,
            { visibility: "visible", xPercent: -48, opacity: 0 },
            accentSync
          )
            .to(
              lightSweep,
              { opacity: 0.78, duration: 0.35, ease: "power2.out" },
              accentSync + 0.02
            )
            .to(
              lightSweep,
              { xPercent: 48, duration: 1.15, ease: "power2.inOut" },
              accentSync + 0.02
            )
            .to(
              lightSweep,
              { opacity: 0, duration: 0.35, ease: "power2.in" },
              accentSync + 0.84
            )
            .set(lightSweep, { visibility: "hidden" }, accentSync + 1.22);
        }

        if (dots.length > 0) {
          tl.to(
            dots,
            { scale: 1, opacity: 1, duration: 0.46, ease: "back.out(1.7)" },
            Math.min(1.55, drawTiming.fillStartTime)
          );
        }

        if (letters.length > 0) {
          tl.to(
            letters,
            {
              opacity: 1,
              y: 0,
              duration: 0.74,
              stagger: { amount: 0.36, ease: "power2.out" },
              ease: "expo.out",
            },
            Math.min(1.4, drawTiming.fillStartTime)
          );
        }

        const taglineAt = Math.min(2.05, Math.max(1.55, drawTiming.endTime - 0.55));
        tl.to(
          tagline,
          { opacity: 1, y: 0, duration: 0.78, ease: "power3.out" },
          taglineAt
        );
        tl.to({}, { duration: 0.32 }, Math.max(taglineAt + 0.78, drawTiming.endTime));
      }

      tl.timeScale(effectiveRate);
      tlRef.current = tl;
      setPlaybackState("playing");
      syncProgressDom(0, tl.duration() || spec.durationSec);
    },
    [stageFg, syncProgressDom]
  );

  // Trigger on activeStyle or brand logo change
  useEffect(() => {
    playMotion(activeStyle);
    return () => {
      tlRef.current?.kill();
    };
  }, [
    activeStyle,
    brand.id,
    brand.customLogo?.svgMarkup,
    brand.customLogo?.imageUrl,
    playMotion,
  ]);

  // Replay once cleanly when scrolling into the Motion Stage for the first time
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    let hasEnteredOnce = false;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        if (!hasEnteredOnce) {
          hasEnteredOnce = true;
          if (!userInteractedRef.current) {
            playMotion(activeStyle);
          }
          io.disconnect();
        }
      },
      { threshold: 0.38 }
    );

    io.observe(stageEl);
    return () => io.disconnect();
  }, [activeStyle, brand.id, playMotion]);

  const handleSelectPreset = (nextStyle: MotionStyle) => {
    userInteractedRef.current = true;
    if (nextStyle === activeStyle) {
      playMotion(nextStyle);
    } else {
      setActiveStyle(nextStyle);
    }
  };

  const handleReplay = () => {
    userInteractedRef.current = true;
    playMotion(activeStyle);
  };

  const handleTogglePlayPause = () => {
    userInteractedRef.current = true;
    const tl = tlRef.current;
    if (!tl || tl.progress() >= 0.99) {
      playMotion(activeStyle);
      return;
    }
    if (tl.paused()) {
      tl.timeScale(rateRef.current).play();
      setPlaybackState("playing");
    } else {
      tl.pause();
      setPlaybackState("paused");
    }
  };

  const handleSpeedChange = (nextRate: 1 | 0.5) => {
    userInteractedRef.current = true;
    setPlaybackRate(nextRate);
    rateRef.current = nextRate;

    const tl = tlRef.current;
    if (!tl || tl.progress() >= 0.98) {
      // If already settled, replay immediately so user experiences the chosen speed
      playMotion(activeStyle, nextRate);
      return;
    }
    tl.timeScale(nextRate);
    if (tl.paused()) {
      tl.play();
      setPlaybackState("playing");
    }
  };

  const seekByClientX = (clientX: number) => {
    const track = scrubberTrackRef.current;
    const tl = tlRef.current;
    if (!track || !tl || isReducedMotion) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    tl.pause();
    tl.progress(ratio);
    syncProgressDom(ratio, tl.duration() || activeSpec.durationSec);
    setPlaybackState(ratio >= 0.995 ? "settled" : "paused");
  };

  const handleScrubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isReducedMotion) return;
    userInteractedRef.current = true;
    scrubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seekByClientX(e.clientX);
  };

  const handleScrubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    seekByClientX(e.clientX);
  };

  const handleScrubPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleScrubKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tl = tlRef.current;
    if (!tl || isReducedMotion) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      userInteractedRef.current = true;
      const step = e.key === "ArrowRight" ? 0.05 : -0.05;
      const next = Math.max(0, Math.min(1, tl.progress() + step));
      tl.pause();
      tl.progress(next);
      syncProgressDom(next, tl.duration() || activeSpec.durationSec);
      setPlaybackState(next >= 0.995 ? "settled" : "paused");
    } else if (e.key === " ") {
      e.preventDefault();
      handleTogglePlayPause();
    }
  };

  const wordChars = brand.name.split("");
  lettersRef.current = [];

  return (
    <BrandMediaSection
      id="motion"
      number="02"
      label="Motion"
      title="Movimento em um único tempo."
      subtitle="Velocidade contida transmite precisão. Quatro coreografias vetoriais afinadas para o caráter e a geometria da marca."
      dark
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Cinema Motion Stage */}
        <div
          ref={stageRef}
          className="lg:col-span-8 p-6 sm:p-10 lg:p-12 flex flex-col justify-between min-h-[430px] sm:min-h-[500px] lg:min-h-[62vh] relative overflow-hidden border"
          style={{
            background: "var(--grad)",
            borderColor: stageBorder,
            borderRadius: "var(--radius-stage, var(--radius-card))",
            boxShadow: useDarkFg
              ? "inset 0 1px 0 rgba(255,255,255,0.45), 0 24px 56px -28px rgba(0,0,0,0.45)"
              : "inset 0 1px 0 rgba(255,255,255,0.2), 0 28px 64px -26px rgba(0,0,0,0.68)",
          }}
        >
          {/* Studio Cyclorama Atmospheric Contrast Depth (guarantees crisp logo & tagline legibility) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background: useDarkFg
                ? "radial-gradient(ellipse 70% 58% at 50% 48%, rgba(255,255,255,0.22) 0%, transparent 72%)"
                : "radial-gradient(ellipse 68% 54% at 50% 45%, rgba(255,255,255,0.08) 0%, rgba(10,12,18,0.14) 68%, rgba(8,10,14,0.3) 100%), linear-gradient(180deg, rgba(8,10,14,0.1) 0%, transparent 40%, rgba(8,10,14,0.26) 100%)",
            }}
          />

          {/* Subtle Optical Studio Registration Marks (4 static corner hairlines) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 sm:inset-5 z-10"
            style={{ opacity: useDarkFg ? 0.2 : 0.22 }}
          >
            <span
              className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l"
              style={{ borderColor: stageFg }}
            />
            <span
              className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r"
              style={{ borderColor: stageFg }}
            />
            <span
              className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l"
              style={{ borderColor: stageFg }}
            />
            <span
              className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r"
              style={{ borderColor: stageFg }}
            />
          </div>

          {/* Wide Feathered Specular Sweep (oversized 220% container — zero edge clipping seam) */}
          <div
            ref={lightSweepRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-16 -left-[60%] w-[220%] z-20"
            style={{
              opacity: 0,
              visibility: "hidden",
              background: useDarkFg
                ? "linear-gradient(106deg, transparent 38%, rgba(255,255,255,0.08) 44%, rgba(255,255,255,0.38) 50%, rgba(255,255,255,0.08) 56%, transparent 62%)"
                : "linear-gradient(106deg, transparent 38%, rgba(255,255,255,0.04) 44%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0.04) 56%, transparent 62%)",
              mixBlendMode: "screen",
            }}
          />

          {/* Top Telemetry Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs relative z-20">
            <div className="flex items-center gap-2.5" style={{ color: stageFg }}>
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full transition-opacity duration-300"
                style={{
                  backgroundColor: stageFg,
                  opacity:
                    playbackState === "playing"
                      ? 1
                      : playbackState === "paused"
                        ? 0.4
                        : 0.72,
                  boxShadow:
                    playbackState === "playing"
                      ? `0 0 8px ${stageFg}`
                      : "none",
                }}
              />
              <span className="bm-label font-medium">{activeSpec.label}</span>
              <span
                aria-hidden="true"
                className="hidden sm:inline-block w-px h-3"
                style={{
                  backgroundColor: useDarkFg
                    ? "rgba(11,13,18,0.22)"
                    : "rgba(255,255,255,0.28)",
                }}
              />
              <span
                className="hidden sm:inline text-[11px] tracking-[0.02em]"
                style={{ color: stageMuted }}
              >
                {activeSpec.curveTag}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Speed Selector (1× / 0.5× slow-motion inspection) */}
              {!isReducedMotion && (
                <div
                  role="group"
                  aria-label="Velocidade da animação"
                  className="inline-flex items-center p-0.5 rounded-full border backdrop-blur-md"
                  style={{
                    backgroundColor: stagePillBg,
                    borderColor: stagePillBorder,
                  }}
                >
                  {([1, 0.5] as const).map((rate) => {
                    const selected = playbackRate === rate;
                    return (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleSpeedChange(rate)}
                        aria-pressed={selected}
                        className="px-2.5 h-6 text-[11px] font-medium tabular-nums rounded-full cursor-pointer transition-[background-color,color,transform] duration-150 ease-[var(--ease-out,var(--ease))] active:scale-[0.96]"
                        style={{
                          backgroundColor: selected ? stageFg : "transparent",
                          color: selected
                            ? useDarkFg
                              ? "#FFFFFF"
                              : "#0B0D12"
                            : stageMuted,
                        }}
                      >
                        {rate === 1 ? "1×" : "0,5×"}
                      </button>
                    );
                  })}
                </div>
              )}

              <span
                ref={timeDisplayRef}
                className="text-[11.5px] font-medium tabular-nums min-w-[72px] text-right"
                style={{ color: stageMuted }}
              >
                {isReducedMotion
                  ? "Reduzido"
                  : `0,0s / ${activeSpec.durationLabel}`}
              </span>
            </div>
          </div>

          {/* Centerpiece Logo Mark + Tagline */}
          <div className="my-auto py-8 sm:py-10 flex flex-col items-center justify-center relative z-10">
            {fullCustom ? (
              <div
                ref={symbolWrapRef}
                className="max-w-[420px] sm:max-w-[540px] flex items-center justify-center"
              >
                <CustomLogoSvg
                  brand={brand}
                  asset={brand.customLogo}
                  size={220}
                  monochromeColor={stageFg}
                  decomposePaths
                  className="max-w-full"
                />
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8">
                <div
                  ref={symbolWrapRef}
                  className="w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center shrink-0"
                >
                  <CustomLogoSvg
                    brand={brand}
                    size={144}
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
                    fontSize: "clamp(2.75rem, 5vw, 4.35rem)",
                    lineHeight: 1.02,
                    letterSpacing: "-0.025em",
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

            {/* Editorial Baseline Hairline (active in Cortina Editorial preset) */}
            <div
              ref={hairlineRef}
              aria-hidden="true"
              className="mt-5 h-px w-24 pointer-events-none"
              style={{
                opacity: 0,
                backgroundColor: stageFg,
              }}
            />

            <p
              ref={taglineRef}
              className="mt-4 text-[14px] sm:text-[15px] leading-[1.55] text-center max-w-md font-normal"
              style={{
                color: stageTaglineColor,
                textShadow: useDarkFg
                  ? "none"
                  : "0 1px 14px rgba(8,10,14,0.22)",
              }}
            >
              {brand.tagline}
            </p>
          </div>

          {/* Bottom Interactive Playback Controls & Scrubber */}
          <div className="flex items-center gap-3.5 sm:gap-4 relative z-20">
            {/* Play / Pause Micro Button */}
            {!isReducedMotion && (
              <button
                type="button"
                onClick={handleTogglePlayPause}
                aria-label={
                  playbackState === "playing"
                    ? "Pausar animação"
                    : "Reproduzir animação"
                }
                className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full border backdrop-blur-md cursor-pointer transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out,var(--ease))] [@media(hover:hover)]:hover:bg-white/20 active:scale-[0.95]"
                style={{
                  borderColor: stagePillBorder,
                  backgroundColor: stagePillBg,
                  color: stageFg,
                }}
              >
                {playbackState === "playing" ? (
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="2.2"
                      y="1.8"
                      width="2.4"
                      height="8.4"
                      rx="0.8"
                      fill="currentColor"
                    />
                    <rect
                      x="7.4"
                      y="1.8"
                      width="2.4"
                      height="8.4"
                      rx="0.8"
                      fill="currentColor"
                    />
                  </svg>
                ) : (
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 2.1L10 6L3 9.9V2.1Z"
                      fill="currentColor"
                    />
                  </svg>
                )}
              </button>
            )}

            {/* Interactive Scrubbable Timeline Track (GPU scaleX, zero React re-renders) */}
            <div
              ref={scrubberTrackRef}
              role="slider"
              tabIndex={isReducedMotion ? -1 : 0}
              aria-label="Linha do tempo da animação do logo"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuetext={`${activeSpec.label} — ${activeSpec.durationLabel}`}
              onPointerDown={handleScrubPointerDown}
              onPointerMove={handleScrubPointerMove}
              onPointerUp={handleScrubPointerUp}
              onPointerCancel={handleScrubPointerUp}
              onKeyDown={handleScrubKeyDown}
              className="group/scrub flex-1 h-8 flex items-center cursor-pointer select-none touch-none"
            >
              <div
                className="relative w-full h-[2px] rounded-full"
                style={{
                  backgroundColor: useDarkFg
                    ? "rgba(11,13,18,0.18)"
                    : "rgba(255,255,255,0.22)",
                }}
              >
                <div
                  ref={progressFillRef}
                  className="absolute inset-0 rounded-full origin-left"
                  style={{
                    backgroundColor: stageFg,
                    transform: "scaleX(0)",
                  }}
                />
                <div
                  ref={progressThumbRef}
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full opacity-0 transition-opacity duration-150 [@media(hover:hover)]:group-hover/scrub:opacity-100 group-focus-visible/scrub:opacity-100"
                  style={{
                    left: "0%",
                    backgroundColor: stageFg,
                    boxShadow: useDarkFg
                      ? "0 0 0 3px rgba(11,13,18,0.12)"
                      : "0 0 0 3px rgba(255,255,255,0.2)",
                  }}
                />
              </div>
            </div>

            {/* Tactile Replay Pill */}
            <button
              type="button"
              onClick={handleReplay}
              className="px-4 h-9 shrink-0 inline-flex items-center gap-2 text-[11.5px] font-medium tracking-[0.06em] uppercase border backdrop-blur-md cursor-pointer transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out,var(--ease))] [@media(hover:hover)]:hover:-translate-y-px [@media(hover:hover)]:hover:bg-white/20 active:scale-[0.96]"
              style={{
                borderRadius: "var(--radius-pill)",
                borderColor: stagePillBorder,
                backgroundColor: stagePillBg,
                color: stageFg,
              }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2.75 8a5.25 5.25 0 1 0 1.4-3.58L2.5 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M2.5 2.75V6h3.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Repetir</span>
            </button>
          </div>
        </div>

        {/* Right Column — 4 Curated Choreography Presets */}
        <div className="lg:col-span-4 flex flex-col gap-2.5">
          {MOTION_SPECS.map((spec) => {
            const active = activeStyle === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => handleSelectPreset(spec.id)}
                aria-pressed={active}
                className="group relative p-4 sm:p-5 text-left border cursor-pointer flex-1 flex flex-col justify-between transition-[background-color,border-color,box-shadow,transform] duration-200 ease-[var(--ease-out,var(--ease))] [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-white/35 [@media(hover:hover)]:hover:bg-white/[0.06] active:scale-[0.988]"
                style={{
                  borderRadius: "var(--radius-card)",
                  borderColor: active
                    ? "rgba(255,255,255,0.68)"
                    : "rgba(255,255,255,0.12)",
                  backgroundColor: active
                    ? "rgba(255,255,255,0.085)"
                    : "rgba(255,255,255,0.02)",
                  boxShadow: active
                    ? "0 18px 36px -18px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.22)"
                    : "inset 0 1px 0 rgba(255,255,255,0.04)",
                }}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="text-[11px] font-medium tabular-nums tracking-[0.04em]"
                      style={{
                        color: active
                          ? "rgba(255,255,255,0.9)"
                          : "rgba(255,255,255,0.38)",
                      }}
                    >
                      {spec.index}
                    </span>
                    <span className="text-[14.5px] font-medium tracking-[-0.015em] text-white truncate">
                      {spec.label}
                    </span>
                  </div>

                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums shrink-0"
                    style={{
                      backgroundColor: active
                        ? "rgba(255,255,255,0.16)"
                        : "rgba(255,255,255,0.06)",
                      color: active
                        ? "#FFFFFF"
                        : "rgba(255,255,255,0.58)",
                    }}
                  >
                    {spec.durationLabel}
                  </span>
                </div>

                <p
                  className="text-[12.5px] leading-[1.48]"
                  style={{
                    color: active
                      ? "rgba(255,255,255,0.8)"
                      : "rgba(255,255,255,0.56)",
                  }}
                >
                  {spec.desc}
                </p>

                <div className="mt-3 pt-2.5 border-t flex items-center justify-between text-[10.5px] tracking-[0.02em]"
                  style={{
                    borderColor: active
                      ? "rgba(255,255,255,0.14)"
                      : "rgba(255,255,255,0.07)",
                    color: active
                      ? "rgba(255,255,255,0.68)"
                      : "rgba(255,255,255,0.4)",
                  }}
                >
                  <span>{spec.curveTag}</span>
                  {active && (
                    <span className="inline-flex items-center gap-1.5 text-white/90 font-medium">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-white"
                      />
                      Ativo
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </BrandMediaSection>
  );
}
