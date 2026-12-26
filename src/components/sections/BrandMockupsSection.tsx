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

  const indexMap = new Map(mockups.map((m, i) => [m.id, i + 1]));

  const renderCard = (item: BrandMockupItem, wrapperClass = "") => {
    const safeUrl = sanitizeSafeImageUrl(item.imageUrl);
    if (!safeUrl) return null;
    const plateNum = String(indexMap.get(item.id) ?? 1).padStart(2, "0");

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
        className={`group cursor-pointer flex flex-col focus-visible:outline-none ${wrapperClass}`}
      >
        {/* Uncropped architectural mockup plate (strictly preserves native aspect ratio) */}
        <div
          className="relative rounded-2xl overflow-hidden border transition-[border-color,box-shadow,transform] duration-400 ease-[var(--ease-out)] group-hover:-translate-y-0.5"
          style={{
            backgroundColor: "var(--surface-2)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={(el) => recordOrientation(item.id, el)}
            onLoad={(e) => recordOrientation(item.id, e.currentTarget)}
            src={safeUrl}
            alt={`${item.title} (${brand.name})`}
            loading="lazy"
            className="w-full h-auto block transition-transform duration-600 ease-[var(--ease-out)] group-hover:scale-[1.018]"
          />

          {/* Discreet gallery expand affordance on hover */}
          <span
            aria-hidden="true"
            className="hidden sm:inline-flex items-center gap-1.5 absolute top-3 right-3 px-2.5 h-7 rounded-full text-[11px] font-medium text-white backdrop-blur-md border border-white/15 bg-black/50 opacity-0 translate-y-1 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none"
          >
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
              <path d="M10 2.5H13.5V6M13.5 2.5L9.5 6.5M6 13.5H2.5V10M2.5 13.5L6.5 9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Ampliar
          </span>
        </div>

        <figcaption className="pt-3 px-0.5 flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <span
              className="text-[11px] font-medium tabular-nums shrink-0"
              style={{ color: "var(--muted)" }}
            >
              {plateNum}
            </span>
            <span
              className="text-[13.5px] font-medium tracking-[-0.015em] leading-snug truncate"
              style={{ color: "var(--ink)" }}
            >
              {item.title}
            </span>
          </div>
          <span
            className="text-[10.5px] uppercase tracking-[0.08em] shrink-0"
            style={{ color: "var(--muted)" }}
          >
            {item.tag}
          </span>
        </figcaption>
      </figure>
    );
  };

  const activeIdx = renderedMockup
    ? mockups.findIndex((m) => m.id === renderedMockup.id)
    : -1;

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

      {/* Studio Gallery Lightbox Modal */}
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
              className={`fixed inset-0 bg-black/86 backdrop-blur-xl ${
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
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-white/60">
                    {activeIdx >= 0 && (
                      <span className="tabular-nums">
                        {String(activeIdx + 1).padStart(2, "0")} / {String(mockups.length).padStart(2, "0")}
                      </span>
                    )}
                    <span className="opacity-45">·</span>
                    <span>{renderedMockup.tag}</span>
                  </div>
                  <div className="text-[18px] font-medium tracking-[-0.02em] truncate mt-0.5">
                    {renderedMockup.title}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {mockups.length > 1 && (
                    <div className="hidden sm:inline-flex items-center gap-1 mr-1">
                      <button
                        type="button"
                        onClick={() => stepMockup(-1)}
                        aria-label="Aplicação anterior"
                        className="w-9 h-9 rounded-full border border-white/20 bg-white/10 text-white flex items-center justify-center cursor-pointer transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.95]"
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => stepMockup(1)}
                        aria-label="Próxima aplicação"
                        className="w-9 h-9 rounded-full border border-white/20 bg-white/10 text-white flex items-center justify-center cursor-pointer transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.95]"
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={requestClose}
                    className="px-4 h-9 rounded-full border border-white/20 bg-white/10 text-[12px] font-medium text-white inline-flex items-center gap-2 cursor-pointer transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.97]"
                  >
                    <span>Fechar</span>
                    <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded bg-white/15 text-white/75 font-mono">
                      ESC
                    </span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden border border-white/14 bg-black/90">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={renderedMockup.id}
                  src={safeUrl}
                  alt={renderedMockup.title}
                  className="w-full max-h-[74vh] object-contain cm-panel-swap"
                />
              </div>

              {renderedMockup.description && (
                <p className="text-[13.5px] leading-[1.55] text-white/75 max-w-3xl">
                  {renderedMockup.description}
                </p>
              )}
            </div>
          </div>
        );
      })()}
    </>
  );
}
