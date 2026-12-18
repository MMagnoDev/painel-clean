"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ClenimoSectionProps {
  id: string;
  number?: string;
  label?: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  children: React.ReactNode;
}

export function ClenimoSection({
  id,
  title,
  subtitle,
  dark = false,
  children,
}: ClenimoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const frameEl = frameRef.current;
    const headingEl = headingRef.current;
    const triggerEl = sectionRef.current;
    if (!frameEl || !headingEl || !triggerEl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set([frameEl, headingEl], { opacity: 1, y: 0, scale: 1, clearProps: "filter" });
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Cinematic scrubbed entrance (focuses in smoothly as you scroll into every section)
      gsap.fromTo(
        frameEl,
        { opacity: 0.25, y: 38, scale: 0.972 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top 95%",
            end: "top 58%",
            scrub: 0.65,
          },
        }
      );

      gsap.fromTo(
        headingEl,
        { filter: "blur(6px)", opacity: 0.35 },
        {
          filter: "blur(0px)",
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top 92%",
            end: "top 62%",
            scrub: 0.65,
          },
        }
      );

      // 2. Cinematic scrubbed exit depth (recedes gently as you scroll past every section)
      gsap.fromTo(
        frameEl,
        { scale: 1, opacity: 1, y: 0 },
        {
          scale: 0.97,
          opacity: 0.58,
          y: -14,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: triggerEl,
            start: "bottom 32%",
            end: "bottom top",
            scrub: 0.65,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id={id}
      className="scroll-mt-6 px-5 sm:px-8 lg:px-12 py-12 lg:py-16"
      style={{
        backgroundColor: dark ? "#0D0E12" : "var(--shell-bg)",
        color: dark ? "#FFFFFF" : "var(--ink)",
      }}
    >
      <div
        ref={frameRef}
        className="mx-auto will-change-transform"
        style={{ maxWidth: "var(--container-max)" }}
      >
        <div className="mb-7 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-6">
            <h2
              ref={headingRef}
              style={{
                fontSize: "clamp(1.625rem, 2.6vw, 2rem)",
                fontWeight: 500,
                letterSpacing: "-0.035em",
                lineHeight: 1.1,
                color: dark ? "#FFFFFF" : "var(--ink)",
              }}
            >
              {title}
            </h2>
          </div>

          {subtitle && (
            <p
              className="lg:col-span-6 text-[13px] leading-[1.55] max-w-md lg:justify-self-end"
              style={{ color: dark ? "rgba(255,255,255,0.68)" : "var(--muted)" }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {children}
      </div>
    </section>
  );
}
