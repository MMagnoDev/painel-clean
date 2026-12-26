"use client";

import React from "react";

interface BrandMediaSectionProps {
  id: string;
  number?: string;
  label?: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  children: React.ReactNode;
}

export function BrandMediaSection({
  id,
  number,
  label,
  title,
  subtitle,
  dark = false,
  children,
}: BrandMediaSectionProps) {
  const hasFolio = Boolean(number || label);

  return (
    <section
      id={id}
      className="scroll-mt-6 border-t px-6 sm:px-10 lg:px-14 py-16 lg:py-22"
      style={{
        backgroundColor: dark ? "var(--surface-dark)" : "var(--stage-bg)",
        borderColor: dark ? "rgba(255,255,255,0.08)" : "var(--rule)",
        color: dark ? "#F4F5F8" : "var(--ink)",
        contain: "layout style",
      }}
    >
      <div className="w-full section-reveal">
        {hasFolio && (
          <div className="mb-5 flex items-center gap-2.5">
            {number && (
              <span
                className="bm-index"
                style={{
                  color: dark ? "rgba(255,255,255,0.52)" : "var(--muted)",
                }}
              >
                {number}
              </span>
            )}
            {number && label && (
              <span
                aria-hidden="true"
                className="w-4 h-px"
                style={{
                  backgroundColor: dark
                    ? "rgba(255,255,255,0.2)"
                    : "var(--rule-strong)",
                }}
              />
            )}
            {label && (
              <span
                className="text-[11.5px] font-medium tracking-[0.01em]"
                style={{
                  color: dark ? "rgba(255,255,255,0.68)" : "var(--ink-2)",
                }}
              >
                {label}
              </span>
            )}
          </div>
        )}

        <div className="mb-10 lg:mb-12 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end section-header-parallax">
          <div className="lg:col-span-6">
            <h2
              className="section-heading-reveal"
              style={{
                fontSize: "var(--text-section)",
                fontWeight: 500,
                letterSpacing: "-0.038em",
                lineHeight: 1.04,
                color: dark ? "#FFFFFF" : "var(--ink)",
              }}
            >
              {title}
            </h2>
          </div>

          {subtitle && (
            <p
              className="lg:col-span-6 leading-[1.58] max-w-[46ch] lg:justify-self-end"
              style={{
                fontSize: "var(--text-section-sub)",
                color: dark ? "rgba(255,255,255,0.72)" : "var(--muted)",
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        <div className="section-body-parallax">{children}</div>
      </div>
    </section>
  );
}
