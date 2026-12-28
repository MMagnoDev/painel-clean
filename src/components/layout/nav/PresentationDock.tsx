"use client";

import React from "react";
import type { BrandIdentity } from "@/domain/brand";
import type { ChapterItem } from "@/domain/presentation";

interface PresentationDockProps {
  visible: boolean;
  activeBrand: BrandIdentity;
  chapters: ChapterItem[];
  expandedChapter: string;
  themeMode: "light" | "dark";
  onToggleTheme: (mode: "light" | "dark") => void;
  onToggleSidebar: () => void;
  onSelectItem: (chapterId: string, sectionId: string) => void;
}

export function PresentationDock({
  visible,
  activeBrand,
  chapters,
  expandedChapter,
  themeMode,
  onToggleTheme,
  onToggleSidebar,
  onSelectItem,
}: PresentationDockProps) {
  if (chapters.length === 0) return null;

  const activeIdx = Math.max(
    0,
    chapters.findIndex((c) => c.id === expandedChapter)
  );
  const currentChap = chapters[activeIdx] ?? chapters[0];
  const prevChap = chapters[(activeIdx - 1 + chapters.length) % chapters.length];
  const nextChap = chapters[(activeIdx + 1) % chapters.length];

  return (
    <div
      aria-hidden={!visible}
      className="hidden lg:flex fixed bottom-5 left-1/2 z-50 items-center gap-1 p-1 rounded-full border presentation-dock-transition"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--rule-strong)",
        boxShadow: "var(--shadow-popover)",
        transform: visible
          ? "translate3d(-50%, 0, 0) scale(1)"
          : "translate3d(-50%, 24px, 0) scale(0.96)",
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? "auto" : "none",
        transition: visible
          ? "transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, opacity 380ms cubic-bezier(0.22, 1, 0.36, 1) 120ms"
          : "transform 280ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, opacity 220ms cubic-bezier(0.4, 0, 0.2, 1) 0ms",
      }}
    >
      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={() => onSelectItem(prevChap.id, prevChap.subItems[0]?.id ?? "capa")}
        aria-label="Capítulo anterior (←)"
        title="Capítulo anterior (←)"
        className="w-7 h-7 rounded-full flex items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)]"
        style={{ color: "var(--muted)" }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path
            d="M7.5 3L4.5 6L7.5 9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={onToggleSidebar}
        title="Restaurar barra lateral (F)"
        className="flex items-center gap-2 px-2.5 h-7 rounded-full cursor-pointer btn-press hover:bg-[var(--surface-recessed)]"
      >
        <span
          className="w-4 h-4 rounded-[4px] shrink-0"
          style={{ background: currentChap.thumbGrad }}
        />
        <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
          {activeBrand.name}
        </span>
        <span className="text-[11px]" style={{ color: "var(--muted)", opacity: 0.5 }}>
          /
        </span>
        <span className="text-[11.5px] font-semibold" style={{ color: "var(--ink)" }}>
          {currentChap.title}
        </span>
      </button>

      <span className="w-px h-3.5 mx-0.5" style={{ backgroundColor: "var(--rule-strong)" }} />

      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={onToggleSidebar}
        title="Sair da tela cheia (Esc ou F)"
        aria-label="Sair da tela cheia e mostrar menu lateral"
        className="w-7 h-7 rounded-full flex items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)] hover:text-[var(--ink)]"
        style={{ color: "var(--muted)" }}
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M6 2.5V6H2.5M2.5 2.5L6 6M10 13.5V10H13.5M13.5 13.5L10 10"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={() => onToggleTheme(themeMode === "light" ? "dark" : "light")}
        title="Alternar tema"
        aria-label="Alternar tema claro/escuro"
        className="w-7 h-7 rounded-full flex items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)]"
        style={{ color: "var(--muted)" }}
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          {themeMode === "light" ? (
            <path
              d="M13.5 9.8A5.5 5.5 0 0 1 6.2 2.5a5.5 5.5 0 1 0 7.3 7.3Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          ) : (
            <>
              <circle cx="8" cy="8" r="2.8" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      </button>

      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={() => onSelectItem(nextChap.id, nextChap.subItems[0]?.id ?? "capa")}
        aria-label="Próximo capítulo (→)"
        title="Próximo capítulo (→)"
        className="w-7 h-7 rounded-full flex items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)]"
        style={{ color: "var(--muted)" }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path
            d="M4.5 3L7.5 6L4.5 9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
