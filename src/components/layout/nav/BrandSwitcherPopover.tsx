"use client";

import React from "react";
import { NICHES } from "@/lib/brandmedia-data";

interface BrandSwitcherPopoverProps {
  nicheId: string;
  brandId: string;
  onSelectNiche: (nicheId: string) => void;
  onSelectBrand: (brandId: string) => void;
  onClose: () => void;
}

export function BrandSwitcherPopover({
  nicheId,
  brandId,
  onSelectNiche,
  onSelectBrand,
  onClose,
}: BrandSwitcherPopoverProps) {
  return (
    <div
      role="menu"
      aria-label="Selecionar marca de exemplo"
      className="absolute top-12 left-0 right-0 z-50 rounded-xl border p-2 space-y-2 origin-top-left bm-popover-in"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--rule-strong)",
        boxShadow: "var(--shadow-popover)",
      }}
    >
      <div
        className="text-[10.5px] font-medium px-2 pt-0.5 tracking-[0.01em]"
        style={{ color: "var(--muted)" }}
      >
        Nichos e marcas de exemplo
      </div>
      <div className="space-y-1">
        {NICHES.map((niche) => {
          const isCurrentNiche = niche.id === nicheId;
          return (
            <div key={niche.id} className="space-y-1">
              <button
                type="button"
                onClick={() => onSelectNiche(niche.id)}
                className="w-full text-left px-2 py-1.5 text-[11.5px] font-medium rounded-lg cursor-pointer flex items-center justify-between bm-state-transition hover:bg-[var(--surface-recessed)]"
                style={{
                  color: isCurrentNiche ? "var(--ink)" : "var(--ink-2)",
                  backgroundColor: isCurrentNiche ? "var(--surface-recessed)" : "transparent",
                }}
              >
                <span>{niche.label}</span>
                {isCurrentNiche && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: "var(--brand)" }}
                  />
                )}
              </button>

              {isCurrentNiche && (
                <div className="grid grid-cols-2 gap-1.5 px-1 pb-1">
                  {niche.brands.map((b) => {
                    const sel = b.id === brandId;
                    const primarySwatch = b.colors[0]?.hex ?? "#2B7DE9";
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectBrand(b.id);
                          onClose();
                        }}
                        className="h-7.5 px-2 text-[11px] font-medium rounded-lg btn-press cursor-pointer flex items-center gap-1.5 min-w-0 border"
                        style={{
                          background: sel ? "var(--grad)" : "var(--surface-2)",
                          borderColor: sel ? "rgba(255,255,255,0.22)" : "var(--rule)",
                          color: sel ? "#FFFFFF" : "var(--ink)",
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: sel ? "#FFFFFF" : primarySwatch,
                            opacity: sel ? 0.9 : 1,
                          }}
                        />
                        <span className="truncate tabular-nums">
                          {b.code} · {b.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
