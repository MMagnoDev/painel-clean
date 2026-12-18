"use client";

import React, { useEffect, useState } from "react";
import { BRAND_SECTIONS } from "@/lib/brand-data";
import { KantoSymbol } from "./KantoLogo";

export function SidebarNav() {
  const [activeId, setActiveId] = useState<string>(BRAND_SECTIONS[0].id);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const elements = BRAND_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.05, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (!target) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
  };

  const activeSection = BRAND_SECTIONS.find((s) => s.id === activeId) ?? BRAND_SECTIONS[0];

  return (
    <>
      {/* Mobile top bar */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-50 border-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--color-paper) 92%, transparent)",
          borderColor: "var(--color-rule)",
        }}
      >
        <div className="flex items-center justify-between px-4 h-14">
          <button
            type="button"
            onClick={() => scrollToSection("capa")}
            className="flex items-center gap-2.5 btn-press cursor-pointer"
            style={{ color: "var(--color-ink)" }}
          >
            <KantoSymbol size={22} />
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "var(--text-lg)",
                letterSpacing: "var(--tracking-display)",
              }}
            >
              kanto.
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="flex items-center gap-2 px-3 py-1.5 text-sm border btn-press cursor-pointer"
            style={{
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-sm)",
              color: "var(--color-ink)",
              backgroundColor: "var(--color-paper-hi)",
            }}
          >
            <span className="tabular-nums" style={{ color: "var(--color-muted)" }}>
              {activeSection.number}
            </span>
            <span>{activeSection.label}</span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d={mobileOpen ? "M3 9L7 5L11 9" : "M3 5L7 9L11 5"}
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
              />
            </svg>
          </button>
        </div>

        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Seções do portal"
            className="border-t max-h-[70vh] overflow-y-auto px-4 py-3 grid grid-cols-2 gap-1"
            style={{
              backgroundColor: "var(--color-paper-hi)",
              borderColor: "var(--color-rule)",
            }}
          >
            {BRAND_SECTIONS.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="flex items-center gap-2 px-2.5 py-2 text-left text-sm btn-press cursor-pointer"
                  style={{
                    borderRadius: "var(--radius-sm)",
                    backgroundColor: isActive ? "var(--color-paper-2)" : "transparent",
                    color: isActive ? "var(--color-ink)" : "var(--color-ink-2)",
                    fontWeight: isActive ? "var(--weight-medium)" : "var(--weight-regular)",
                  }}
                >
                  <span
                    className="tabular-nums text-xs"
                    style={{ color: isActive ? "var(--color-accent)" : "var(--color-muted)" }}
                  >
                    {item.number}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Desktop fixed left sidebar */}
      <aside
        aria-label="Navegação de diretrizes"
        className="hidden lg:flex fixed top-0 left-0 bottom-0 z-40 flex-col justify-between border-r px-6 py-8"
        style={{
          width: "var(--sidebar-width)",
          backgroundColor: "var(--color-paper)",
          borderColor: "var(--color-rule)",
        }}
      >
        <div>
          <button
            type="button"
            onClick={() => scrollToSection("capa")}
            className="flex items-center gap-3 mb-8 text-left btn-press cursor-pointer"
          >
            <KantoSymbol size={26} />
            <div>
              <div
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "var(--text-xl)",
                  letterSpacing: "var(--tracking-display)",
                  color: "var(--color-ink)",
                  lineHeight: 1,
                }}
              >
                kanto.
              </div>
              <div
                className="text-xs mt-1"
                style={{ color: "var(--color-muted)" }}
              >
                Brand guidelines
              </div>
            </div>
          </button>

          <nav className="flex flex-col gap-0.5">
            {BRAND_SECTIONS.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="group relative flex items-center gap-3 px-2.5 py-1.5 text-left text-sm btn-press cursor-pointer"
                  style={{
                    borderRadius: "var(--radius-sm)",
                    color: isActive ? "var(--color-ink)" : "var(--color-muted)",
                    fontWeight: isActive ? "var(--weight-medium)" : "var(--weight-regular)",
                    backgroundColor: isActive ? "var(--color-paper-2)" : "transparent",
                  }}
                >
                  <span
                    className="w-1 h-4 shrink-0 transition-opacity duration-150"
                    style={{
                      backgroundColor: "var(--color-accent)",
                      opacity: isActive ? 1 : 0,
                    }}
                  />
                  <span className="tabular-nums text-xs w-5 shrink-0">{item.number}</span>
                  <span className="truncate group-hover:text-[var(--color-ink)] transition-colors duration-150">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className="pt-4 border-t text-xs"
          style={{
            borderColor: "var(--color-rule)",
            color: "var(--color-muted)",
          }}
        >
          <div>Edição 1.0 · 2026</div>
          <div className="mt-0.5">Uso interno e parceiros</div>
        </div>
      </aside>
    </>
  );
}
