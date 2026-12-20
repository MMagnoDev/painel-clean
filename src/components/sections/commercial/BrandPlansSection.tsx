"use client";

import React, { useEffect, useState } from "react";
import type { BrandIdentity } from "@/domain/brand";
import type { CommercialProposal } from "@/domain/commercial";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";
import { isExternalHttpUrl, sanitizeSafeHref } from "@/lib/security";

interface BrandPlansSectionProps {
  brand: BrandIdentity;
  clientName?: string;
  proposal: CommercialProposal;
}

export function BrandPlansSection({ brand, clientName, proposal }: BrandPlansSectionProps) {
  const defaultPlan =
    proposal.plans.find((p) => p.highlighted)?.id ?? proposal.plans[0]?.id ?? "";
  const [selectedPlanId, setSelectedPlanId] = useState<string>(defaultPlan);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!proposal.plans.some((p) => p.id === selectedPlanId)) {
      setSelectedPlanId(defaultPlan);
    }
  }, [proposal.plans, selectedPlanId, defaultPlan]);

  const selectedPlan =
    proposal.plans.find((p) => p.id === selectedPlanId) ?? proposal.plans[0];

  const handleCopySummary = async () => {
    if (!selectedPlan) return;
    const company = clientName || brand.name;
    const lines = [
      `Proposta de Marca — ${company}`,
      `Plano selecionado: ${selectedPlan.name}`,
      `Investimento: ${selectedPlan.priceLabel} (${selectedPlan.cadence})`,
      `Prazo estimado: ${selectedPlan.timeline}`,
      "",
      "Principais entregas:",
      ...selectedPlan.features.map((f) => `• ${f}`),
    ];
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 1800);
  };

  return (
    <BrandMediaSection
      id="planos"
      title={proposal.plansTitle}
      subtitle={proposal.plansSubtitle}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {proposal.plans.map((plan) => {
            const isSelected = plan.id === selectedPlanId;
            const isAccent = isSelected || Boolean(plan.highlighted);

            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlanId(plan.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedPlanId(plan.id);
                  }
                }}
                className="bm-card-interactive min-h-[460px] rounded-2xl p-7 sm:p-8 flex flex-col justify-between cursor-pointer border"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: isSelected
                    ? "var(--brand)"
                    : plan.highlighted
                      ? "color-mix(in srgb, var(--brand) 42%, var(--rule))"
                      : "var(--rule)",
                  boxShadow: isSelected
                    ? "0 14px 34px -18px color-mix(in srgb, var(--brand) 45%, transparent)"
                    : "var(--shadow-subtle)",
                }}
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-2 min-h-[26px]">
                    <span
                      className="text-[14px] font-semibold tracking-[-0.015em]"
                      style={{ color: "var(--ink)" }}
                    >
                      {plan.name}
                    </span>
                    {plan.badge && (
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[10.5px] font-medium text-white"
                        style={{ backgroundColor: "var(--brand)" }}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <div
                      className="tabular-nums"
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: "clamp(2rem, 3vw, 2.75rem)",
                        fontWeight: 500,
                        letterSpacing: "-0.04em",
                        lineHeight: 1.05,
                        color: "var(--ink)",
                      }}
                    >
                      {plan.priceLabel}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px]">
                      <span style={{ color: "var(--muted)" }}>{plan.cadence}</span>
                      <span className="opacity-40">·</span>
                      <span
                        className="px-2 py-0.5 rounded-full font-medium tabular-nums"
                        style={{
                          backgroundColor: "var(--surface-recessed)",
                          color: "var(--ink-2)",
                        }}
                      >
                        {plan.timeline}
                      </span>
                    </div>
                  </div>

                  <p className="text-[13px] leading-[1.55]" style={{ color: "var(--muted)" }}>
                    {plan.summary}
                  </p>

                  <div className="pt-4 border-t" style={{ borderColor: "var(--rule)" }}>
                    <ul className="space-y-2.5">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-[12.5px] leading-[1.45]"
                          style={{ color: "var(--ink-2)" }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                            className="shrink-0 mt-0.5"
                            style={{ color: isAccent ? "var(--brand)" : "var(--muted)" }}
                          >
                            <path
                              d="M3.5 8.5L6.5 11.5L12.5 4.5"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-7">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPlanId(plan.id);
                    }}
                    className={
                      isAccent
                        ? "btn-bm-primary w-full h-11 cursor-pointer"
                        : "w-full h-11 rounded-full text-[12px] font-semibold uppercase tracking-[0.08em] btn-press cursor-pointer"
                    }
                    style={
                      isAccent
                        ? undefined
                        : {
                            backgroundColor: "var(--surface-recessed)",
                            color: "var(--ink)",
                          }
                    }
                  >
                    {isSelected ? "Selecionado" : plan.ctaLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Commercial Closing Bar */}
        {selectedPlan && (
          <div
            className="rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            style={{
              backgroundColor: "var(--surface)",
              boxShadow: "var(--shadow-subtle)",
            }}
          >
            <div className="space-y-1">
              <div className="text-[11px] font-medium uppercase tracking-[0.08em]" style={{ color: "var(--muted)" }}>
                Plano em foco para {clientName || brand.name}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]">
                <span className="font-semibold" style={{ color: "var(--ink)" }}>
                  {selectedPlan.name}
                </span>
                <span className="opacity-35">·</span>
                <span className="tabular-nums font-medium" style={{ color: "var(--brand)" }}>
                  {selectedPlan.priceLabel}
                </span>
                <span className="opacity-35">·</span>
                <span style={{ color: "var(--muted)" }}>{selectedPlan.timeline}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopySummary}
                className="px-4 h-10 rounded-full text-[12px] font-medium btn-press cursor-pointer"
                style={{
                  backgroundColor: "var(--surface-recessed)",
                  color: "var(--ink)",
                }}
              >
                {copiedSummary ? "Resumo copiado" : "Copiar resumo da proposta"}
              </button>

              {proposal.contactCtaLabel && (() => {
                const safeHref = sanitizeSafeHref(
                  proposal.contactCtaUrl,
                  "#brand-kit"
                );
                const isExternal = isExternalHttpUrl(safeHref);
                return (
                  <a
                    href={safeHref}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="btn-bm-primary px-6 h-10 cursor-pointer"
                  >
                    {proposal.contactCtaLabel}
                  </a>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </BrandMediaSection>
  );
}
