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
  title,
  subtitle,
  dark = false,
  children,
}: BrandMediaSectionProps) {
  return (
    <section
      id={id}
      className="scroll-mt-6 px-8 sm:px-10 lg:px-12 py-14 lg:py-20"
      style={{
        backgroundColor: dark ? "var(--surface-dark)" : "var(--shell-bg)",
        color: dark ? "#FFFFFF" : "var(--ink)",
        contain: "layout style",
      }}
    >
      <div className="w-full section-reveal">
        <div className="mb-9 grid grid-cols-1 lg:grid-cols-12 gap-5 items-end section-header-parallax">
          <div className="lg:col-span-6">
            <h2
              className="section-heading-reveal"
              style={{
                fontSize: "var(--text-section)",
                fontWeight: 500,
                letterSpacing: "-0.04em",
                lineHeight: 1.04,
                color: dark ? "#FFFFFF" : "var(--ink)",
              }}
            >
              {title}
            </h2>
          </div>

          {subtitle && (
            <p
              className="lg:col-span-6 leading-[1.55] max-w-lg lg:justify-self-end"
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
