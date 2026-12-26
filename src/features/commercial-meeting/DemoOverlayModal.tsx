"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { DEMO_MODULES, type DemoModuleId } from "./meeting-data";
import { WorkoutAppDemo } from "./WorkoutAppDemo";
import {
  pauseSmoothScroll,
  resumeSmoothScroll,
} from "@/components/layout/LenisProvider";

interface DemoOverlayModalProps {
  demoId: DemoModuleId | null;
  clientName?: string;
  accentHex?: string;
  onClose: () => void;
}

export function DemoOverlayModal({
  demoId,
  clientName,
  accentHex = "#0F766E",
  onClose,
}: DemoOverlayModalProps) {
  const [renderedDemoId, setRenderedDemoId] = useState<DemoModuleId | null>(demoId);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (demoId) {
      setRenderedDemoId(demoId);
      setIsClosing(false);
      return;
    }

    if (renderedDemoId) {
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setRenderedDemoId(null);
        setIsClosing(false);
        closeTimerRef.current = null;
      }, 280);
    }
  }, [demoId, renderedDemoId]);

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
      setRenderedDemoId(null);
      setIsClosing(false);
      closeTimerRef.current = null;
      onClose();
    }, 280);
  }, [isClosing, onClose]);

  useEffect(() => {
    if (!renderedDemoId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pauseSmoothScroll();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      resumeSmoothScroll();
    };
  }, [renderedDemoId, requestClose]);

  if (!renderedDemoId) return null;

  const meta = DEMO_MODULES.find((m) => m.id === renderedDemoId);
  const displayClient = clientName?.trim() || "Cliente";

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={meta?.title ?? "Demonstração"}
    >
      <div
        className={`fixed inset-0 bg-black/78 backdrop-blur-xl ${
          isClosing ? "cm-backdrop-out" : "cm-backdrop-in"
        }`}
        onClick={requestClose}
      />

      <div
        className={`relative z-10 w-full max-w-5xl max-h-[88vh] rounded-[22px] overflow-hidden flex flex-col border ${
          isClosing ? "cm-modal-out" : "cm-modal-in"
        }`}
        style={{
          backgroundColor: "var(--stage-bg, var(--shell-bg))",
          borderColor: "var(--rule-strong)",
          boxShadow: "0 32px 96px rgba(0,0,0,0.4)",
        }}
      >
        {/* Minimal Header */}
        <div
          className="px-6 sm:px-7 py-4 border-b flex items-center justify-between gap-4 shrink-0"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: accentHex }}
            />
            <h3
              className="text-[16px] font-medium tracking-[-0.02em] truncate"
              style={{ color: "var(--ink)" }}
            >
              {meta?.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex bm-kbd">ESC</span>
            <button
              type="button"
              onClick={requestClose}
              className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-[background-color,transform] duration-150 hover:bg-[var(--surface-recessed)] active:scale-[0.94] shrink-0"
              style={{
                color: "var(--ink-2)",
                borderColor: "var(--rule)",
              }}
              aria-label="Fechar"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M4 4L12 12M12 4L4 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable Demo Content */}
        <div
          data-lenis-prevent
          className="p-6 sm:p-8 overflow-y-auto overscroll-contain space-y-5 cm-panel-swap"
          style={{ animationDelay: isClosing ? "0ms" : "60ms" }}
        >
          {renderedDemoId === "app-treino" && (
            <WorkoutAppDemo
              initialBrandName={displayClient !== "Cliente" ? displayClient : "Studio Personal"}
              initialColor={accentHex}
            />
          )}

          {renderedDemoId === "identidade" && (
            <div className="space-y-4">
              {/* Top Brand System Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
                <div
                  className="lg:col-span-6 rounded-2xl border border-white/10 p-7 sm:p-8 flex flex-col justify-between gap-7 text-white"
                  style={{ backgroundColor: "#0D0E12" }}
                >
                  <div className="space-y-3">
                    <h4
                      className="font-medium tracking-[-0.035em] leading-[1.08] text-white"
                      style={{ fontSize: "clamp(1.45rem, 2.4vw, 1.95rem)" }}
                    >
                      Da essência ao sistema completo de marca.
                    </h4>
                    <p className="text-[13.5px] leading-[1.55] text-white/65">
                      Logo, universo visual, regras de uso e aplicações reais sob uma mesma direção.
                    </p>
                  </div>

                  <div className="space-y-5 pt-5 border-t border-white/10">
                    <div className="flex items-center justify-between gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/brands/subba/logo-horizontal.svg"
                        alt="SUBBA Marketing"
                        className="h-7 w-auto object-contain"
                      />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/brands/subba/simbolo.svg"
                        alt="Símbolo SUBBA"
                        className="h-7 w-auto object-contain"
                      />
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {["#2A120B", "#7C2D18", "#DB4F27", "#F49A6C"].map((hex) => (
                        <span
                          key={hex}
                          className="h-2.5 rounded-full"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  className="lg:col-span-6 rounded-2xl border px-6 sm:px-7 flex flex-col justify-center divide-y"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--rule)",
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  {[
                    { title: "Estratégia e posicionamento", detail: "Território, propósito e diferencial" },
                    { title: "Criação da logo", detail: "Símbolo, assinatura, grade e versões" },
                    { title: "Sistema cromático", detail: "Paleta com hierarquia e contraste" },
                    { title: "Tipografia e voz", detail: "Escala editorial e tom verbal" },
                    { title: "Grafismos e aplicações", detail: "Digital, papelaria, peças e sinalização" },
                    { title: "Brand Portal vivo", detail: "Manual interativo e kit vetorial" },
                  ].map((row) => (
                    <div
                      key={row.title}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4"
                      style={{ borderColor: "var(--rule)" }}
                    >
                      <span
                        className="text-[13.5px] font-medium tracking-[-0.015em]"
                        style={{ color: "var(--ink)" }}
                      >
                        {row.title}
                      </span>
                      <span
                        className="text-[12.5px] sm:text-right"
                        style={{ color: "var(--muted)" }}
                      >
                        {row.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real Applications Gallery */}
              <figure
                className="group relative rounded-2xl border overflow-hidden aspect-[21/9] bg-black/10"
                style={{ borderColor: "var(--rule)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brands/subba/01_SUBBA_Tablet.webp"
                  alt="Assinatura digital SUBBA Marketing"
                  className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.025]"
                />
              </figure>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {[
                  { src: "/brands/subba/03_SUBBA_Cartaz_de_campanha.webp", alt: "Campanha e grafismo" },
                  { src: "/brands/subba/04_SUBBA_Selo_em_vidro.webp", alt: "Selo em vidro" },
                  { src: "/brands/subba/12_SUBBA_Sinalizacao_de_recepcao.webp", alt: "Sinalização física" },
                ].map((img) => (
                  <figure
                    key={img.src}
                    className="group relative rounded-2xl border overflow-hidden aspect-[4/3] bg-black/10"
                    style={{ borderColor: "var(--rule)" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.035]"
                    />
                  </figure>
                ))}
              </div>

              {/* Quiet Footer Bar */}
              <div
                className="rounded-2xl border px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--rule)",
                  boxShadow: "var(--shadow-subtle)",
                }}
              >
                <span className="text-[13.5px]" style={{ color: "var(--muted)" }}>
                  Caso completo SUBBA Marketing
                </span>
                <Link
                  href="/p/subba-marketing"
                  target="_blank"
                  className="btn-bm-dark h-9 px-5 shrink-0"
                >
                  Explorar Brand Portal
                </Link>
              </div>
            </div>
          )}

          {renderedDemoId === "sites" && (
            <div className="space-y-4">
              <div
                className="rounded-2xl p-7 sm:p-9 border"
                style={{
                  backgroundColor: "#0D0E12",
                  borderColor: "rgba(255,255,255,0.1)",
                  color: "#FFFFFF",
                }}
              >
                <div className="flex items-center gap-2 pb-5 mb-7 border-b border-white/10">
                  <span className="w-2 h-2 rounded-full bg-white/20" />
                  <span className="w-2 h-2 rounded-full bg-white/20" />
                  <span className="w-2 h-2 rounded-full bg-white/20" />
                  <span className="ml-3 font-mono text-[11px] text-white/50">
                    https://{displayClient.toLowerCase().replace(/[^a-z0-9]/g, "") || "suamarca"}.com.br
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <h4
                      className="font-medium tracking-[-0.035em] leading-[1.08] text-white"
                      style={{ fontSize: "clamp(1.5rem, 2.6vw, 2.15rem)" }}
                    >
                      Presença profissional que transforma visitas em pedidos de orçamento.
                    </h4>
                    <p className="text-[13.5px] text-white/68 max-w-lg leading-[1.6]">
                      Serviços claros, casos reais e contato em um clique para quem chega ao seu site.
                    </p>
                    <div className="flex flex-wrap items-center gap-5 pt-1">
                      <span className="px-5 h-10 rounded-full inline-flex items-center text-[12px] font-medium bg-white text-[#0D0E12]">
                        Solicitar orçamento
                      </span>
                      <span className="text-[12.5px] text-white/60">
                        Ver projetos
                      </span>
                    </div>
                  </div>
                  <div className="lg:col-span-5 rounded-2xl border border-white/10 overflow-hidden aspect-[4/3] bg-white/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/brands/subba/08_SUBBA_Assinatura_no_celular.webp"
                      alt="Preview mobile e site"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div
                className="rounded-2xl border grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x overflow-hidden"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--rule)",
                  boxShadow: "var(--shadow-card)",
                }}
              >
                {[
                  {
                    title: "Primeira dobra clara",
                    desc: `Quem acessa entende em segundos o que ${displayClient} entrega e para quem trabalha.`,
                  },
                  {
                    title: "Projetos organizados",
                    desc: "Portfólio visual, diferenciais e dúvidas frequentes sem precisar enviar PDF.",
                  },
                  {
                    title: "Contato direto",
                    desc: "Caminho objetivo até o pedido de orçamento qualificado no WhatsApp.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-6 sm:p-7 space-y-1.5"
                    style={{ borderColor: "var(--rule)" }}
                  >
                    <div
                      className="text-[15px] font-medium tracking-[-0.02em]"
                      style={{ color: "var(--ink)" }}
                    >
                      {item.title}
                    </div>
                    <p
                      className="text-[13px] leading-[1.55]"
                      style={{ color: "var(--muted)" }}
                    >
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {renderedDemoId === "fotos-ia" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {[
                { src: "/brands/subba/10_SUBBA_Perfil_digital.webp", title: "Coerência no Instagram" },
                { src: "/brands/subba/11_SUBBA_Simbolo_entre_maos.webp", title: "Direção de arte editorial" },
                { src: "/brands/subba/04_SUBBA_Selo_em_vidro.webp", title: "Materialidade nos posts" },
              ].map((card) => (
                <figure
                  key={card.src}
                  className="group relative rounded-2xl border overflow-hidden bg-black/10 aspect-[3/4]"
                  style={{ borderColor: "var(--rule)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.src}
                    alt={card.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.035]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(10,11,14,0) 52%, rgba(10,11,14,0.82) 100%)",
                    }}
                  />
                  <figcaption className="absolute bottom-5 left-5 right-5 text-white text-[14.5px] font-medium tracking-[-0.015em]">
                    {card.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          {renderedDemoId === "crm" && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
              {[
                {
                  stage: "Novo contato",
                  leads: [
                    { name: "Marina Costa", origin: "Instagram", next: "Responder hoje, 14h" },
                    { name: "Rafael Mendes", origin: "Indicação", next: "Enviar apresentação" },
                  ],
                },
                {
                  stage: "Diagnóstico",
                  leads: [
                    { name: displayClient, origin: "Reunião ao vivo", next: "Montar proposta" },
                    { name: "Clínica Vitta", origin: "Google", next: "Retomar em 2 dias" },
                  ],
                },
                {
                  stage: "Proposta",
                  leads: [
                    { name: "Studio Forma", origin: "WhatsApp", next: "Follow-up amanhã, 10h" },
                  ],
                },
                {
                  stage: "Fechado",
                  leads: [
                    { name: "SUBBA Marketing", origin: "Assessoria", next: "Em produção" },
                  ],
                },
              ].map((col) => (
                <div key={col.stage} className="space-y-3">
                  <div className="flex items-baseline justify-between px-1">
                    <span
                      className="text-[12.5px] font-medium tracking-[-0.01em]"
                      style={{ color: "var(--ink)" }}
                    >
                      {col.stage}
                    </span>
                    <span
                      className="text-[11px] font-medium tabular-nums px-1.5 py-0.5 rounded-md"
                      style={{
                        backgroundColor: "var(--surface-recessed)",
                        color: "var(--muted)",
                      }}
                    >
                      {col.leads.length}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {col.leads.map((lead) => (
                      <div
                        key={lead.name}
                        className="rounded-2xl p-4 space-y-1.5 border"
                        style={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--rule)",
                          boxShadow: "var(--shadow-subtle)",
                        }}
                      >
                        <div
                          className="text-[13.5px] font-medium tracking-[-0.015em]"
                          style={{ color: "var(--ink)" }}
                        >
                          {lead.name}
                        </div>
                        <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                          {lead.origin}
                        </div>
                        <div
                          className="text-[11.5px] font-medium pt-2 border-t tabular-nums"
                          style={{ color: accentHex, borderColor: "var(--rule)" }}
                        >
                          {lead.next}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {renderedDemoId === "gestao" && (
            <div
              className="rounded-2xl border px-7 sm:px-8 divide-y"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--rule)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              {[
                { stage: "Diagnóstico e direção", owner: "Rafael e Comercial", due: "Concluído", active: false, done: true },
                { stage: "Identidade e Brand Portal", owner: "Magno, Design", due: "Em andamento, Sex 18h", active: true, done: false },
                { stage: "Site comercial", owner: "Time Web", due: "Previsto, Semana 4", active: false, done: false },
                { stage: "Aplicativo e CRM", owner: "Produto e Tech", due: "Previsto, Semana 5", active: false, done: false },
              ].map((row) => (
                <div
                  key={row.stage}
                  className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
                  style={{ borderColor: "var(--rule)" }}
                >
                  <div
                    className="sm:col-span-5 text-[15px] font-medium tracking-[-0.02em] flex items-center gap-2.5"
                    style={{ color: "var(--ink)" }}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: row.done
                          ? "var(--success)"
                          : row.active
                            ? accentHex
                            : "var(--rule-strong)",
                      }}
                    />
                    <span>{row.stage}</span>
                  </div>
                  <div
                    className="sm:col-span-4 text-[13px]"
                    style={{ color: "var(--muted)" }}
                  >
                    {row.owner}
                  </div>
                  <div
                    className="sm:col-span-3 sm:text-right text-[12.5px] font-medium tabular-nums"
                    style={{
                      color: row.done
                        ? "var(--success)"
                        : row.active
                          ? accentHex
                          : "var(--muted)",
                    }}
                  >
                    {row.due}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
