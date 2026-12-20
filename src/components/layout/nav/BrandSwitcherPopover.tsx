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
      className="absolute top-12 left-0 right-0 z-50 rounded-xl p-2.5 space-y-2.5 origin-top-left"
      style={{
        backgroundColor: "var(--surface)",
        boxShadow: "var(--shadow-popover)",
      }}
    >
      <div className="text-[10.5px] font-medium px-1" style={{ color: "var(--muted)" }}>
        Trocar nicho e marca de exemplo
      </div>
      <div className="space-y-1">
        {NICHES.map((niche) => {
          const isCurrentNiche = niche.id === nicheId;
          return (
            <div key={niche.id} className="space-y-1">
              <button
                type="button"
                onClick={() => onSelectNiche(niche.id)}
                className="w-full text-left px-2 py-1 text-[11px] font-medium rounded-md cursor-pointer flex items-center justify-between"
                style={{
                  color: isCurrentNiche ? "var(--ink)" : "var(--muted)",
                  backgroundColor: isCurrentNiche ? "var(--surface-recessed)" : "transparent",
                }}
              >
                <span>{niche.label}</span>
                {isCurrentNiche && (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: "var(--brand)" }}
                  />
                )}
              </button>

              {isCurrentNiche && (
                <div className="grid grid-cols-2 gap-1 pl-1">
                  {niche.brands.map((b) => {
                    const sel = b.id === brandId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          onSelectBrand(b.id);
                          onClose();
                        }}
                        className="h-7 px-2 text-[11px] font-medium rounded-md btn-press cursor-pointer truncate"
                        style={{
                          background: sel ? "var(--grad)" : "var(--surface-2)",
                          color: sel ? "#FFFFFF" : "var(--ink-2)",
                        }}
                      >
                        {b.code} · {b.name}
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
