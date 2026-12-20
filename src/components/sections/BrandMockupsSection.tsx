"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { BrandIdentity, BrandMockupItem } from "@/domain/brand";
import { sanitizeSafeImageUrl } from "@/lib/security";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";
import {
  pauseSmoothScroll,
  resumeSmoothScroll,
} from "@/components/layout/LenisProvider";

export function BrandMockupsSection({ brand }: { brand: BrandIdentity }) {
  const mockups = (brand.mockups ?? []).filter((item) =>
    Boolean(sanitizeSafeImageUrl(item.imageUrl))
  );
  const [activeMockup, setActiveMockup] = useState<BrandMockupItem | null>(null);
  const [renderedMockup, setRenderedMockup] = useState<BrandMockupItem | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (activeMockup) {
      setRenderedMockup(activeMockup);
      setIsClosing(false);
      return;
    }

    if (renderedMockup) {
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setRenderedMockup(null);
        setIsClosing(false);
        closeTimerRef.current = null;
      }, 260);
    }
  }, [activeMockup, renderedMockup]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const requestClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setRenderedMockup(null);
      setIsClosing(false);
      setActiveMockup(null);
      closeTimerRef.current = null;
    }, 260);
  }, [isClosing]);

  useEffect(() => {
    if (!renderedMockup) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pauseSmoothScroll();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      resumeSmoothScroll();
    };
  }, [renderedMockup, requestClose]);

  if (mockups.length === 0) return null;

  // Split into editorial rhythm:
  // 1) Top 2-column tall borderless pair (OOH / hero scenes)
  // 2) Middle 4-column vertical portrait strip (pure photography atmosphere)
  // 3) Remaining 2-column editorial scenes
  const heroPair = mockups.slice(0, 2);
  const portraitStrip = mockups.slice(2, 6);
  const closingPairs = mockups.slice(6);

  const renderCard = (item: BrandMockupItem, aspectClass: string, minimalLabelOnly = false) => {
    const safeUrl = sanitizeSafeImageUrl(item.imageUrl);
    if (!safeUrl) return null;

    return (
      <figure
        key={item.id}
        onClick={() => setActiveMockup(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActiveMockup(item);
          }
        }}
        className={`group relative rounded-2xl overflow-hidden cursor-pointer bg-black/5 ${aspectClass}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeUrl}
          alt={`${item.title} (${brand.name})`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease)] group-hover:scale-[1.035]"
        />

        {/* Subtle bottom legibility vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 pointer-events-none transition-opacity duration-300"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(10,8,7,0.62) 100%)",
          }}
        />

        {/* Minimal bottom-left label (Settle / Axion style, zero heavy chrome) */}
        <figcaption className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
          {minimalLabelOnly ? (
            <span className="text-[12px] font-medium tracking-[-0.01em] text-white/95">
              {item.tag}
            </span>
          ) : (
            <div>
              <div className="text-[10.5px] font-medium uppercase tracking-[0.1em] text-white/70">
                {item.tag}
              </div>
              <div className="text-[15px] sm:text-[16px] font-medium tracking-[-0.02em] text-white leading-snug mt-0.5">
                {item.title}
              </div>
            </div>
          )}
        </figcaption>
      </figure>
    );
  };

  return (
    <>
      <BrandMediaSection
        id="mockups"
        title="Direção visual & aplicações"
        subtitle={`Fotografia, peças digitais e presença ambiental de ${brand.name}. Clique em qualquer cena para ampliar.`}
      >
        <div className="space-y-3.5">
          {/* 1. 2-Column Tall Borderless Pair */}
          {heroPair.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {heroPair.map((item) => renderCard(item, "aspect-[4/3] sm:aspect-[5/4]"))}
            </div>
          )}

          {/* 2. 4-Column Vertical Portrait Strip (Pure visual atmosphere) */}
          {portraitStrip.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {portraitStrip.map((item) => renderCard(item, "aspect-[3/4]", true))}
            </div>
          )}

          {/* 3. Closing 2-Column Editorial Scenes */}
          {closingPairs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {closingPairs.map((item) =>
                renderCard(
                  item,
                  item.featured ? "md:col-span-2 aspect-[16/9]" : "aspect-[16/10]"
                )
              )}
            </div>
          )}
        </div>
      </BrandMediaSection>

      {/* Clean Lightbox Modal */}
      {renderedMockup && (() => {
        const safeUrl = sanitizeSafeImageUrl(renderedMockup.imageUrl);
        if (!safeUrl) return null;
        return (
          <div
            data-lenis-prevent
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={renderedMockup.title}
          >
            <div
              className={`fixed inset-0 bg-black/84 backdrop-blur-md ${
                isClosing ? "cm-backdrop-out" : "cm-backdrop-in"
              }`}
              onClick={requestClose}
            />
            <div
              className={`relative z-10 max-w-5xl w-full space-y-4 ${
                isClosing ? "cm-modal-out" : "cm-modal-in"
              }`}
            >
              <div className="flex items-center justify-between gap-4 text-white">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.12em] text-white/65">
                    {renderedMockup.tag}
                  </span>
                  <div className="text-[18px] font-medium tracking-[-0.02em]">
                    {renderedMockup.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestClose}
                  className="px-4 h-9 rounded-full border border-white/25 bg-white/10 text-[12px] font-medium text-white cursor-pointer hover:bg-white/20 transition-colors"
                >
                  Fechar
                </button>
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeUrl}
                  alt={renderedMockup.title}
                  className="w-full max-h-[75vh] object-contain"
                />
              </div>
              <p className="text-[13.5px] text-white/75">{renderedMockup.description}</p>
            </div>
          </div>
        );
      })()}
    </>
  );
}
