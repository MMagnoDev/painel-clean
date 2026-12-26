"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Presentation } from "@/domain/presentation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { LenisProvider, scrollToSection } from "@/components/layout/LenisProvider";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";
import { InteractiveHalftoneCanvas } from "@/components/brand/InteractiveHalftoneCanvas";
import { ChapterBanner } from "@/components/sections/ChapterBanner";
import {
  CLEAN_OPENING,
  DEMO_MODULES,
  type ClientProfile,
  type DemoModuleId,
} from "./meeting-data";
import { WorkoutAppDemo } from "./WorkoutAppDemo";
import { DemoOverlayModal } from "./DemoOverlayModal";
import {
  AdvisoryTiersAndFaqSection,
  BeforeAfterSection,
  ComparisonSection,
  ScaleSimulatorSection,
} from "./PersuasionSections";

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    id: "abertura",
    label: "Abertura",
    count: 1,
    thumb: "/brands/subba/01_SUBBA_Tablet.webp",
  },
  {
    id: "cenario",
    label: "Cenário",
    count: 1,
    thumb: "/brands/subba/04_SUBBA_Selo_em_vidro.webp",
  },
  {
    id: "assessoria",
    label: "Assessoria",
    count: 1,
    thumb: "/brands/subba/11_SUBBA_Simbolo_entre_maos.webp",
  },
  {
    id: "demonstracoes",
    label: "Portfólio",
    count: 6,
    thumb: "/brands/subba/03_SUBBA_Cartaz_de_campanha.webp",
  },
  {
    id: "app-treino",
    label: "Aplicativo",
    count: 1,
    thumb: "/brands/subba/08_SUBBA_Assinatura_no_celular.webp",
  },
  {
    id: "escala",
    label: "Escala",
    count: 1,
    thumb: "/brands/subba/07_SUBBA_Peca_de_luz.webp",
  },
  {
    id: "metodo",
    label: "Processo",
    count: 4,
    thumb: "/brands/subba/12_SUBBA_Sinalizacao_de_recepcao.webp",
  },
  {
    id: "investimento",
    label: "Investimento",
    count: 3,
    thumb: "/brands/subba/10_SUBBA_Perfil_digital.webp",
  },
];

const DEMO_THUMBNAILS: Record<DemoModuleId, string> = {
  identidade: "/brands/subba/01_SUBBA_Tablet.webp",
  sites: "/brands/subba/08_SUBBA_Assinatura_no_celular.webp",
  "fotos-ia": "/brands/subba/10_SUBBA_Perfil_digital.webp",
  crm: "/brands/subba/09_SUBBA_Dock_de_aplicativos.webp",
  gestao: "/brands/subba/07_SUBBA_Peca_de_luz.webp",
  "app-treino": "/brands/subba/06_SUBBA_TV_analogica.webp",
};

interface SegmentLens {
  id: ClientProfile;
  label: string;
  headline: string;
  subline: string;
  primaryDemo: DemoModuleId;
  primaryDemoLabel: string;
  highlights: { index: string; title: string; detail: string }[];
  image: string;
}

const SEGMENT_LENSES: SegmentLens[] = [
  {
    id: "personal",
    label: "Personal Trainer",
    headline: "Sua marca no bolso de cada aluno.",
    subline: "Identidade, site direto e app próprio para escalar a distância.",
    primaryDemo: "app-treino",
    primaryDemoLabel: "Abrir App de Treino",
    highlights: [
      {
        index: "01",
        title: "Identidade e presença",
        detail: "Instagram e site prontos para converter.",
      },
      {
        index: "02",
        title: "App com a sua marca",
        detail: "Treino, execução e tempo por exercício.",
      },
      {
        index: "03",
        title: "Escala remota",
        detail: "Mais alunos sem perder proximidade.",
      },
    ],
    image: "/brands/subba/08_SUBBA_Assinatura_no_celular.webp",
  },
  {
    id: "clinica",
    label: "Clínicas & Saúde",
    headline: "Confiança antes da primeira consulta.",
    subline: "Visual calmo, ensaio coerente e agendamento em um clique.",
    primaryDemo: "sites",
    primaryDemoLabel: "Ver jornada de Site",
    highlights: [
      {
        index: "01",
        title: "Autoridade visual",
        detail: "Consistência do consultório ao digital.",
      },
      {
        index: "02",
        title: "Site objetivo",
        detail: "Procedimentos claros e contato imediato.",
      },
      {
        index: "03",
        title: "Retorno ativo",
        detail: "Nenhum paciente perdido no WhatsApp.",
      },
    ],
    image: "/brands/subba/04_SUBBA_Selo_em_vidro.webp",
  },
  {
    id: "servicos",
    label: "Empresas & Serviços",
    headline: "Marca, vendas e entrega no mesmo sistema.",
    subline: "Do posicionamento ao controle de cada orçamento no funil.",
    primaryDemo: "identidade",
    primaryDemoLabel: "Explorar Brand Portal",
    highlights: [
      {
        index: "01",
        title: "Brand Portal vivo",
        detail: "Guia e arquivos prontos para o time.",
      },
      {
        index: "02",
        title: "Site comercial",
        detail: "Portfólio centralizado para orçamentos.",
      },
      {
        index: "03",
        title: "CRM e gestão",
        detail: "Funil claro e prazos visíveis.",
      },
    ],
    image: "/brands/subba/01_SUBBA_Tablet.webp",
  },
  {
    id: "outro",
    label: "Projetos sob medida",
    headline: "Criatividade e tecnologia para a sua rotina.",
    subline: "Sistema visual, conteúdo IA e ferramentas feitas para o seu momento.",
    primaryDemo: "fotos-ia",
    primaryDemoLabel: "Ver direção visual",
    highlights: [
      {
        index: "01",
        title: "Diagnóstico direto",
        detail: "Foco no que destrava crescimento.",
      },
      {
        index: "02",
        title: "Direção contínua",
        detail: "Ensaios IA e campanhas alinhadas.",
      },
      {
        index: "03",
        title: "Prazo visível",
        detail: "Cronograma claro do início ao lançamento.",
      },
    ],
    image: "/brands/subba/11_SUBBA_Simbolo_entre_maos.webp",
  },
];

export function CommercialMeetingPortal({
  presentation,
}: {
  presentation: Presentation;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const segmentListRef = useRef<HTMLDivElement>(null);
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sellerGuideOpen, setSellerGuideOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("abertura");
  const [selectedProfile, setSelectedProfile] = useState<ClientProfile>("personal");
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });
  const [openDemoId, setOpenDemoId] = useState<DemoModuleId | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const activeLens =
    SEGMENT_LENSES.find((l) => l.id === selectedProfile) ?? SEGMENT_LENSES[0];

  useEffect(() => {
    const updatePill = () => {
      const container = segmentListRef.current;
      if (!container) return;
      const activeBtn = container.querySelector<HTMLButtonElement>(
        `button[data-profile="${selectedProfile}"]`
      );
      if (!activeBtn) return;
      setPillStyle({
        left: activeBtn.offsetLeft,
        width: activeBtn.offsetWidth,
        ready: true,
      });
    };

    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [selectedProfile]);

  useEffect(() => {
    const ids = CHAPTERS.map((c) => c.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cm-hero-stagger",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out" }
      );

      gsap.utils.toArray<HTMLElement>(".cm-reveal").forEach((node) => {
        gsap.fromTo(
          node,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            scrollTrigger: {
              trigger: node,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    getSupabaseClient()
      .auth.getUser()
      .then(({ data }) => {
        if (active) setIsAuthenticated(Boolean(data.user));
      })
      .catch(() => {
        if (active) setIsAuthenticated(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        setSidebarCollapsed((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const accentHex = presentation.brand.colors[0]?.hex || "#0F766E";

  const handleNavigate = (id: string) => {
    setActiveSection(id);
    scrollToSection(id);
  };

  return (
    <LenisProvider>
      <div
        ref={rootRef}
        data-theme={themeMode}
        className="min-h-screen transition-colors duration-300"
        style={{
          backgroundColor: "var(--shell-bg)",
          color: "var(--ink)",
          ["--brand" as string]: accentHex,
        }}
      >
        {/* Fixed Left Sidebar */}
        <aside
          aria-label="Navegação da apresentação comercial"
          className="hidden lg:flex fixed top-0 left-0 bottom-0 z-40 px-3.5 py-4 flex-col justify-between overflow-y-auto border-r transition-[transform,opacity] duration-200"
          style={{
            width: "var(--sidebar-width)",
            backgroundColor: "var(--sidebar-bg)",
            borderColor: "var(--rule)",
            transform: sidebarCollapsed ? "translateX(-100%)" : "translateX(0)",
            opacity: sidebarCollapsed ? 0 : 1,
            pointerEvents: sidebarCollapsed ? "none" : "auto",
            transitionTimingFunction: "var(--ease-out)",
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-5 px-0.5">
              <div className="min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    themeMode === "dark"
                      ? "/brands/clean-design/logo-clean-white.svg"
                      : "/brands/clean-design/logo-clean.svg"
                  }
                  alt="Clean Design"
                  className="h-7 w-auto object-contain object-left"
                />
                <div
                  className="text-[11px] leading-tight mt-1 truncate"
                  style={{ color: "var(--muted)" }}
                >
                  Assessoria Comercial
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                title="Expandir apresentação (F)"
                aria-label="Expandir apresentação em tela cheia"
                className="w-7 h-7 rounded-lg flex items-center justify-center btn-press cursor-pointer hover:bg-[var(--surface-recessed)] shrink-0"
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
            </div>

            <nav aria-label="Capítulos" className="flex flex-col gap-0.5">
              {CHAPTERS.map((chap) => {
                const active = activeSection === chap.id;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => handleNavigate(chap.id)}
                    className={`group w-full flex items-center justify-between gap-2 px-2 py-1.5 text-left rounded-[10px] cursor-pointer bm-state-transition ${
                      active ? "" : "hover:bg-[var(--surface-recessed)]"
                    }`}
                    style={{
                      backgroundColor: active ? "var(--surface-active)" : undefined,
                      boxShadow: active ? "var(--shadow-subtle)" : "none",
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-6 h-6 rounded-[6px] shrink-0 overflow-hidden transition-transform duration-300 group-hover:scale-[1.08]"
                        style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)" }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={chap.thumb}
                          alt=""
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </span>
                      <span
                        className="text-[12.5px] truncate tracking-[-0.01em]"
                        style={{
                          color: active ? "var(--ink)" : "var(--ink-2)",
                          fontWeight: active ? 600 : 500,
                        }}
                      >
                        {chap.label}
                      </span>
                    </div>
                    <span
                      className="text-[11px] tabular-nums pr-0.5"
                      style={{ color: "var(--muted)", opacity: 0.65 }}
                    >
                      {chap.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-3 mt-4 border-t space-y-2" style={{ borderColor: "var(--rule)" }}>
            {isAuthenticated && (
              <div className="grid grid-cols-2 gap-1.5">
                <Link href="/dashboard" className="btn-bm-secondary h-8 px-2.5">
                  Painel
                </Link>
                <button
                  type="button"
                  onClick={() => setSellerGuideOpen((v) => !v)}
                  className="h-8 px-2.5 rounded-lg text-[11.5px] font-medium cursor-pointer bm-state-transition"
                  style={{
                    backgroundColor: sellerGuideOpen
                      ? "var(--ink)"
                      : "var(--surface-recessed)",
                    color: sellerGuideOpen ? "var(--surface)" : "var(--ink-2)",
                  }}
                >
                  {sellerGuideOpen ? "Roteiro ON" : "Roteiro"}
                </button>
              </div>
            )}

            <div
              className="grid grid-cols-2 p-[3px] rounded-[10px] border"
              style={{
                backgroundColor: "var(--surface-recessed)",
                borderColor: "var(--rule)",
              }}
            >
              {(["light", "dark"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setThemeMode(mode)}
                  className="h-7 text-[11.5px] font-medium rounded-[7px] cursor-pointer bm-state-transition"
                  style={{
                    backgroundColor: themeMode === mode ? "var(--surface)" : "transparent",
                    color: themeMode === mode ? "var(--ink)" : "var(--muted)",
                    boxShadow: themeMode === mode ? "var(--shadow-subtle)" : "none",
                  }}
                >
                  {mode === "light" ? "Light" : "Dark"}
                </button>
              ))}
            </div>

            <div
              className="flex items-center justify-between px-1 text-[10.5px] tabular-nums"
              style={{ color: "var(--muted)" }}
            >
              <span>Clean Design · v1.0</span>
              <span>2026</span>
            </div>
          </div>
        </aside>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 h-9 px-4 rounded-full text-[12px] font-medium cursor-pointer backdrop-blur-md border border-white/15 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
            style={{
              backgroundColor: "rgba(14,16,21,0.88)",
              color: "#FFFFFF",
              boxShadow: "0 12px 32px rgba(0,0,0,0.32)",
            }}
          >
            Mostrar menu (F)
          </button>
        )}

        {/* Main Rounded Stage */}
        <main
          className={`pt-2 lg:pt-3 p-2 sm:p-3 stage-main ${
            sidebarCollapsed ? "is-expanded" : ""
          }`}
        >
          <div
            className="overflow-clip border"
            style={{
              borderRadius: "var(--radius-stage)",
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              boxShadow: "var(--shadow-stage)",
            }}
          >
            {/* 01 · FULL-VIEWPORT HERO */}
            <section
              id="abertura"
              className="relative min-h-[calc(100vh-24px)] flex flex-col justify-between px-8 pt-8 pb-12 sm:px-10 sm:pt-10 sm:pb-14 lg:px-12 lg:pt-11 lg:pb-14 overflow-hidden text-white"
              style={{
                background: `linear-gradient(145deg, #0A1210 0%, ${accentHex} 100%)`,
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 45% at 54% 48%, rgba(110,231,183,0.18) 0%, transparent 72%)",
                }}
              />
              <InteractiveHalftoneCanvas accentHex="#6EE7B7" />

              <div className="relative z-10 flex-1 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-4 cm-hero-stagger">
                  <div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/brands/clean-design/logo-clean-white.svg"
                      alt="Clean Design"
                      className="h-9 sm:h-11 w-auto object-contain"
                    />
                  </div>

                  <div className="flex items-center gap-6 text-[12px] text-white/80 tabular-nums">
                    <span className="hidden sm:inline">Assessoria de Marca & Tecnologia</span>
                    <span>{presentation.client.dateLabel}</span>
                  </div>
                </div>

                <div className="mt-auto pt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                  <div className="lg:col-span-7 pb-1 cm-hero-stagger">
                    <h1
                      style={{
                        fontSize: "var(--text-hero)",
                        fontWeight: 500,
                        lineHeight: 0.98,
                        letterSpacing: "-0.045em",
                        color: "#FFFFFF",
                      }}
                    >
                      Assessoria
                      <br />
                      comercial
                    </h1>
                  </div>

                  <div className="lg:col-span-5 space-y-6 cm-hero-stagger">
                    <p className="text-[14px] sm:text-[15px] max-w-[380px] leading-[1.55] text-white/88">
                      Marca, presença digital e tecnologia em uma única assessoria.
                    </p>

                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: "06", label: "entregas", target: "demonstracoes" },
                        { value: "04", label: "etapas", target: "metodo" },
                        { value: "01", label: "ecossistema", target: "assessoria" },
                      ].map((stat) => (
                        <button
                          key={stat.label}
                          type="button"
                          onClick={() => handleNavigate(stat.target)}
                          className="text-left p-2.5 -m-2 rounded-xl cursor-pointer transition-[background-color,transform] duration-200 ease-[var(--ease-out)] hover:bg-white/10 hover:-translate-y-0.5 active:scale-[0.97]"
                        >
                          <div className="text-[22px] font-medium tabular-nums tracking-[-0.02em] leading-none">
                            {stat.value}
                          </div>
                          <div className="text-[11.5px] mt-1.5 text-white/75">
                            {stat.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 02 · CENÁRIO ATUAL VS ASSESSORIA CLEAN */}
            <BeforeAfterSection />

            {/* 03 · A ASSESSORIA (ONE SERENE SEGMENT LENS, ZERO CLUTTER) */}
            <BrandMediaSection
              id="assessoria"
              title="Assessoria"
              subtitle="Escolha o perfil."
            >
              <div className="cm-reveal space-y-5">
                {/* Single Refined Segmented Control with Gliding Pill */}
                <div
                  ref={segmentListRef}
                  className="relative inline-flex flex-wrap p-1 rounded-full gap-1 border"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--rule)",
                    boxShadow: "var(--shadow-subtle)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-1 bottom-1 rounded-full pointer-events-none"
                    style={{
                      left: 0,
                      width: `${pillStyle.width}px`,
                      opacity: pillStyle.ready ? 1 : 0,
                      backgroundColor: "var(--ink)",
                      transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                      transition: pillStyle.ready
                        ? "transform 360ms cubic-bezier(0.23, 1, 0.32, 1), width 360ms cubic-bezier(0.23, 1, 0.32, 1)"
                        : "none",
                    }}
                  />
                  {SEGMENT_LENSES.map((lens) => {
                    const active = lens.id === activeLens.id;
                    return (
                      <button
                        key={lens.id}
                        type="button"
                        data-profile={lens.id}
                        onClick={() => setSelectedProfile(lens.id)}
                        className="relative z-10 h-9 px-5 rounded-full text-[12.5px] font-medium cursor-pointer bg-transparent transition-colors duration-200 active:scale-[0.98]"
                        style={{
                          color: active ? "var(--surface)" : "var(--muted)",
                        }}
                      >
                        {lens.label}
                      </button>
                    );
                  })}
                </div>

                {/* Craft Asymmetric Editorial Card (Dark Visual Left + Clean 3-Row Outcome Right) */}
                <div
                  key={activeLens.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch cm-panel-swap"
                >
                  <div
                    className="lg:col-span-7 relative rounded-2xl border border-white/10 overflow-hidden p-8 sm:p-11 flex flex-col justify-between min-h-[380px] text-white group"
                    style={{ backgroundColor: "#0D0E12" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeLens.image}
                      alt={activeLens.label}
                      className="absolute inset-0 w-full h-full object-cover opacity-45 scale-[1.02] transition-transform duration-1000 ease-[var(--ease-out)] group-hover:scale-[1.05] pointer-events-none"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(13,14,18,0.45) 0%, rgba(13,14,18,0.88) 100%)",
                      }}
                    />

                    <div className="relative z-10 flex items-center text-[11.5px] text-white/70">
                      <span>{activeLens.label}</span>
                    </div>

                    <div className="relative z-10 space-y-4 my-8 max-w-xl">
                      <h3
                        className="font-medium tracking-[-0.035em] leading-[1.08] text-white"
                        style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.35rem)" }}
                      >
                        {activeLens.headline}
                      </h3>
                      <p className="text-[14px] leading-[1.6] text-white/78">
                        {activeLens.subline}
                      </p>
                    </div>

                    <div className="relative z-10">
                      <button
                        type="button"
                        onClick={() => setOpenDemoId(activeLens.primaryDemo)}
                        className="h-10 px-5 rounded-full bg-white text-[#0D0E12] text-[12px] font-medium cursor-pointer transition-[background-color,transform] duration-200 hover:bg-white/92 hover:scale-[1.02] active:scale-[0.97]"
                      >
                        {activeLens.primaryDemoLabel}
                      </button>
                    </div>
                  </div>

                  {/* Right: Quiet Architectural 3-Row Stack */}
                  <div
                    className="lg:col-span-5 rounded-2xl border px-7 sm:px-8 flex flex-col justify-center divide-y"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--rule)",
                      boxShadow: "var(--shadow-card)",
                    }}
                  >
                    {activeLens.highlights.map((item) => (
                      <div
                        key={item.index}
                        className="py-6 space-y-1.5"
                        style={{ borderColor: "var(--rule)" }}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <div
                            className="text-[15.5px] font-medium tracking-[-0.02em]"
                            style={{ color: "var(--ink)" }}
                          >
                            {item.title}
                          </div>
                          <span
                            className="text-[11px] font-medium tabular-nums shrink-0"
                            style={{ color: "var(--brand)" }}
                          >
                            {item.index}
                          </span>
                        </div>
                        <p
                          className="text-[13px] leading-[1.55]"
                          style={{ color: "var(--muted)" }}
                        >
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </BrandMediaSection>

            {/* 03 · PORTFÓLIO DE ENTREGAS (BORDERLESS VISUAL GALLERY) */}
            <ChapterBanner
              title="Portfólio"
              thesis="Seis frentes em uso real."
              imageUrl="/brands/subba/03_SUBBA_Cartaz_de_campanha.webp"
            />

            <BrandMediaSection
              id="demonstracoes"
              title="Portfólio"
              subtitle="Clique para explorar."
            >
              <div className="cm-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {DEMO_MODULES.map((mod, idx) => (
                  <figure
                    key={mod.id}
                    onClick={() => setOpenDemoId(mod.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setOpenDemoId(mod.id);
                      }
                    }}
                    className="group relative rounded-2xl border overflow-hidden aspect-[4/3] cursor-pointer bg-black/10 transition-[transform,border-color,box-shadow] duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 active:scale-[0.985]"
                    style={{
                      borderColor: "var(--rule)",
                      boxShadow: "var(--shadow-card)",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={DEMO_THUMBNAILS[mod.id]}
                      alt={mod.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(10,11,14,0.08) 0%, rgba(10,11,14,0.16) 50%, rgba(10,11,14,0.82) 100%)",
                      }}
                    />

                    <span
                      aria-hidden="true"
                      className="absolute top-3.5 right-3.5 px-2.5 h-6 rounded-full text-[10.5px] font-medium text-white backdrop-blur-md border border-white/15 bg-black/45 opacity-0 translate-y-0.5 transition-[opacity,transform] duration-200 group-hover:opacity-100 group-hover:translate-y-0 inline-flex items-center gap-1"
                    >
                      Explorar
                    </span>

                    <figcaption className="absolute inset-x-0 bottom-0 p-5 text-white flex items-baseline justify-between gap-3">
                      <div className="text-[16px] font-medium tracking-[-0.02em] leading-snug">
                        {mod.title}
                      </div>
                      <span className="text-[11px] tabular-nums text-white/60 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </BrandMediaSection>

            {/* 04 · DEMONSTRAÇÃO PRINCIPAL: APP DE TREINO */}
            <ChapterBanner
              title="Aplicativo"
              thesis="Sua marca no bolso do aluno."
              imageUrl="/brands/subba/08_SUBBA_Assinatura_no_celular.webp"
              dark
            />

            <BrandMediaSection
              id="app-treino"
              title="App ao vivo"
              subtitle="Personalize nome e cor na hora."
              dark
            >
              <div className="cm-reveal">
                <WorkoutAppDemo
                  initialBrandName="Studio Personal"
                  initialColor={accentHex}
                />
              </div>
            </BrandMediaSection>

            {/* 05 · SIMULADOR DE ESCALA & COMPARATIVO */}
            <ScaleSimulatorSection />
            <ComparisonSection />

            {/* 06 · PROCESSO DE ENTREGA */}
            <BrandMediaSection
              id="metodo"
              title="Processo"
              subtitle="Quatro etapas claras."
            >
              <div
                className="cm-reveal rounded-2xl border px-7 sm:px-10 divide-y"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--rule)",
                  boxShadow: "var(--shadow-card)",
                }}
              >
                {CLEAN_OPENING.etapasProcesso.map((etapa, idx) => (
                  <div
                    key={etapa.step}
                    className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
                    style={{ borderColor: "var(--rule)" }}
                  >
                    <div
                      className="md:col-span-2 flex items-center gap-2.5 text-[12px] tabular-nums"
                      style={{ color: "var(--muted)" }}
                    >
                      <span className="font-medium" style={{ color: "var(--brand)" }}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="opacity-35">·</span>
                      <span>{etapa.timeline}</span>
                    </div>
                    <div
                      className="md:col-span-4 text-[17px] font-medium tracking-[-0.025em]"
                      style={{ color: "var(--ink)" }}
                    >
                      {etapa.title}
                    </div>
                    <p
                      className="md:col-span-6 text-[13.5px] leading-[1.58]"
                      style={{ color: "var(--muted)" }}
                    >
                      {etapa.detail}
                    </p>
                  </div>
                ))}
              </div>
            </BrandMediaSection>

            {/* 07 · FORMATOS DA ASSESSORIA & FAQ */}
            <AdvisoryTiersAndFaqSection
              contactUrl={
                presentation.commercial.contactCtaUrl || "https://wa.me/5521981940538"
              }
              accentHex={accentHex}
            />

            {/* Full-Bleed Photographic Closing Card */}
            <div
              className="px-8 sm:px-10 lg:px-12 pb-12"
              style={{ backgroundColor: "var(--stage-bg, var(--shell-bg))" }}
            >
              <div className="cm-reveal relative rounded-2xl border border-white/12 overflow-hidden min-h-[340px] flex flex-col justify-between p-8 sm:p-10 lg:p-12 text-white select-none group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brands/subba/12_SUBBA_Sinalizacao_de_recepcao.webp"
                  alt="Clean Design"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-[var(--ease-out)] group-hover:scale-[1.025] pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(10,12,12,0.52) 0%, rgba(10,12,12,0.46) 45%, rgba(10,12,12,0.88) 100%)",
                  }}
                />
                <div className="relative z-10 max-w-2xl">
                  <h2
                    className="font-medium tracking-[-0.045em] leading-[1.02]"
                    style={{ fontSize: "clamp(2rem, 4.2vw, 3.5rem)" }}
                  >
                    <span className="text-white block">Clean Design.</span>
                    <span className="text-white/60 block">Sua marca no próximo nível.</span>
                  </h2>
                </div>
                <div className="relative z-10 mt-12 flex items-end justify-end">
                  <a
                    href={presentation.commercial.contactCtaUrl || "https://wa.me/5521981940538"}
                    target="_blank"
                    rel="noreferrer"
                    className="h-10 px-6 rounded-full bg-white text-[#0B0D12] text-[12px] font-medium inline-flex items-center hover:bg-white/92 transition-[background-color,transform] duration-200 hover:scale-[1.02] active:scale-[0.97] shrink-0"
                  >
                    Montar proposta
                  </a>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Discreet Floating Seller Roteiro Drawer (OFF by default) */}
        {sellerGuideOpen && (
          <div
            className="fixed bottom-5 right-5 z-50 w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl p-5 border text-white space-y-3 backdrop-blur-xl"
            style={{
              backgroundColor: "rgba(13,14,18,0.92)",
              borderColor: "rgba(255,255,255,0.14)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.42)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                Roteiro do vendedor
              </span>
              <button
                type="button"
                onClick={() => setSellerGuideOpen(false)}
                className="text-xs text-white/60 hover:text-white cursor-pointer"
              >
                Ocultar
              </button>
            </div>
            <ul className="space-y-1.5 text-[12px] leading-[1.45] text-white/85">
              {CLEAN_OPENING.roteiroVendedor.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
            <div className="pt-2 border-t border-white/10 text-[11.5px] text-white/70">
              Perguntas-chave: <em className="text-white/90">“O que fez você procurar a Clean agora?”</em> ·{" "}
              <em className="text-white/90">“O que quer transformar na marca?”</em>
            </div>
          </div>
        )}

        <DemoOverlayModal
          demoId={openDemoId}
          clientName={activeLens.label}
          accentHex={accentHex}
          onClose={() => setOpenDemoId(null)}
        />
      </div>
    </LenisProvider>
  );
}
