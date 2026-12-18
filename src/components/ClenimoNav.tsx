"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ClenimoBrand, getPortalChapters, NICHES } from "@/lib/clenimo-data";
import { BrandSymbol } from "./BrandMark";

interface ClenimoNavProps {
  nicheId: string;
  brandId: string;
  onSelectNiche: (nicheId: string) => void;
  onSelectBrand: (brandId: string) => void;
  activeBrand: ClenimoBrand;
  themeMode: "light" | "dark";
  onToggleTheme: (mode: "light" | "dark") => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function ClenimoNav({
  nicheId,
  brandId,
  onSelectNiche,
  onSelectBrand,
  activeBrand,
  themeMode,
  onToggleTheme,
  sidebarCollapsed,
  onToggleSidebar,
  onNavigateSection,
}: ClenimoNavProps) {
  const chapters = useMemo(() => getPortalChapters(activeBrand), [activeBrand]);
  const [expandedChapter, setExpandedChapter] = useState<string>("introducao");
  const [activeSubId, setActiveSubId] = useState<string>("capa");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const switcherRef = useRef<HTMLDivElement>(null);
  const manualLockUntilRef = useRef<number>(0);

  const currentNiche = NICHES.find((n) => n.id === nicheId) ?? NICHES[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setSwitcherOpen(false);
        if (sidebarCollapsed) {
          onToggleSidebar();
        }
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [sidebarCollapsed, onToggleSidebar]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subItems.some((s) => s.label.toLowerCase().includes(q))
    );
  }, [chapters, searchQuery]);

  useEffect(() => {
    // Ordered list of all (chapterId, sectionId) matching exact top-to-bottom DOM flow
    const orderedItems = chapters.flatMap((c) =>
      c.subItems.map((s) => ({ chapterId: c.id, sectionId: s.id }))
    );
    if (orderedItems.length === 0) return;

    let rafId = 0;

    const syncActiveSection = () => {
      rafId = 0;
      if (Date.now() < manualLockUntilRef.current) return;

      const docEl = document.documentElement;
      const atBottom =
        window.innerHeight + window.scrollY >= docEl.scrollHeight - 40;

      if (atBottom) {
        const last = orderedItems[orderedItems.length - 1];
        setActiveSubId(last.sectionId);
        setExpandedChapter(last.chapterId);
        return;
      }

      const triggerLine = window.innerHeight * 0.32;
      let current = orderedItems[0];

      for (let i = 0; i < orderedItems.length; i++) {
        const item = orderedItems[i];
        const el = document.getElementById(item.sectionId);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= triggerLine) {
          current = item;
        } else {
          break;
        }
      }

      setActiveSubId(current.sectionId);
      setExpandedChapter(current.chapterId);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(syncActiveSection);
      }
    };

    syncActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters]);

  const handleSelectItem = (chapterId: string, sectionId: string) => {
    manualLockUntilRef.current = Date.now() + 700;
    setExpandedChapter(chapterId);
    setActiveSubId(sectionId);
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  const SidebarBody = (
    <div className="flex flex-col h-full justify-between select-none">
      <div>
        {/* Header: Brand Tile + Popover Trigger + Expand Presentation Button */}
        <div ref={switcherRef} className="relative flex items-center justify-between gap-2 mb-3.5 px-0.5">
          <button
            type="button"
            onClick={() => setSwitcherOpen((v) => !v)}
            aria-expanded={switcherOpen}
            className="flex items-center gap-2.5 text-left cursor-pointer btn-press rounded-lg p-1 -m-1 hover:bg-[var(--surface-recessed)] min-w-0"
          >
            <div
              className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "#0B0C0F",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12), 0 1px 2px rgba(0,0,0,0.16)",
              }}
            >
              <BrandSymbol brand={activeBrand} variant="on-brand" size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span
                  className="text-[13.5px] font-semibold leading-tight tracking-[-0.015em] truncate"
                  style={{ color: "var(--ink)" }}
                >
                  {activeBrand.name}
                </span>
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 transition-transform duration-150"
                  style={{
                    color: "var(--muted)",
                    transform: switcherOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                >
                  <path
                    d="M3 4.5L6 7.5L9 4.5"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="text-[11px] leading-tight mt-0.5 truncate" style={{ color: "var(--muted)" }}>
                Brand guidelines v1.0
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleSidebar}
            title="Expandir apresentação"
            aria-label="Expandir apresentação em tela cheia"
            className="w-7 h-7 rounded-lg flex items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)] hover:text-[var(--ink)] shrink-0"
            style={{ color: "var(--muted)" }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 2.5H13.5V6M13.5 2.5L9.5 6.5M6 13.5H2.5V10M2.5 13.5L6.5 9.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Popover elegante para trocar Nicho & Marca (01 / 02) */}
          {switcherOpen && (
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
                                  setSwitcherOpen(false);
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
          )}
        </div>

        {/* Soft Recessed Search Input (identico à referência) */}
        <div className="relative mb-3.5">
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--muted)" }}
          >
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.5 10.5L13.5 13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar"
            aria-label="Buscar capítulos"
            className="w-full h-[34px] pl-8 pr-7 text-[12px] rounded-[10px] border-0"
            style={{
              backgroundColor: "var(--surface-recessed)",
              color: "var(--ink)",
            }}
          />
          {!searchQuery && (
            <span
              aria-hidden="true"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium pointer-events-none"
              style={{ color: "var(--muted)", opacity: 0.7 }}
            >
              /
            </span>
          )}
        </div>

        {/* Chapters List (Row ativa branca flutuante + subitens abaixo com fio vertical) */}
        <nav aria-label="Capítulos" className="flex flex-col gap-0.5">
          {filteredChapters.map((chapter) => {
            const isExpanded = expandedChapter === chapter.id || searchQuery.trim().length > 0;
            const firstSub = chapter.subItems[0]?.id ?? "capa";
            return (
              <div key={chapter.id}>
                <button
                  type="button"
                  onClick={() => handleSelectItem(chapter.id, firstSub)}
                  className={`group w-full flex items-center justify-between gap-2 px-2 py-1.5 text-left rounded-[10px] cursor-pointer btn-press transition-colors duration-150 ${
                    isExpanded ? "" : "hover:bg-[var(--surface-recessed)]"
                  }`}
                  style={{
                    backgroundColor: isExpanded ? "var(--surface-active)" : undefined,
                    boxShadow: isExpanded ? "var(--shadow-subtle)" : "none",
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-6 h-6 rounded-[6px] shrink-0 relative overflow-hidden transition-transform duration-200 group-hover:scale-[1.07]"
                      style={{
                        background: chapter.thumbGrad,
                        boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)",
                      }}
                    >
                      <span
                        className="absolute inset-0"
                        style={{
                          background:
                            "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.38), transparent 65%)",
                        }}
                      />
                    </span>
                    <span
                      className="text-[12.5px] truncate tracking-[-0.01em]"
                      style={{
                        color: isExpanded ? "var(--ink)" : "var(--ink-2)",
                        fontWeight: isExpanded ? 600 : 500,
                      }}
                    >
                      {chapter.title}
                    </span>
                  </div>
                  <span
                    className="text-[11px] tabular-nums pr-0.5"
                    style={{ color: "var(--muted)", opacity: 0.65 }}
                  >
                    {chapter.count}
                  </span>
                </button>

                {isExpanded && chapter.subItems.length > 0 && (
                  <div
                    className="ml-[19px] pl-[17px] my-1.5 flex flex-col gap-0.5 border-l"
                    style={{ borderColor: "var(--rule-strong)" }}
                  >
                    {chapter.subItems.map((sub) => {
                      const subActive = activeSubId === sub.id;
                      return (
                        <button
                          key={`${chapter.id}-${sub.id}-${sub.label}`}
                          type="button"
                          onClick={() => handleSelectItem(chapter.id, sub.id)}
                          className="text-left text-[11.5px] py-1 px-1.5 rounded-md cursor-pointer btn-press flex items-center justify-between transition-[color,transform,background-color] duration-150 hover:text-[var(--ink)] hover:translate-x-[2px] hover:bg-[var(--surface-recessed)]"
                          style={{
                            color: subActive ? "var(--ink)" : "var(--muted)",
                            fontWeight: subActive ? 500 : 400,
                          }}
                        >
                          <span>{sub.label}</span>
                          {subActive && (
                            <span
                              className="w-1 h-1 rounded-full shrink-0"
                              style={{ backgroundColor: "var(--brand)" }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Recessed Light/Dark Segmented Switch + Clean Footer */}
      <div className="pt-3 mt-4 space-y-2.5">
        <div
          className="grid grid-cols-2 p-[3px] rounded-[10px]"
          style={{ backgroundColor: "var(--surface-recessed)" }}
        >
          <button
            type="button"
            onClick={() => onToggleTheme("light")}
            className="h-7 text-[11.5px] font-medium rounded-[7px] flex items-center justify-center gap-1.5 cursor-pointer btn-press"
            style={{
              backgroundColor: themeMode === "light" ? "var(--surface)" : "transparent",
              color: themeMode === "light" ? "var(--ink)" : "var(--muted)",
              boxShadow: themeMode === "light" ? "var(--shadow-subtle)" : "none",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="2.8" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
            <span>Light</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleTheme("dark")}
            className="h-7 text-[11.5px] font-medium rounded-[7px] flex items-center justify-center gap-1.5 cursor-pointer btn-press"
            style={{
              backgroundColor: themeMode === "dark" ? "var(--surface)" : "transparent",
              color: themeMode === "dark" ? "var(--ink)" : "var(--muted)",
              boxShadow: themeMode === "dark" ? "var(--shadow-subtle)" : "none",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M13.5 9.8A5.5 5.5 0 0 1 6.2 2.5a5.5 5.5 0 1 0 7.3 7.3Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
            <span>Dark</span>
          </button>
        </div>

        <div
          className="flex items-center justify-between px-1 text-[10.5px]"
          style={{ color: "var(--muted)" }}
        >
          <span>{activeBrand.name} · v1.0</span>
          <span>Dez 2026</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-md px-4 h-14 flex items-center justify-between"
        style={{
          backgroundColor: "color-mix(in srgb, var(--shell-bg) 90%, transparent)",
          borderColor: "var(--rule)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center"
            style={{ backgroundColor: "#0B0C0F" }}
          >
            <BrandSymbol brand={activeBrand} variant="on-brand" size={16} />
          </div>
          <span className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
            {activeBrand.name}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="px-3 h-8 text-xs font-medium rounded-lg btn-press cursor-pointer"
          style={{
            backgroundColor: "var(--surface-recessed)",
            color: "var(--ink)",
          }}
        >
          {mobileOpen ? "Fechar" : "Menu"}
        </button>
      </header>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 top-14 z-40 p-4 overflow-y-auto"
          style={{ backgroundColor: "var(--sidebar-bg)" }}
        >
          {SidebarBody}
        </div>
      )}

      {/* Desktop Fixed Left Sidebar */}
      <aside
        aria-label="Navegação lateral"
        className="hidden lg:block fixed top-0 left-0 bottom-0 z-40 px-3.5 py-4 overflow-y-auto transition-all duration-300"
        style={{
          width: "var(--sidebar-width)",
          backgroundColor: "var(--sidebar-bg)",
          transform: sidebarCollapsed ? "translateX(-100%)" : "translateX(0)",
          opacity: sidebarCollapsed ? 0 : 1,
          pointerEvents: sidebarCollapsed ? "none" : "auto",
          transitionTimingFunction: "var(--ease)",
        }}
      >
        {SidebarBody}
      </aside>

      {/* Floating Bottom-Center Chapter Dock Pill when collapsed (exact match to Orbelo Reel!) */}
      {sidebarCollapsed && (() => {
        const activeIdx = Math.max(
          0,
          chapters.findIndex((c) => c.id === expandedChapter)
        );
        const currentChap = chapters[activeIdx] ?? chapters[0];
        const prevChap = chapters[(activeIdx - 1 + chapters.length) % chapters.length];
        const nextChap = chapters[(activeIdx + 1) % chapters.length];

        return (
          <div
            className="hidden lg:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-50 items-center gap-1 p-1 rounded-full border backdrop-blur-md"
            style={{
              backgroundColor: "color-mix(in srgb, var(--surface) 92%, transparent)",
              borderColor: "var(--rule-strong)",
              boxShadow: "var(--shadow-popover)",
            }}
          >
            <button
              type="button"
              onClick={() => handleSelectItem(prevChap.id, prevChap.subItems[0]?.id ?? "capa")}
              aria-label="Capítulo anterior"
              className="w-7 h-7 rounded-full flex items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)]"
              style={{ color: "var(--muted)" }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M7.5 3L4.5 6L7.5 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <button
              type="button"
              onClick={onToggleSidebar}
              title="Restaurar barra lateral"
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
              onClick={onToggleSidebar}
              title="Sair da tela cheia (Esc)"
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
                    <path d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                  </>
                )}
              </svg>
            </button>

            <button
              type="button"
              onClick={() => handleSelectItem(nextChap.id, nextChap.subItems[0]?.id ?? "capa")}
              aria-label="Próximo capítulo"
              className="w-7 h-7 rounded-full flex items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)]"
              style={{ color: "var(--muted)" }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M4.5 3L7.5 6L4.5 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        );
      })()}
    </>
  );
}
