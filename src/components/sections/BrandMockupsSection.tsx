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
  const [portraitMap, setPortraitMap] = useState<Record<string, boolean>>({});
  const [activeMockup, setActiveMockup] = useState<BrandMockupItem | null>(null);
  const [renderedMockup, setRenderedMockup] = useState<BrandMockupItem | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const recordOrientation = useCallback((id: string, img: HTMLImageElement | null) => {
    if (!img || !img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) return;
    const isPortrait = img.naturalHeight > img.naturalWidth;
    setPortraitMap((prev) =>
      prev[id] === isPortrait ? prev : { ...prev, [id]: isPortrait }
    );
  }, []);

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
      }, 240);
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
    }, 240);
  }, [isClosing]);

  const stepMockup = useCallback(
    (delta: -1 | 1) => {
      if (!renderedMockup || mockups.length <= 1) return;
      const idx = mockups.findIndex((m) => m.id === renderedMockup.id);
      if (idx < 0) return;
      const next = mockups[(idx + delta + mockups.length) % mockups.length];
      setActiveMockup(next);
      setRenderedMockup(next);
    },
    [renderedMockup, mockups]
  );

  useEffect(() => {
    if (!renderedMockup) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pauseSmoothScroll();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
      if (e.key === "ArrowRight") stepMockup(1);
      if (e.key === "ArrowLeft") stepMockup(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      resumeSmoothScroll();
    };
  }, [renderedMockup, requestClose, stepMockup]);

  if (mockups.length === 0) return null;

  const landscapeItems = mockups.filter((item) => !portraitMap[item.id]);
  const portraitItems = mockups.filter((item) => Boolean(portraitMap[item.id]));
  const hasLeadingSpan = landscapeItems.length % 2 === 1;
  const portraitGridCols =
    portraitItems.length >= 4 && portraitItems.length % 4 === 0
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  const renderCard = (item: BrandMockupItem, wrapperClass = "") => {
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
        className={`group cursor-pointer flex flex-col ${wrapperClass}`}
      >
        <div
          className="rounded-2xl overflow-hidden"
          style={{ backgroundColor: "var(--surface-2)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={(el) => recordOrientation(item.id, el)}
            onLoad={(e) => recordOrientation(item.id, e.currentTarget)}
            src={safeUrl}
            alt={`${item.title} (${brand.name})`}
            loading="lazy"
            decoding="async"
            className="w-full h-auto block transition-transform duration-500 ease-[var(--ease)] group-hover:scale-[1.015]"
          />
        </div>

        <figcaption className="pt-2.5 px-0.5 flex items-baseline justify-between gap-3">
          <span
            className="text-[13.5px] font-medium tracking-[-0.015em] leading-snug"
            style={{ color: "var(--ink)" }}
          >
            {item.title}
          </span>
          <span
            className="text-[11px] uppercase tracking-[0.08em] shrink-0"
            style={{ color: "var(--muted)" }}
          >
            {item.tag}
          </span>
        </figcaption>
      </figure>
    );
  };

  return (
    <>
      <BrandMediaSection
        id="mockups"
        title="Direção visual & aplicações"
        subtitle={`Fotografia, peças digitais e presença ambiental de ${brand.name}.`}
      >
        <div className="space-y-6">
          {landscapeItems.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              {landscapeItems.map((item, idx) =>
                renderCard(item, hasLeadingSpan && idx === 0 ? "md:col-span-2" : "")
              )}
            </div>
          )}

          {portraitItems.length > 0 && (
            <div className={`grid ${portraitGridCols} gap-5 items-start`}>
              {portraitItems.map((item) => renderCard(item))}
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
              className={`fixed inset-0 bg-black/86 ${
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
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-[0.1em] text-white/60">
                    {renderedMockup.tag}
                  </span>
                  <div className="text-[18px] font-medium tracking-[-0.02em] truncate">
                    {renderedMockup.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestClose}
                  className="px-4 h-9 rounded-full border border-white/25 bg-white/10 text-[12px] font-medium text-white cursor-pointer hover:bg-white/20 transition-colors shrink-0"
                >
                  Fechar
                </button>
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeUrl}
                  alt={renderedMockup.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full max-h-[75vh] object-contain"
                />
              </div>
              {renderedMockup.description && (
                <p className="text-[13.5px] text-white/75">{renderedMockup.description}</p>
              )}
            </div>
          </div>
        );
      })()}
    </>
  );
}
