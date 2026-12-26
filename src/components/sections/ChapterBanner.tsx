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
      className="px-8 sm:px-10 lg:px-12 pt-12 sm:pt-14 pb-2"
      style={{
        backgroundColor: dark ? "var(--surface-dark)" : "var(--shell-bg)",
      }}
    >
      <div className="relative rounded-2xl overflow-hidden min-h-[220px] sm:min-h-[260px] lg:aspect-[3.1/1] flex flex-col justify-between p-7 sm:p-9 lg:p-10 text-white select-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
            blurred ? "blur-[12px] scale-[1.08]" : "scale-[1.01]"
          }`}
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(12,10,9,0.36) 0%, rgba(12,10,9,0.22) 38%, rgba(12,10,9,0.8) 100%)",
          }}
        />

        {centerBrand && (
          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <BrandSymbol
              brand={centerBrand}
              variant="on-brand"
              customFg="#FFFFFF"
              size={84}
            />
          </div>
        )}

        <div className="relative z-10">
          {index && (
            <span className="text-[11.5px] font-medium tabular-nums tracking-[0.08em] text-white/75">
              {index}
            </span>
          )}
        </div>

        <div className="relative z-10 mt-auto pt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
          <div className="lg:col-span-7">
            <h2
              className="font-medium text-white"
              style={{
                fontSize: "clamp(2.25rem, 4.4vw, 3.75rem)",
                lineHeight: 0.98,
                letterSpacing: "-0.045em",
              }}
            >
              {title}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:justify-self-end max-w-[400px]">
            {stats && stats.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {stats.map((st) => (
                  <div key={st.label}>
                    <div className="text-[19px] font-medium tabular-nums leading-none text-white">
                      {st.value}
                    </div>
                    <div className="text-[11px] mt-1 text-white/75">{st.label}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13.5px] sm:text-[14.5px] leading-[1.45] text-white/88">
                {thesis}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
