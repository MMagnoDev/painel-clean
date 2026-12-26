"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getPortalChapters } from "@/lib/brandmedia-data";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { sanitizeSafeImageUrl } from "@/lib/security";
import type { BrandIdentity } from "@/domain/brand";
import type { PresentationSectionVisibility } from "@/domain/presentation";
import { BrandSymbol } from "@/components/brand/BrandMark";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { BrandSwitcherPopover } from "./nav/BrandSwitcherPopover";
import { PresentationDock } from "./nav/PresentationDock";

interface BrandMediaNavProps {
  nicheId: string;
  brandId: string;
  onSelectNiche: (nicheId: string) => void;
  onSelectBrand: (brandId: string) => void;
  activeBrand: BrandIdentity;
  visibility?: Partial<PresentationSectionVisibility>;
  clientCompanyName?: string;
  presentationId?: string;
  allowBrandSwitch?: boolean;
  onOpenLiveEditor?: () => void;
  liveEditorOpen?: boolean;
  themeMode: "light" | "dark";
  onToggleTheme: (mode: "light" | "dark") => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function BrandMediaNav({
  nicheId,
  brandId,
  onSelectNiche,
  onSelectBrand,
  activeBrand,
  visibility,
  clientCompanyName,
  presentationId,
  allowBrandSwitch = true,
  onOpenLiveEditor,
  liveEditorOpen = false,
  themeMode,
  onToggleTheme,
  sidebarCollapsed,
  onToggleSidebar,
  onNavigateSection,
}: BrandMediaNavProps) {
  const chapters = useMemo(
    () => getPortalChapters(activeBrand, visibility),
    [activeBrand, visibility]
  );
  const { expandedChapter, activeSubId, lockNavigation } = useScrollSpy({ chapters });

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    getSupabaseClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!active) return;
        setIsAuthenticated(Boolean(data.user));
      })
      .catch(() => {
        if (!active) return;
        setIsAuthenticated(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const switcherRef = useRef<HTMLDivElement>(null);

  const handleSelectItem = useCallback(
    (chapterId: string, sectionId: string) => {
      lockNavigation(chapterId, sectionId);
      setMobileOpen(false);
      onNavigateSection(sectionId);
    },
    [lockNavigation, onNavigateSection]
  );

  useEffect(() => {
    const isEditableTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const typing = isEditableTarget(e.target) || isEditableTarget(document.activeElement);

      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === "Escape") {
        setSwitcherOpen(false);
        setMobileOpen(false);
        if (sidebarCollapsed) {
          onToggleSidebar();
        }
        return;
      }

      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        onToggleSidebar();
        return;
      }

      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && chapters.length > 0) {
        const activeIdx = Math.max(
          0,
          chapters.findIndex((c) => c.id === expandedChapter)
        );
        const delta = e.key === "ArrowRight" ? 1 : -1;
        const targetIdx = Math.max(0, Math.min(chapters.length - 1, activeIdx + delta));
        const targetChap = chapters[targetIdx];
        if (targetChap && targetIdx !== activeIdx) {
          e.preventDefault();
          handleSelectItem(targetChap.id, targetChap.subItems[0]?.id ?? "capa");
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
  }, [chapters, expandedChapter, handleSelectItem, sidebarCollapsed, onToggleSidebar]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subItems.some((s) => s.label.toLowerCase().includes(q))
    );
  }, [chapters, searchQuery]);

  const SidebarBody = (
    <div className="flex flex-col h-full justify-between select-none">
      <div>
        {/* Header: Brand Tile + Popover Trigger + Expand Presentation Button */}
        <div
          ref={switcherRef}
          className="relative flex items-center justify-between gap-2 mb-4 px-0.5"
        >
          {allowBrandSwitch ? (
            <button
              type="button"
              onClick={() => setSwitcherOpen((v) => !v)}
              aria-expanded={switcherOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 text-left cursor-pointer btn-press rounded-[11px] p-1 -m-1 hover:bg-[var(--surface-recessed)] min-w-0 flex-1"
            >
              <div
                className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "#0B0C0F",
                  boxShadow:
                    "inset 0 0 0 1px rgba(255,255,255,0.12), inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 6px rgba(0,0,0,0.22)",
                }}
              >
                <BrandSymbol brand={activeBrand} variant="on-brand" size={19} />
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
                    className="shrink-0 transition-transform duration-180 ease-[var(--ease-out)]"
                    style={{
                      color: "var(--muted)",
                      transform: switcherOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    <path
                      d="M3 4.5L6 7.5L9 4.5"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div
                  className="text-[11px] leading-tight mt-0.5 truncate"
                  style={{ color: "var(--muted)" }}
                >
                  {clientCompanyName ? `Cliente · ${clientCompanyName}` : "Brand guidelines v1.0"}
                </div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-2.5 text-left min-w-0 flex-1">
              <div
                className="w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "#0B0C0F",
                  boxShadow:
                    "inset 0 0 0 1px rgba(255,255,255,0.12), inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 6px rgba(0,0,0,0.22)",
                }}
              >
                <BrandSymbol brand={activeBrand} variant="on-brand" size={19} />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[13.5px] font-semibold leading-tight tracking-[-0.015em] truncate"
                  style={{ color: "var(--ink)" }}
                >
                  {activeBrand.name}
                </div>
                <div
                  className="text-[11px] leading-tight mt-0.5 truncate"
                  style={{ color: "var(--muted)" }}
                >
                  {clientCompanyName ? `Cliente · ${clientCompanyName}` : "Apresentação comercial"}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleSidebar}
            title="Modo apresentação em tela cheia (F)"
            aria-label="Expandir apresentação em tela cheia"
            className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)] hover:text-[var(--ink)] shrink-0"
            style={{ color: "var(--muted)" }}
          >
            <svg width="13.5" height="13.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 2.5H13.5V6M13.5 2.5L9.5 6.5M6 13.5H2.5V10M2.5 13.5L6.5 9.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {allowBrandSwitch && switcherOpen && (
            <BrandSwitcherPopover
              nicheId={nicheId}
              brandId={brandId}
              onSelectNiche={onSelectNiche}
              onSelectBrand={onSelectBrand}
              onClose={() => setSwitcherOpen(false)}
            />
          )}
        </div>

        {/* Recessed Studio Search Input */}
        <div className="relative mb-4">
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
            <path
              d="M10.5 10.5L13.5 13.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar capítulo"
            aria-label="Buscar capítulos"
            className="w-full h-[34px] pl-8.5 pr-8 text-[12px] rounded-[10px] border border-transparent transition-[background-color,border-color,box-shadow] duration-180 ease-[var(--ease-out)] focus:outline-none focus:bg-[var(--surface)] focus:border-[var(--rule-strong)]"
            style={{
              backgroundColor: "var(--surface-recessed)",
              color: "var(--ink)",
            }}
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md inline-flex items-center justify-center cursor-pointer hover:bg-[var(--surface-recessed)]"
              style={{ color: "var(--muted)" }}
            >
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="M3 3L9 9M9 3L3 9"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="bm-kbd absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
            >
              /
            </span>
          )}
        </div>

        {/* Chapters List */}
        <nav aria-label="Capítulos" className="flex flex-col gap-0.5">
          {filteredChapters.length === 0 ? (
            <div
              className="px-2.5 py-6 text-center text-[12px]"
              style={{ color: "var(--muted)" }}
            >
              Nenhum capítulo encontrado
            </div>
          ) : (
            filteredChapters.map((chapter) => {
              const isExpanded = expandedChapter === chapter.id || searchQuery.trim().length > 0;
              const firstSub = chapter.subItems[0]?.id ?? "capa";
              return (
                <div key={chapter.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectItem(chapter.id, firstSub)}
                    aria-current={isExpanded ? "location" : undefined}
                    className={`group w-full flex items-center justify-between gap-2 px-2 py-1.5 text-left rounded-[10px] cursor-pointer bm-state-transition ${
                      isExpanded ? "" : "hover:bg-[var(--surface-recessed)]"
                    }`}
                    style={{
                      backgroundColor: isExpanded ? "var(--surface-active)" : undefined,
                      boxShadow: isExpanded ? "var(--shadow-subtle)" : "none",
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-6 h-6 rounded-[6px] shrink-0 relative overflow-hidden transition-transform duration-180 ease-[var(--ease-out)] group-hover:scale-[1.05]"
                        style={{
                          background: chapter.thumbGrad,
                          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14), 0 1px 2px rgba(0,0,0,0.12)",
                        }}
                      >
                        {(() => {
                          const safeThumb = chapter.thumbImage
                            ? sanitizeSafeImageUrl(chapter.thumbImage)
                            : null;
                          if (safeThumb) {
                            return (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={safeThumb}
                                alt=""
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                            );
                          }
                          return (
                            <span
                              className="absolute inset-0"
                              style={{
                                background:
                                  "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.38), transparent 65%)",
                              }}
                            />
                          );
                        })()}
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
                      style={{
                        color: isExpanded ? "var(--ink-2)" : "var(--muted)",
                        opacity: isExpanded ? 0.85 : 0.65,
                      }}
                    >
                      {chapter.count}
                    </span>
                  </button>

                  {isExpanded && chapter.subItems.length > 0 && (
                    <div
                      className="ml-[19px] pl-3.5 my-1.5 flex flex-col gap-0.5 border-l"
                      style={{ borderColor: "var(--rule-strong)" }}
                    >
                      {chapter.subItems.map((sub) => {
                        const subActive = activeSubId === sub.id;
                        return (
                          <button
                            key={`${chapter.id}-${sub.id}-${sub.label}`}
                            type="button"
                            onClick={() => handleSelectItem(chapter.id, sub.id)}
                            aria-current={subActive ? "step" : undefined}
                            className="text-left text-[11.5px] py-1.5 px-2 rounded-[7px] cursor-pointer btn-press flex items-center justify-between gap-2 hover:text-[var(--ink)] hover:bg-[var(--surface-recessed)]"
                            style={{
                              color: subActive ? "var(--ink)" : "var(--muted)",
                              fontWeight: subActive ? 500 : 400,
                              backgroundColor: subActive ? "var(--surface-recessed)" : undefined,
                            }}
                          >
                            <span className="truncate">{sub.label}</span>
                            {subActive && (
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full shrink-0"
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
            })
          )}
        </nav>
      </div>

      {/* Bottom: Quick Nav (authenticated) + Segmented Theme Switch + Studio Meta */}
      <div
        className="pt-3.5 mt-5 border-t space-y-2.5"
        style={{ borderColor: "var(--rule)" }}
      >
        {isAuthenticated && (
          <div className={presentationId ? "grid grid-cols-2 gap-1.5" : "flex"}>
            <Link
              href="/dashboard"
              className="btn-bm-secondary flex-1 h-8 px-3"
            >
              Painel
            </Link>
            {presentationId &&
              (onOpenLiveEditor ? (
                <button
                  type="button"
                  onClick={onOpenLiveEditor}
                  className="btn-bm-dark flex-1 h-8 px-3 cursor-pointer"
                >
                  {liveEditorOpen ? "Fechar edição" : "Editar"}
                </button>
              ) : (
                <Link
                  href={`/editor/${presentationId}`}
                  className="btn-bm-dark flex-1 h-8 px-3"
                >
                  Editar
                </Link>
              ))}
          </div>
        )}

        <div
          role="group"
          aria-label="Tema da interface"
          className="grid grid-cols-2 p-[3px] rounded-[10px]"
          style={{
            backgroundColor: "var(--surface-recessed)",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.04)",
          }}
        >
          <button
            type="button"
            onClick={() => onToggleTheme("light")}
            aria-pressed={themeMode === "light"}
            className="h-7 text-[11.5px] font-medium rounded-[7px] flex items-center justify-center gap-1.5 cursor-pointer bm-state-transition"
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
            aria-pressed={themeMode === "dark"}
            className="h-7 text-[11.5px] font-medium rounded-[7px] flex items-center justify-center gap-1.5 cursor-pointer bm-state-transition"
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
          className="flex items-center justify-between px-1 text-[10.5px] tabular-nums"
          style={{ color: "var(--muted)" }}
        >
          <span className="truncate">{activeBrand.name} · v1.0</span>
          <span className="shrink-0">Dez 2026</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Translucent Header */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-50 border-b px-4 h-14 flex items-center justify-between"
        style={{
          backgroundColor: "var(--surface-glass)",
          borderColor: "var(--rule)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-7 h-7 rounded-[7px] flex items-center justify-center shrink-0"
            style={{
              backgroundColor: "#0B0C0F",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
            }}
          >
            <BrandSymbol brand={activeBrand} variant="on-brand" size={15} />
          </div>
          <span className="text-[13.5px] font-semibold tracking-[-0.015em] truncate" style={{ color: "var(--ink)" }}>
            {activeBrand.name}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu de capítulos"}
          className="px-3 h-8 text-[12px] font-medium rounded-lg inline-flex items-center gap-1.5 btn-press cursor-pointer border"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            color: "var(--ink)",
          }}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            {mobileOpen ? (
              <path
                d="M4 4L12 12M12 4L4 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M2.5 5H13.5M2.5 11H13.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}
          </svg>
          <span>{mobileOpen ? "Fechar" : "Menu"}</span>
        </button>
      </header>

      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 top-14 z-40 p-4 overflow-y-auto cm-backdrop-in"
          style={{ backgroundColor: "var(--sidebar-bg)" }}
        >
          {SidebarBody}
        </div>
      )}

      {/* Desktop Fixed Left Sidebar */}
      <aside
        aria-label="Navegação lateral"
        className="hidden lg:block fixed top-0 left-0 bottom-0 z-40 px-3.5 py-4 overflow-y-auto transition-[transform,opacity] duration-220"
        style={{
          width: "var(--sidebar-width)",
          backgroundColor: "var(--sidebar-bg)",
          transform: sidebarCollapsed ? "translateX(-100%)" : "translateX(0)",
          opacity: sidebarCollapsed ? 0 : 1,
          pointerEvents: sidebarCollapsed ? "none" : "auto",
          transitionTimingFunction: "var(--ease-drawer)",
        }}
      >
        {SidebarBody}
      </aside>

      {/* Floating Bottom-Center Chapter Dock Pill when collapsed */}
      {sidebarCollapsed && (
        <PresentationDock
          activeBrand={activeBrand}
          chapters={chapters}
          expandedChapter={expandedChapter}
          themeMode={themeMode}
          onToggleTheme={onToggleTheme}
          onToggleSidebar={onToggleSidebar}
          onSelectItem={handleSelectItem}
        />
      )}
    </>
  );
}
