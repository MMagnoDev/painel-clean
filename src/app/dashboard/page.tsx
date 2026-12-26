"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DEFAULT_SECTION_VISIBILITY,
  type Presentation,
  type PresentationStatus,
  type PresentationType,
} from "@/domain/presentation";
import { NICHES } from "@/lib/brandmedia-data";
import { buildBrandGradient } from "@/lib/gradient";
import { presentationRepository } from "@/repositories";
import { createDefaultCommercialProposal } from "@/repositories/seed-presentations";
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { BrandLockup, BrandSymbol } from "@/components/brand/BrandMark";

const STATUS_LABEL: Record<PresentationStatus, string> = {
  draft: "Rascunho",
  ready: "Pronta",
  presented: "Apresentada",
  approved: "Aprovada",
};

const STATUS_DOT_COLOR: Record<PresentationStatus, string> = {
  draft: "var(--muted)",
  ready: "var(--royal)",
  presented: "#D97706",
  approved: "var(--success)",
};

const FILTER_OPTIONS: { id: "all" | PresentationStatus; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "ready", label: "Prontas" },
  { id: "draft", label: "Rascunhos" },
  { id: "presented", label: "Apresentadas" },
  { id: "approved", label: "Aprovadas" },
];

type ViewMode = "grid" | "list";

function ArrowUpRightIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.75 11.25L11.25 4.75M11.25 4.75H6M11.25 4.75V10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getSectorLabel(item: Presentation): string {
  const company = item.client.companyName.trim().toLowerCase();
  const brand = item.brand.name.trim().toLowerCase();
  if (brand && brand !== company) {
    return `${item.brand.name} · ${item.brand.sector}`;
  }
  return item.brand.sector;
}

export default function DashboardPage() {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Presentation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | PresentationStatus>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const loadList = async () => {
    setErrorMsg(null);
    try {
      const data = await presentationRepository.list();
      setItems(data);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error(err);
      }
      setErrorMsg("Não foi possível carregar as apresentações.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialTheme =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    setThemeMode(initialTheme);

    loadList();
    if (isSupabaseConfigured()) {
      getSupabaseClient()
        .auth.getUser()
        .then(({ data }) => {
          setUserEmail(data.user?.email ?? null);
        })
        .catch(() => {
          setUserEmail(null);
        });
    }
  }, []);

  const handleToggleTheme = () => {
    const next = themeMode === "light" ? "dark" : "light";
    setThemeMode(next);
    document.documentElement.setAttribute("data-theme", next);
  };

  useEffect(() => {
    const isEditable = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !isEditable(e.target)) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === "Escape") {
        setOpenMenuId(null);
        setAccountMenuOpen(false);
        setCreateMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!openMenuId && !accountMenuOpen && !createMenuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (openMenuId && !target?.closest("[data-card-menu-root]")) {
        setOpenMenuId(null);
      }
      if (accountMenuOpen && !target?.closest("[data-account-menu-root]")) {
        setAccountMenuOpen(false);
      }
      if (createMenuOpen && !target?.closest("[data-create-menu-root]")) {
        setCreateMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [openMenuId, accountMenuOpen, createMenuOpen]);

  const counts = useMemo(() => {
    const map: Record<"all" | PresentationStatus, number> = {
      all: items.length,
      draft: 0,
      ready: 0,
      presented: 0,
      approved: 0,
    };
    for (const item of items) {
      map[item.status] = (map[item.status] ?? 0) + 1;
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.client.companyName.toLowerCase().includes(q) ||
        item.brand.name.toLowerCase().includes(q) ||
        item.brand.sector.toLowerCase().includes(q) ||
        item.client.presenterName.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setAccountMenuOpen(false);
    try {
      await getSupabaseClient().auth.signOut();
      router.push("/login");
      router.refresh();
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error(err);
      }
      setErrorMsg("Falha ao encerrar a sessão.");
      setSigningOut(false);
    }
  };

  const handleCreate = async (type: PresentationType = "branding") => {
    if (creating) return;
    setCreateMenuOpen(false);
    setCreating(true);
    setErrorMsg(null);
    try {
      const baseNiche = NICHES[0];
      const baseBrand = baseNiche.brands[0];
      const now = new Date().toISOString();
      const suffix = Math.random().toString(36).slice(2, 6);
      const isCommercial = type === "commercial";
      const created = await presentationRepository.save({
        id: `pres-${Date.now()}-${suffix}`,
        slug: isCommercial ? `reuniao-${suffix}` : `cliente-${suffix}`,
        presentationType: type,
        nicheId: baseNiche.id,
        nicheLabel: isCommercial ? "Assessoria Comercial" : baseNiche.label,
        status: isCommercial ? "ready" : "draft",
        client: {
          companyName: isCommercial ? "Reunião Comercial · Clean Design" : "Nova Empresa",
          contactName: "Diretoria",
          presenterName: "Clean Design",
          presenterRole: isCommercial ? "Assessoria Comercial" : "Estratégia & Identidade Visual",
          dateLabel: "Dezembro 2026",
        },
        brand: {
          ...JSON.parse(JSON.stringify(baseBrand)),
          id: `brand-${suffix}`,
          name: isCommercial ? "Clean Design" : "Nova Marca",
          sector: isCommercial ? "Reunião Comercial · Assessoria" : baseBrand.sector,
          colors: isCommercial
            ? [
                { name: "Verde Clean", hex: "#0F766E", rgb: "15, 118, 110", cmyk: "87, 0, 7, 54", ratio: 50, role: "Principal", onDarkText: true },
                { name: "Menta Suave", hex: "#6EE7B7", rgb: "110, 231, 183", cmyk: "52, 0, 21, 9", ratio: 20, role: "Destaque", onDarkText: false },
                { name: "Grafite", hex: "#0E1015", rgb: "14, 16, 21", cmyk: "33, 24, 0, 92", ratio: 20, role: "Texto", onDarkText: true },
                { name: "Branco", hex: "#FFFFFF", rgb: "255, 255, 255", cmyk: "0, 0, 0, 0", ratio: 10, role: "Base", onDarkText: false },
              ]
            : baseBrand.colors,
          isExample: false,
        },
        commercial: createDefaultCommercialProposal({
          ...baseBrand,
          name: isCommercial ? "Clean Design" : "Nova Marca",
        }),
        visibility: { ...DEFAULT_SECTION_VISIBILITY },
        createdAt: now,
        updatedAt: now,
      });
      router.push(isCommercial ? `/p/${created.slug}` : `/editor/${created.id}`);
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error(err);
      }
      setErrorMsg("Não foi possível criar a apresentação.");
    } finally {
      setCreating(false);
    }
  };

  const handleCopyLink = async (item: Presentation) => {
    const url = `${window.location.origin}/p/${item.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1600);
  };

  const handleDuplicate = async (id: string) => {
    setOpenMenuId(null);
    setErrorMsg(null);
    try {
      await presentationRepository.duplicate(id);
      await loadList();
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error(err);
      }
      setErrorMsg("Não foi possível duplicar a apresentação.");
    }
  };

  const handleDelete = async (item: Presentation) => {
    setOpenMenuId(null);
    const ok = window.confirm(
      `Excluir a apresentação de "${item.client.companyName}"?`
    );
    if (!ok) return;
    setErrorMsg(null);
    try {
      await presentationRepository.remove(item.id);
      await loadList();
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error(err);
      }
      setErrorMsg("Não foi possível excluir a apresentação.");
    }
  };

  const userInitial = userEmail ? userEmail.trim().charAt(0).toUpperCase() : "B";
  const hasActiveFilter = statusFilter !== "all" || search.trim().length > 0;

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "var(--shell-bg)", color: "var(--ink)" }}
    >
      {/* Translucent Studio Top Bar */}
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          backgroundColor: "var(--surface-glass)",
          borderColor: "var(--rule)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
        }}
      >
        <div className="max-w-[1280px] mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 min-w-0 hover:opacity-85 transition-opacity"
          >
            <span
              className="w-7.5 h-7.5 rounded-[8px] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--ink)",
                color: "var(--surface)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.16), 0 1px 3px rgba(0,0,0,0.16)",
              }}
            >
              <span className="text-[11px] font-semibold tracking-[-0.04em]">
                BM
              </span>
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              BrandMedia
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={handleToggleTheme}
              title={themeMode === "light" ? "Ativar modo escuro" : "Ativar modo claro"}
              aria-label={themeMode === "light" ? "Ativar modo escuro" : "Ativar modo claro"}
              className="w-[34px] h-[34px] rounded-full border inline-flex items-center justify-center cursor-pointer btn-press hover:border-[var(--rule-strong)] hover:text-[var(--ink)]"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--rule)",
                color: "var(--muted)",
              }}
            >
              <svg width="13.5" height="13.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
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
                      d="M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4L4.5 4.5M11.5 11.5L12.6 12.6M12.6 3.4L11.5 4.5M4.5 11.5L3.4 12.6"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </svg>
            </button>

            {/* Create Dropdown */}
            <div className="relative" data-create-menu-root>
              <button
                type="button"
                onClick={() => setCreateMenuOpen((prev) => !prev)}
                disabled={creating}
                aria-expanded={createMenuOpen}
                aria-haspopup="menu"
                className="btn-bm-dark h-[34px] px-4 gap-1.5 text-[12.5px] cursor-pointer disabled:opacity-60"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 3.25V12.75M3.25 8H12.75"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{creating ? "Criando..." : "Nova"}</span>
              </button>

              {createMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-11 w-76 rounded-xl border p-1.5 z-50 space-y-1 origin-top-right bm-popover-in"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--rule-strong)",
                    boxShadow: "var(--shadow-popover)",
                  }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleCreate("branding")}
                    className="w-full p-2.5 rounded-lg text-left hover:bg-[var(--surface-recessed)] transition-colors cursor-pointer flex items-start gap-2.5"
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border"
                      style={{
                        backgroundColor: "var(--surface-2)",
                        borderColor: "var(--rule)",
                        color: "var(--ink)",
                      }}
                    >
                      <svg width="13.5" height="13.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <rect x="2.25" y="2.25" width="5" height="5" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
                        <circle cx="11.25" cy="4.75" r="2.5" stroke="currentColor" strokeWidth="1.35" />
                        <path d="M2.25 13.5L5.25 9.25L8.25 13.5H2.25Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                        <rect x="9.5" y="9.25" width="4.25" height="4.25" rx="1" stroke="currentColor" strokeWidth="1.3" />
                      </svg>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-medium" style={{ color: "var(--ink)" }}>
                        Identidade Visual & Branding
                      </span>
                      <span className="block text-[11px] mt-0.5 leading-snug" style={{ color: "var(--muted)" }}>
                        Brand portal com logo, paleta, tipografia e mockups
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleCreate("commercial")}
                    className="w-full p-2.5 rounded-lg text-left hover:bg-[var(--surface-recessed)] transition-colors cursor-pointer flex items-start gap-2.5"
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border"
                      style={{
                        backgroundColor: "var(--surface-2)",
                        borderColor: "var(--rule)",
                        color: "var(--ink)",
                      }}
                    >
                      <svg width="13.5" height="13.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <rect x="2" y="2.75" width="12" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.35" />
                        <path d="M5.5 13.5H10.5M8 11.25V13.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-medium" style={{ color: "var(--ink)" }}>
                        Reunião Comercial · Assessoria
                      </span>
                      <span className="block text-[11px] mt-0.5 leading-snug" style={{ color: "var(--muted)" }}>
                        Diagnóstico ao vivo, falas, demonstrações e App de Treino
                      </span>
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Account & Workspace Menu */}
            <div className="relative" data-account-menu-root>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-label="Menu da conta"
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                className="relative w-[34px] h-[34px] rounded-full border inline-flex items-center justify-center text-[12px] font-semibold cursor-pointer btn-press hover:border-[var(--rule-strong)]"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--rule)",
                  color: "var(--ink)",
                }}
              >
                <span>{userInitial}</span>
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-11 w-60 rounded-xl border p-1.5 z-50 origin-top-right bm-popover-in"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--rule-strong)",
                    boxShadow: "var(--shadow-popover)",
                  }}
                >
                  {userEmail && (
                    <div
                      className="px-3 py-2 border-b mb-1"
                      style={{ borderColor: "var(--rule)" }}
                    >
                      <div
                        className="text-[11px] font-medium"
                        style={{ color: "var(--muted)" }}
                      >
                        Conectado como
                      </div>
                      <div
                        className="text-[12.5px] font-medium truncate mt-0.5"
                        style={{ color: "var(--ink)" }}
                      >
                        {userEmail}
                      </div>
                    </div>
                  )}

                  <Link
                    role="menuitem"
                    href="/p/subba-marketing"
                    onClick={() => setAccountMenuOpen(false)}
                    className="w-full px-3 h-8.5 rounded-lg text-[12.5px] font-medium flex items-center justify-between hover:bg-[var(--surface-recessed)] transition-colors"
                    style={{ color: "var(--ink)" }}
                  >
                    <span>Vitrine demo</span>
                    <span className="opacity-55">
                      <ArrowUpRightIcon size={12} />
                    </span>
                  </Link>

                  {userEmail && (
                    <>
                      <div
                        className="my-1 border-t"
                        style={{ borderColor: "var(--rule)" }}
                      />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="w-full px-3 h-8.5 rounded-lg text-[12.5px] font-medium flex items-center text-left cursor-pointer hover:bg-red-500/10 transition-colors disabled:opacity-60"
                        style={{ color: "var(--danger)" }}
                      >
                        {signingOut ? "Saindo..." : "Sair"}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-6 sm:px-10 pt-10 pb-20 space-y-8">
        {/* Error Banner */}
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl px-4 py-3 text-[13px] border flex items-center justify-between gap-4"
            style={{
              borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
              backgroundColor: "color-mix(in srgb, var(--danger) 7%, transparent)",
              color: "var(--danger)",
            }}
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-[12px] font-medium underline cursor-pointer shrink-0"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Calm Header + Search + Segmented View Toggle */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(1.65rem, 2.4vw, 2.05rem)",
                fontWeight: 500,
                letterSpacing: "-0.036em",
                lineHeight: 1.06,
                color: "var(--ink)",
              }}
            >
              Apresentações
            </h1>

            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-68">
                <svg
                  width="13.5"
                  height="13.5"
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
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar empresa ou marca"
                  aria-label="Buscar apresentações"
                  className="w-full h-9 pl-9 pr-8 rounded-[10px] text-[13px] border border-transparent transition-[background-color,border-color,box-shadow] duration-180 ease-[var(--ease-out)] focus:outline-none focus:bg-[var(--surface)] focus:border-[var(--rule-strong)]"
                  style={{
                    backgroundColor: "var(--surface-recessed)",
                    color: "var(--ink)",
                  }}
                />
                {search ? (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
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

              <div
                className="flex items-center p-[3px] rounded-[10px] shrink-0"
                role="group"
                aria-label="Modo de visualização"
                style={{
                  backgroundColor: "var(--surface-recessed)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  title="Grade"
                  aria-label="Visualização em grade"
                  aria-pressed={viewMode === "grid"}
                  className="w-7.5 h-7.5 rounded-[7px] inline-flex items-center justify-center cursor-pointer bm-state-transition"
                  style={{
                    backgroundColor: viewMode === "grid" ? "var(--surface)" : "transparent",
                    color: viewMode === "grid" ? "var(--ink)" : "var(--muted)",
                    boxShadow: viewMode === "grid" ? "var(--shadow-subtle)" : "none",
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
                    <rect x="9" y="2.2" width="4.8" height="4.8" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
                    <rect x="2.2" y="9" width="4.8" height="4.8" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
                    <rect x="9" y="9" width="4.8" height="4.8" rx="1.2" stroke="currentColor" strokeWidth="1.35" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  title="Lista"
                  aria-label="Visualização em lista"
                  aria-pressed={viewMode === "list"}
                  className="w-7.5 h-7.5 rounded-[7px] inline-flex items-center justify-center cursor-pointer bm-state-transition"
                  style={{
                    backgroundColor: viewMode === "list" ? "var(--surface)" : "transparent",
                    color: viewMode === "list" ? "var(--ink)" : "var(--muted)",
                    boxShadow: viewMode === "list" ? "var(--shadow-subtle)" : "none",
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M2.5 4H13.5M2.5 8H13.5M2.5 12H13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Flat Underline Status Tabs */}
          <nav
            role="tablist"
            aria-label="Filtrar apresentações por status"
            className="flex items-center gap-6 border-b overflow-x-auto"
            style={{ borderColor: "var(--rule)" }}
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = statusFilter === opt.id;
              const count = counts[opt.id];
              const showCount = opt.id === "all" || count > 0;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(opt.id)}
                  className="relative pb-3 text-[13px] font-medium whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer transition-colors hover:text-[var(--ink)]"
                  style={{
                    color: active ? "var(--ink)" : "var(--muted)",
                  }}
                >
                  <span>{opt.label}</span>
                  {showCount && !loading && (
                    <span className="text-[11.5px] tabular-nums opacity-65">
                      {count}
                    </span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[1.5px] rounded-full"
                      style={{ backgroundColor: "var(--ink)" }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </section>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-9">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="space-y-3.5 animate-pulse">
                <div
                  className="aspect-[16/10] rounded-2xl"
                  style={{ backgroundColor: "var(--surface-recessed)" }}
                />
                <div className="space-y-2 px-0.5">
                  <div
                    className="h-4 w-28 rounded-md"
                    style={{ backgroundColor: "var(--surface-recessed)" }}
                  />
                  <div
                    className="h-3 w-44 rounded-md"
                    style={{ backgroundColor: "var(--surface-recessed)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          /* Minimal Empty State */
          <div className="py-24 text-center space-y-3">
            <h2
              className="text-[16px] font-medium"
              style={{ color: "var(--ink)" }}
            >
              Nenhuma apresentação encontrada
            </h2>
            <p className="text-[13.5px]" style={{ color: "var(--muted)" }}>
              {hasActiveFilter
                ? "Tente outro termo ou limpe os filtros."
                : "Crie sua primeira apresentação comercial."}
            </p>
            <div className="pt-2">
              {hasActiveFilter ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                  }}
                  className="btn-bm-secondary h-9 px-4 cursor-pointer"
                >
                  Limpar filtros
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCreate("branding")}
                  disabled={creating}
                  className="btn-bm-dark h-9 px-5 cursor-pointer disabled:opacity-60"
                >
                  Nova apresentação
                </button>
              )}
            </div>
          </div>
        ) : viewMode === "grid" ? (
          /* Curated Gallery Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-9">
            {filtered.map((item) => {
              const primaryHex = item.brand.colors[0]?.hex ?? "#1D4ED8";
              const accentHex = item.brand.colors[1]?.hex ?? "#F59E0B";
              const grad = buildBrandGradient(primaryHex, accentHex, "suave", 135);
              const isMenuOpen = openMenuId === item.id;
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  className={`group relative flex flex-col ${
                    isMenuOpen ? "z-30" : "z-0"
                  }`}
                >
                  {/* Cover Artwork Plate */}
                  <Link
                    href={`/p/${item.slug}`}
                    className="aspect-[16/10] rounded-2xl relative overflow-hidden flex items-center justify-center transition-[transform,box-shadow] duration-240 ease-[var(--ease-out)] group-hover:-translate-y-1 active:scale-[0.992]"
                    style={{
                      background: grad,
                      boxShadow:
                        "inset 0 0 0 1px rgba(255,255,255,0.14), 0 1px 2px rgba(14,16,21,0.06), 0 12px 28px -16px rgba(14,16,21,0.3)",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="halftone-wave absolute inset-0 opacity-28 pointer-events-none"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "radial-gradient(circle at 20% 14%, rgba(255,255,255,0.22), transparent 54%)",
                      }}
                    />

                    <div className="relative z-10 transition-transform duration-240 ease-[var(--ease-out)] group-hover:scale-[1.03]">
                      <BrandLockup brand={item.brand} variant="on-brand" size={56} />
                    </div>

                    <span className="absolute bottom-3.5 right-3.5 z-10 px-2.5 py-1 rounded-full text-[11px] font-medium text-white bg-black/32 backdrop-blur-md border border-white/18 inline-flex items-center gap-1 opacity-0 translate-y-1 transition-[opacity,transform] duration-200 ease-[var(--ease-out)] group-hover:opacity-100 group-hover:translate-y-0">
                      <span>Abrir</span>
                      <ArrowUpRightIcon size={11} />
                    </span>
                  </Link>

                  {/* Meta Row + Always-Accessible Quiet Actions */}
                  <div className="pt-3.5 px-0.5 flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <Link
                        href={`/p/${item.slug}`}
                        className="text-[15px] font-medium tracking-[-0.015em] truncate block hover:opacity-75 transition-opacity"
                        style={{ color: "var(--ink)" }}
                      >
                        {item.client.companyName}
                      </Link>
                      <p
                        className="text-[12.5px] truncate flex items-center gap-1.5"
                        style={{ color: "var(--muted)" }}
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{
                            backgroundColor:
                              STATUS_DOT_COLOR[item.status] ?? "var(--muted)",
                          }}
                        />
                        <span className="truncate">
                          {getSectorLabel(item)} · {STATUS_LABEL[item.status] ?? item.status}
                        </span>
                      </p>
                    </div>

                    {/* Accessible Quiet Actions */}
                    <div
                      className="flex items-center gap-1 shrink-0 relative pt-0.5"
                      data-card-menu-root
                    >
                      <button
                        type="button"
                        onClick={() => handleCopyLink(item)}
                        title={isCopied ? "Link copiado" : "Copiar link"}
                        aria-label={isCopied ? "Link copiado" : "Copiar link da apresentação"}
                        className={`w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer btn-press hover:bg-[var(--surface-recessed)] hover:text-[var(--ink)] ${
                          isCopied ? "opacity-100" : "opacity-70 group-hover:opacity-100"
                        }`}
                        style={{
                          color: isCopied ? "var(--success)" : "var(--muted)",
                        }}
                      >
                        {isCopied ? (
                          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path
                              d="M3.5 8.2L6.5 11.2L12.5 5"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path
                              d="M6.8 9.2L9.2 6.8M5.8 6.3L4.4 7.7A2.6 2.6 0 1 0 8.1 11.4L9.5 10M10.2 9.7L11.6 8.3A2.6 2.6 0 1 0 7.9 4.6L6.5 6"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                      </button>

                      <Link
                        href={`/editor/${item.id}`}
                        className="px-2 h-7 rounded-full inline-flex items-center text-[12px] font-medium btn-press opacity-75 group-hover:opacity-100 hover:bg-[var(--surface-recessed)] hover:text-[var(--ink)]"
                        style={{ color: "var(--ink-2)" }}
                      >
                        Editar
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                        }
                        aria-label="Mais ações"
                        aria-expanded={isMenuOpen}
                        aria-haspopup="menu"
                        className={`w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer btn-press hover:bg-[var(--surface-recessed)] ${
                          isMenuOpen
                            ? "opacity-100 bg-[var(--surface-recessed)]"
                            : "opacity-75 group-hover:opacity-100"
                        }`}
                        style={{ color: "var(--ink-2)" }}
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <circle cx="3.5" cy="8" r="1.2" fill="currentColor" />
                          <circle cx="8" cy="8" r="1.2" fill="currentColor" />
                          <circle cx="12.5" cy="8" r="1.2" fill="currentColor" />
                        </svg>
                      </button>

                      {isMenuOpen && (
                        <div
                          role="menu"
                          className="absolute right-0 top-9 w-44 rounded-xl border p-1.5 z-50 origin-top-right bm-popover-in"
                          style={{
                            backgroundColor: "var(--surface)",
                            borderColor: "var(--rule-strong)",
                            boxShadow: "var(--shadow-popover)",
                          }}
                        >
                          <Link
                            role="menuitem"
                            href={`/p/${item.slug}`}
                            onClick={() => setOpenMenuId(null)}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center justify-between hover:bg-[var(--surface-recessed)] transition-colors"
                            style={{ color: "var(--ink)" }}
                          >
                            <span>Apresentar</span>
                            <span className="opacity-55">
                              <ArrowUpRightIcon size={11} />
                            </span>
                          </Link>
                          <Link
                            role="menuitem"
                            href={`/editor/${item.id}`}
                            onClick={() => setOpenMenuId(null)}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center hover:bg-[var(--surface-recessed)] transition-colors"
                            style={{ color: "var(--ink)" }}
                          >
                            Editar
                          </Link>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleCopyLink(item);
                            }}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center text-left cursor-pointer hover:bg-[var(--surface-recessed)] transition-colors"
                            style={{ color: "var(--ink)" }}
                          >
                            Copiar link
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleDuplicate(item.id)}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center text-left cursor-pointer hover:bg-[var(--surface-recessed)] transition-colors"
                            style={{ color: "var(--ink)" }}
                          >
                            Duplicar
                          </button>
                          <div
                            className="my-1 border-t"
                            style={{ borderColor: "var(--rule)" }}
                          />
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleDelete(item)}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center text-left cursor-pointer hover:bg-red-500/10 transition-colors"
                            style={{ color: "var(--danger)" }}
                          >
                            Excluir
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Minimalist Hairline-Divided List View */
          <div
            className="rounded-2xl border overflow-visible divide-y"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            {filtered.map((item) => {
              const primaryHex = item.brand.colors[0]?.hex ?? "#1D4ED8";
              const accentHex = item.brand.colors[1]?.hex ?? "#F59E0B";
              const grad = buildBrandGradient(primaryHex, accentHex, "suave", 135);
              const isMenuOpen = openMenuId === item.id;
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  className={`group relative px-4 py-3.5 flex items-center justify-between gap-4 transition-colors hover:bg-[var(--surface-2)]/60 ${
                    isMenuOpen ? "z-30" : "z-0"
                  }`}
                  style={{ borderColor: "var(--rule)" }}
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <Link
                      href={`/p/${item.slug}`}
                      className="w-14 h-9 rounded-lg shrink-0 flex items-center justify-center relative overflow-hidden"
                      style={{
                        background: grad,
                        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.16)",
                      }}
                      aria-label={`Abrir apresentação ${item.client.companyName}`}
                    >
                      <span
                        aria-hidden="true"
                        className="halftone-wave absolute inset-0 opacity-25 pointer-events-none"
                      />
                      <BrandSymbol brand={item.brand} variant="on-brand" size={18} />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/p/${item.slug}`}
                        className="text-[14.5px] font-medium tracking-[-0.015em] truncate block hover:opacity-75 transition-opacity"
                        style={{ color: "var(--ink)" }}
                      >
                        {item.client.companyName}
                      </Link>
                      <p
                        className="text-[12.5px] truncate"
                        style={{ color: "var(--muted)" }}
                      >
                        {getSectorLabel(item)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span
                      className="text-[12px] hidden sm:inline-flex items-center gap-1.5"
                      style={{ color: "var(--muted)" }}
                    >
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor:
                            STATUS_DOT_COLOR[item.status] ?? "var(--muted)",
                        }}
                      />
                      {STATUS_LABEL[item.status] ?? item.status}
                    </span>

                    <div
                      className="flex items-center gap-1 relative"
                      data-card-menu-root
                    >
                      <button
                        type="button"
                        onClick={() => handleCopyLink(item)}
                        title={isCopied ? "Link copiado" : "Copiar link"}
                        aria-label={isCopied ? "Link copiado" : "Copiar link da apresentação"}
                        className={`w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer btn-press hover:bg-[var(--surface-recessed)] hover:text-[var(--ink)] ${
                          isCopied ? "opacity-100" : "opacity-75 group-hover:opacity-100"
                        }`}
                        style={{
                          color: isCopied ? "var(--success)" : "var(--muted)",
                        }}
                      >
                        {isCopied ? (
                          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path
                              d="M3.5 8.2L6.5 11.2L12.5 5"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : (
                          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path
                              d="M6.8 9.2L9.2 6.8M5.8 6.3L4.4 7.7A2.6 2.6 0 1 0 8.1 11.4L9.5 10M10.2 9.7L11.6 8.3A2.6 2.6 0 1 0 7.9 4.6L6.5 6"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                      </button>

                      <Link
                        href={`/editor/${item.id}`}
                        className="px-2 h-7 rounded-full inline-flex items-center text-[12px] font-medium btn-press opacity-75 group-hover:opacity-100 hover:bg-[var(--surface-recessed)] hover:text-[var(--ink)]"
                        style={{ color: "var(--ink-2)" }}
                      >
                        Editar
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                        }
                        aria-label="Mais ações"
                        aria-expanded={isMenuOpen}
                        aria-haspopup="menu"
                        className={`w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer btn-press hover:bg-[var(--surface-recessed)] ${
                          isMenuOpen
                            ? "opacity-100 bg-[var(--surface-recessed)]"
                            : "opacity-75 group-hover:opacity-100"
                        }`}
                        style={{ color: "var(--ink-2)" }}
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <circle cx="3.5" cy="8" r="1.2" fill="currentColor" />
                          <circle cx="8" cy="8" r="1.2" fill="currentColor" />
                          <circle cx="12.5" cy="8" r="1.2" fill="currentColor" />
                        </svg>
                      </button>

                      {isMenuOpen && (
                        <div
                          role="menu"
                          className="absolute right-0 top-9 w-44 rounded-xl border p-1.5 z-50 origin-top-right bm-popover-in"
                          style={{
                            backgroundColor: "var(--surface)",
                            borderColor: "var(--rule-strong)",
                            boxShadow: "var(--shadow-popover)",
                          }}
                        >
                          <Link
                            role="menuitem"
                            href={`/p/${item.slug}`}
                            onClick={() => setOpenMenuId(null)}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center justify-between hover:bg-[var(--surface-recessed)] transition-colors"
                            style={{ color: "var(--ink)" }}
                          >
                            <span>Apresentar</span>
                            <span className="opacity-55">
                              <ArrowUpRightIcon size={11} />
                            </span>
                          </Link>
                          <Link
                            role="menuitem"
                            href={`/editor/${item.id}`}
                            onClick={() => setOpenMenuId(null)}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center hover:bg-[var(--surface-recessed)] transition-colors"
                            style={{ color: "var(--ink)" }}
                          >
                            Editar
                          </Link>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleCopyLink(item);
                            }}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center text-left cursor-pointer hover:bg-[var(--surface-recessed)] transition-colors"
                            style={{ color: "var(--ink)" }}
                          >
                            Copiar link
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleDuplicate(item.id)}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center text-left cursor-pointer hover:bg-[var(--surface-recessed)] transition-colors"
                            style={{ color: "var(--ink)" }}
                          >
                            Duplicar
                          </button>
                          <div
                            className="my-1 border-t"
                            style={{ borderColor: "var(--rule)" }}
                          />
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleDelete(item)}
                            className="w-full px-3 h-8 rounded-lg text-[12.5px] font-medium flex items-center text-left cursor-pointer hover:bg-red-500/10 transition-colors"
                            style={{ color: "var(--danger)" }}
                          >
                            Excluir
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
