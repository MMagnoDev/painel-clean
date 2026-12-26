"use client";

import React from "react";
import type { BrandIdentity } from "@/domain/brand";
import { sanitizeSafeImageUrl } from "@/lib/security";
import { BrandSymbol } from "@/components/brand/BrandMark";

interface ChapterBannerStat {
  value: string;
  label: string;
}

interface ChapterBannerProps {
  index?: string;
  title: string;
  thesis: string;
  imageUrl?: string;
  stats?: ChapterBannerStat[];
  blurred?: boolean;
  centerBrand?: BrandIdentity;
  dark?: boolean;
}

export function ChapterBanner({
  index,
  title,
  thesis,
  imageUrl,
  stats,
  blurred = false,
  centerBrand,
  dark = false,
}: ChapterBannerProps) {
  const safeUrl = imageUrl ? sanitizeSafeImageUrl(imageUrl) : null;
  if (!safeUrl) return null;

  return (
    <div
      className="px-6 sm:px-10 lg:px-14 pt-12 sm:pt-16 pb-2"
      style={{
        backgroundColor: dark ? "var(--surface-dark)" : "var(--stage-bg)",
      }}
    >
      <div
        className="relative rounded-2xl overflow-hidden min-h-[240px] sm:min-h-[280px] lg:aspect-[3.05/1] flex flex-col justify-between p-7 sm:p-9 lg:p-11 text-white select-none"
        style={{
          boxShadow: "var(--shadow-card)",
        }}
      >
        {/* Full-bleed chapter photograph */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeUrl}
          alt={title}
          loading="lazy"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
            blurred ? "blur-[14px] scale-[1.12]" : "scale-[1.015]"
          }`}
        />

        {/* Editorial multi-stop dark scrim for crisp white typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,10,12,0.46) 0%, rgba(10,10,12,0.22) 38%, rgba(10,10,12,0.52) 68%, rgba(10,10,12,0.86) 100%)",
          }}
        />

        {/* Crisp inner hairline edge */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl pointer-events-none z-20"
          style={{
            boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.13)",
          }}
        />

        {/* Centered white brand icon overlay with subtle halo depth */}
        {centerBrand && (
          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <div
              className="rounded-full p-6"
              style={{
                background:
                  "radial-gradient(circle, rgba(10,10,12,0.38) 0%, transparent 70%)",
              }}
            >
              <div className="drop-shadow-[0_12px_32px_rgba(0,0,0,0.42)]">
                <BrandSymbol
                  brand={centerBrand}
                  variant="on-brand"
                  customFg="#FFFFFF"
                  size={84}
                />
              </div>
            </div>
          </div>
        )}

        {/* Top row: Monograph chapter numeral + hairline rule */}
        <div className="relative z-10 flex items-center gap-3">
          {index && (
            <>
              <span
                className="inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums tracking-[0.1em] text-white/90"
                style={{
                  backgroundColor: "rgba(10, 11, 14, 0.34)",
                  border: "1px solid rgba(255, 255, 255, 0.16)",
                  backdropFilter: "blur(10px)",
                  WebkitBackdropFilter: "blur(10px)",
                }}
              >
                {index}
              </span>
              <span
                aria-hidden="true"
                className="h-px flex-1 max-w-[96px]"
                style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
              />
            </>
          )}
        </div>

        {/* Bottom row: Authoritative display title left + thesis or stats strip right */}
        <div className="relative z-10 mt-auto pt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <h2
              className="font-medium text-white"
              style={{
                fontSize: "clamp(2.25rem, 4.2vw, 3.65rem)",
                lineHeight: 0.96,
                letterSpacing: "-0.042em",
                textShadow: "0 4px 22px rgba(0, 0, 0, 0.32)",
              }}
            >
              {title}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:justify-self-end max-w-[420px] w-full lg:w-auto">
            {stats && stats.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0">
                {stats.map((st, idx) => (
                  <div
                    key={st.label}
                    className={
                      idx > 0
                        ? "sm:pl-4 sm:border-l sm:border-white/18"
                        : "sm:pr-4"
                    }
                  >
                    <div className="text-[20px] font-medium tabular-nums leading-none text-white">
                      {st.value}
                    </div>
                    <div className="text-[11px] mt-1.5 text-white/78 whitespace-nowrap">
                      {st.label}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13.5px] sm:text-[14.5px] leading-[1.48] text-white/88 max-w-[40ch]">
                {thesis}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
