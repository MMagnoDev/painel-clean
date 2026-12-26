"use client";

import React, { useState } from "react";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

function formatBrl(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

const BEFORE_AFTER_ITEMS = [
  {
    before: "Visual abaixo do valor cobrado",
    after: "Identidade que sustenta o preço",
  },
  {
    before: "Orçamentos perdidos no WhatsApp",
    after: "Site e funil organizados",
  },
  {
    before: "PDFs soltos a cada contato",
    after: "Brand Portal pronto em segundos",
  },
  {
    before: "Crescimento preso à agenda",
    after: "App próprio para escalar",
  },
];

export function BeforeAfterSection() {
  return (
    <BrandMediaSection
      id="cenario"
      title="Antes e depois"
      subtitle="O que muda quando a marca trabalha como sistema."
    >
      <div className="cm-reveal grid grid-cols-1 lg:grid-cols-2 gap-3.5 items-stretch">
        {/* Left: Quiet Friction Surface */}
        <div
          className="rounded-2xl border p-8 sm:p-10 flex flex-col justify-between gap-8"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div
              className="text-[16px] font-medium tracking-[-0.02em]"
              style={{ color: "var(--muted)" }}
            >
              Sem estrutura
            </div>
            <span
              className="text-[11px] font-medium tabular-nums"
              style={{ color: "var(--muted)", opacity: 0.7 }}
            >
              Antes
            </span>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--rule)" }}>
            {BEFORE_AFTER_ITEMS.map((item) => (
              <div
                key={item.before}
                className="py-4 flex items-center gap-3 first:pt-0 last:pb-0"
                style={{ borderColor: "var(--rule)" }}
              >
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: "var(--surface-recessed)",
                    color: "var(--muted)",
                  }}
                >
                  <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                    <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </span>
                <p
                  className="text-[14px] leading-[1.55]"
                  style={{ color: "var(--muted)" }}
                >
                  {item.before}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: High-Contrast Clean Advisory Surface */}
        <div
          className="rounded-2xl border border-white/10 p-8 sm:p-10 flex flex-col justify-between gap-8 text-white"
          style={{
            backgroundColor: "#0D0E12",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="text-[16px] font-medium tracking-[-0.02em] text-white">
              Com a Clean
            </div>
            <span className="text-[11px] font-medium tabular-nums text-white/55">
              Depois
            </span>
          </div>
          <div className="divide-y divide-white/10">
            {BEFORE_AFTER_ITEMS.map((item) => (
              <div
                key={item.after}
                className="py-4 flex items-center gap-3 first:pt-0 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 bg-white/12 text-white"
                >
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <p className="text-[14px] leading-[1.55] text-white/90">
                  {item.after}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}

export function ScaleSimulatorSection() {
  const [activeClients, setActiveClients] = useState(15);
  const [avgTicket, setAvgTicket] = useState(450);
  const [extraClients, setExtraClients] = useState(15);

  const currentMonthly = activeClients * avgTicket;
  const projectedMonthly = (activeClients + extraClients) * avgTicket;
  const annualDelta = (projectedMonthly - currentMonthly) * 12;

  return (
    <BrandMediaSection
      id="escala"
      title="Escala"
      subtitle="Simule o impacto da operação digital."
    >
      <div className="cm-reveal grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left: Calm Slider Controls */}
        <div
          className="lg:col-span-6 rounded-2xl border p-8 sm:p-10 flex flex-col justify-center gap-8"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <label className="space-y-3 block">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[13.5px]" style={{ color: "var(--ink-2)" }}>
                Clientes ativos
              </span>
              <span
                className="text-[18px] font-medium tabular-nums tracking-[-0.02em]"
                style={{ color: "var(--ink)" }}
              >
                {activeClients}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={80}
              step={1}
              value={activeClients}
              onChange={(e) => setActiveClients(Number(e.target.value))}
              className="w-full accent-[var(--ink)] cursor-pointer"
            />
          </label>

          <label className="space-y-3 block">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[13.5px]" style={{ color: "var(--ink-2)" }}>
                Ticket médio
              </span>
              <span
                className="text-[18px] font-medium tabular-nums tracking-[-0.02em]"
                style={{ color: "var(--ink)" }}
              >
                {formatBrl(avgTicket)}
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={3000}
              step={50}
              value={avgTicket}
              onChange={(e) => setAvgTicket(Number(e.target.value))}
              className="w-full accent-[var(--ink)] cursor-pointer"
            />
          </label>

          <label className="space-y-3 block">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[13.5px]" style={{ color: "var(--ink-2)" }}>
                Novos clientes
              </span>
              <span
                className="text-[18px] font-medium tabular-nums tracking-[-0.02em]"
                style={{ color: "var(--brand)" }}
              >
                +{extraClients}
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={40}
              step={1}
              value={extraClients}
              onChange={(e) => setExtraClients(Number(e.target.value))}
              className="w-full accent-[var(--ink)] cursor-pointer"
            />
          </label>
        </div>

        {/* Right: Minimalist Dark Projection Output */}
        <div
          className="lg:col-span-6 rounded-2xl border border-white/10 p-8 sm:p-10 flex flex-col justify-between gap-10 text-white"
          style={{
            backgroundColor: "#0D0E12",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
          }}
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="text-[12.5px] text-white/60">
                Potencial mensal estruturado
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium tabular-nums bg-white/10 text-white/85">
                {activeClients + extraClients} clientes
              </span>
            </div>
            <div
              className="font-medium tabular-nums tracking-[-0.045em] leading-none text-white"
              style={{ fontSize: "clamp(2.5rem, 4.5vw, 3.75rem)" }}
            >
              {formatBrl(projectedMonthly)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10">
            <div className="space-y-1">
              <div className="text-[12px] text-white/55">Faturamento atual</div>
              <div className="text-[20px] font-medium tabular-nums tracking-[-0.02em] text-white/85">
                {formatBrl(currentMonthly)}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-[12px] text-white/55">Incremento anual</div>
              <div className="text-[20px] font-medium tabular-nums tracking-[-0.02em] text-white">
                +{formatBrl(annualDelta)}
              </div>
            </div>
          </div>

          <p className="text-[12px] text-white/48 leading-[1.5]">
            Projeção ilustrativa com seus números.
          </p>
        </div>
      </div>
    </BrandMediaSection>
  );
}

const COMPARISON_ROWS = [
  {
    criterion: "Unidade visual",
    freelancer: "Isoladas",
    agency: "Por demanda",
    clean: "Sistema único",
  },
  {
    criterion: "Comercial",
    freelancer: "Sem funil",
    agency: "Só posts",
    clean: "Site e CRM",
  },
  {
    criterion: "Tecnologia",
    freelancer: "Terceirizada",
    agency: "Rara",
    clean: "App próprio",
  },
  {
    criterion: "Prazos",
    freelancer: "Variáveis",
    agency: "Lentos",
    clean: "Visíveis",
  },
  {
    criterion: "Evolução",
    freelancer: "Pontual",
    agency: "Engessada",
    clean: "Contínua",
  },
];

export function ComparisonSection() {
  return (
    <BrandMediaSection
      id="comparativo"
      title="Comparativo"
      subtitle="Peças soltas ou sistema único."
    >
      <div
        className="cm-reveal rounded-2xl border overflow-x-auto"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--rule)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <table className="w-full min-w-[600px] text-left border-collapse">
          <thead>
            <tr className="border-b" style={{ borderColor: "var(--rule)" }}>
              <th
                className="py-5 px-7 text-[12px] font-medium"
                style={{ color: "var(--muted)" }}
              >
                Critério
              </th>
              <th
                className="py-5 px-6 text-[12px] font-medium"
                style={{ color: "var(--muted)" }}
              >
                Freelancers soltos
              </th>
              <th
                className="py-5 px-6 text-[12px] font-medium"
                style={{ color: "var(--muted)" }}
              >
                Agência tradicional
              </th>
              <th
                className="py-5 px-7 text-[12.5px] font-semibold"
                style={{
                  color: "var(--ink)",
                  backgroundColor: "var(--surface-2)",
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: "var(--brand)" }}
                  />
                  Assessoria Clean
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: "var(--rule)" }}>
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.criterion} style={{ borderColor: "var(--rule)" }}>
                <td
                  className="py-5 px-7 text-[14px] font-medium tracking-[-0.015em]"
                  style={{ color: "var(--ink)" }}
                >
                  {row.criterion}
                </td>
                <td
                  className="py-5 px-6 text-[13.5px]"
                  style={{ color: "var(--muted)" }}
                >
                  {row.freelancer}
                </td>
                <td
                  className="py-5 px-6 text-[13.5px]"
                  style={{ color: "var(--muted)" }}
                >
                  {row.agency}
                </td>
                <td
                  className="py-5 px-7 text-[13.5px] font-medium"
                  style={{
                    color: "var(--ink)",
                    backgroundColor: "var(--surface-2)",
                  }}
                >
                  {row.clean}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BrandMediaSection>
  );
}

interface AdvisoryTier {
  id: string;
  name: string;
  subtitle: string;
  features: string[];
  featured?: boolean;
}

const ADVISORY_TIERS: AdvisoryTier[] = [
  {
    id: "base",
    name: "Base",
    subtitle: "Marca e Site",
    features: [
      "Identidade visual",
      "Brand Portal",
      "Site comercial",
    ],
  },
  {
    id: "completa",
    name: "Completa",
    subtitle: "Marca e Vendas",
    features: [
      "Tudo da Base",
      "Ensaio IA e redes",
      "CRM da Clean",
      "Gestão de entregas",
    ],
    featured: true,
  },
  {
    id: "escala",
    name: "Escala",
    subtitle: "Marca e App",
    features: [
      "Tudo da Completa",
      "App personalizado",
      "Painel a distância",
      "Evolução contínua",
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: "Quando sai a primeira entrega?",
    a: "Diagnóstico na primeira semana e identidade entre a segunda e terceira.",
  },
  {
    q: "Preciso já ter logo ou site?",
    a: "Não. Criamos do zero ou evoluímos o que você já tem.",
  },
  {
    q: "O aplicativo leva a minha marca?",
    a: "Sim. Nome, logo e paleta totalmente adaptados ao seu negócio.",
  },
  {
    q: "Como acompanho o projeto?",
    a: "Etapas, responsáveis e prazos visíveis em tempo real na gestão Clean.",
  },
];

export function AdvisoryTiersAndFaqSection({
  contactUrl,
  accentHex,
}: {
  contactUrl: string;
  accentHex: string;
}) {
  const [selectedTier, setSelectedTier] = useState<string>("completa");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeTierObj =
    ADVISORY_TIERS.find((t) => t.id === selectedTier) ?? ADVISORY_TIERS[1];

  const baseContact = contactUrl.split("?")[0];
  const encodedMessage = encodeURIComponent(
    `Olá! Gostaria de avançar com a proposta da Assessoria Clean no formato ${activeTierObj.name} (${activeTierObj.subtitle}).`
  );
  const whatsappHref = `${baseContact}?text=${encodedMessage}`;

  return (
    <BrandMediaSection
      id="investimento"
      title="Formatos"
      subtitle="Escopo sob medida para o seu momento."
    >
      <div className="cm-reveal space-y-12">
        {/* 3 Clean Advisory Format Cards */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 items-stretch">
            {ADVISORY_TIERS.map((tier) => {
              const isSelected = selectedTier === tier.id;
              const isDark = Boolean(tier.featured) || isSelected;
              return (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTier(tier.id)}
                  className="text-left rounded-2xl border p-8 flex flex-col justify-between gap-10 cursor-pointer transition-[transform,background-color,border-color,box-shadow] duration-250 ease-[var(--ease-out)] hover:-translate-y-0.5 active:scale-[0.985]"
                  style={{
                    backgroundColor: isDark ? "#0D0E12" : "var(--surface)",
                    borderColor: isSelected
                      ? accentHex
                      : isDark
                        ? "rgba(255,255,255,0.12)"
                        : "var(--rule)",
                    color: isDark ? "#FFFFFF" : "var(--ink)",
                    boxShadow: isSelected
                      ? `0 0 0 1px ${accentHex}, var(--shadow-card)`
                      : "var(--shadow-card)",
                  }}
                >
                  <div className="space-y-2.5 w-full">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="text-[12px] font-medium"
                        style={{
                          color: isDark ? "rgba(255,255,255,0.6)" : "var(--muted)",
                        }}
                      >
                        {tier.subtitle}
                      </div>
                      {isSelected && (
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: accentHex }}
                        >
                          <svg width="10" height="10" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      )}
                    </div>
                    <h3 className="text-[28px] font-medium tracking-[-0.035em] leading-none">
                      {tier.name}
                    </h3>
                  </div>

                  <ul
                    className="space-y-2.5 pt-6 border-t w-full text-[13.5px]"
                    style={{
                      borderColor: isDark
                        ? "rgba(255,255,255,0.12)"
                        : "var(--rule)",
                      color: isDark ? "rgba(255,255,255,0.88)" : "var(--ink-2)",
                    }}
                  >
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2.5">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                          className="shrink-0"
                          style={{
                            color: isSelected
                              ? accentHex
                              : isDark
                                ? "rgba(255,255,255,0.55)"
                                : "var(--muted)",
                          }}
                        >
                          <path
                            d="M3.5 8.5L6.5 11.5L12.5 4.5"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>

          <div
            className="rounded-2xl border px-7 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="space-y-0.5">
              <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                Formato selecionado
              </div>
              <div
                className="text-[15px] font-medium tracking-[-0.015em]"
                style={{ color: "var(--ink)" }}
              >
                {activeTierObj.name} ({activeTierObj.subtitle})
              </div>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="btn-bm-dark h-10 px-6 shrink-0"
            >
              Solicitar proposta sob medida
            </a>
          </div>
        </div>

        {/* Minimalist FAQ Accordion */}
        <div className="space-y-5">
          <h3
            className="text-[20px] font-medium tracking-[-0.025em]"
            style={{ color: "var(--ink)" }}
          >
            Dúvidas frequentes
          </h3>
          <div
            className="rounded-2xl border px-7 sm:px-8 divide-y"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} style={{ borderColor: "var(--rule)" }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span
                      className="text-[15px] font-medium tracking-[-0.015em] transition-opacity duration-150 group-hover:opacity-80"
                      style={{ color: "var(--ink)" }}
                    >
                      {item.q}
                    </span>
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-[transform,background-color] duration-250 ease-[var(--ease-out)]"
                      style={{
                        backgroundColor: isOpen ? "var(--surface-recessed)" : "transparent",
                        color: "var(--muted)",
                        transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M8 3.25V12.75M3.25 8H12.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </span>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[var(--ease-out)] ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p
                        className="pb-6 text-[13.5px] leading-[1.6] max-w-3xl"
                        style={{ color: "var(--muted)" }}
                      >
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </BrandMediaSection>
  );
}
