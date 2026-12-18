"use client";

import React, { useState } from "react";
import { SectionShell } from "../SectionShell";

type FilterState = "todos" | "aprovado" | "revisao";

const DASHBOARD_ITEMS = [
  { id: "KT-01", item: "Símbolo vetorial (SVG)", status: "aprovado", spec: "v1.0 · 4 variantes" },
  { id: "KT-02", item: "Escala tipográfica", status: "aprovado", spec: "Hedvig + Public Sans" },
  { id: "KT-03", item: "Manual impresso A4", status: "revisao", spec: "Prova gráfica" },
  { id: "KT-04", item: "Tokens CSS", status: "aprovado", spec: "AA verificado" },
] as const;

export function ComponentsSection() {
  const [filter, setFilter] = useState<FilterState>("todos");
  const [inputVal, setInputVal] = useState("");
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const visibleItems =
    filter === "todos"
      ? DASHBOARD_ITEMS
      : DASHBOARD_ITEMS.filter((row) => row.status === filter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    setSavedNote(`Especificação registrada: "${inputVal.trim()}"`);
    setInputVal("");
  };

  return (
    <SectionShell
      id="componentes"
      number="12"
      title="Componentes"
      description="Controles de interface construídos exclusivamente com os design tokens oficiais: borda de 1px, raio de 2px a 3px e resposta tátil de 150ms."
      band="paper-2"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Buttons, Badges & Inputs */}
        <div
          className="lg:col-span-5 border p-6 space-y-6"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div>
            <div className="text-xs mb-3" style={{ color: "var(--color-muted)" }}>
              Botões oficiais
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="px-5 h-11 text-sm font-medium btn-press cursor-pointer"
                style={{
                  backgroundColor: "var(--color-accent)",
                  color: "var(--color-accent-ink)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                Ação primária
              </button>
              <button
                type="button"
                className="px-5 h-11 text-sm font-medium border btn-press cursor-pointer"
                style={{
                  borderColor: "var(--color-ink)",
                  backgroundColor: "var(--color-paper-hi)",
                  color: "var(--color-ink)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                Secundário
              </button>
              <button
                type="button"
                className="px-4 h-11 text-sm font-medium border btn-press cursor-pointer"
                style={{
                  borderColor: "var(--color-rule)",
                  backgroundColor: "transparent",
                  color: "var(--color-ink-2)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                Neutro
              </button>
            </div>
          </div>

          <div>
            <div className="text-xs mb-3" style={{ color: "var(--color-muted)" }}>
              Badges de status
            </div>
            <div className="flex flex-wrap gap-2">
              <span
                className="px-2.5 py-1 text-xs font-medium border"
                style={{
                  borderColor: "var(--color-success)",
                  color: "var(--color-success)",
                  borderRadius: "var(--radius-pill)",
                }}
              >
                Aprovado
              </span>
              <span
                className="px-2.5 py-1 text-xs font-medium border"
                style={{
                  borderColor: "var(--color-accent)",
                  color: "var(--color-ink)",
                  borderRadius: "var(--radius-pill)",
                }}
              >
                Em revisão
              </span>
              <span
                className="px-2.5 py-1 text-xs font-medium border"
                style={{
                  borderColor: "var(--color-rule)",
                  color: "var(--color-muted)",
                  borderRadius: "var(--radius-pill)",
                }}
              >
                Rascunho
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2.5">
            <label
              htmlFor="spec-input"
              className="block text-xs"
              style={{ color: "var(--color-muted)" }}
            >
              Campo de entrada funcional
            </label>
            <div className="flex gap-2">
              <input
                id="spec-input"
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Ex.: Nova peça gráfica"
                className="flex-1 h-10 px-3 text-sm border"
                style={{
                  borderColor: "var(--color-muted)",
                  borderRadius: "var(--radius-card)",
                  backgroundColor: "var(--color-paper)",
                  color: "var(--color-ink)",
                }}
              />
              <button
                type="submit"
                className="px-4 h-10 text-sm font-medium border btn-press cursor-pointer"
                style={{
                  borderColor: "var(--color-ink)",
                  backgroundColor: "var(--color-ink)",
                  color: "var(--color-paper)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                Salvar
              </button>
            </div>
            {savedNote && (
              <p className="text-xs" style={{ color: "var(--color-success)" }}>
                {savedNote}
              </p>
            )}
          </form>
        </div>

        {/* Mini Dashboard */}
        <div
          className="lg:col-span-7 border p-6 flex flex-col justify-between crop-frame"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b" style={{ borderColor: "var(--color-rule)" }}>
            <div>
              <div className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
                Painel de conformidade do sistema
              </div>
              <div className="text-xs" style={{ color: "var(--color-muted)" }}>
                Filtre os itens da especificação
              </div>
            </div>

            <div className="flex gap-1.5">
              {(["todos", "aprovado", "revisao"] as FilterState[]).map((state) => {
                const active = filter === state;
                return (
                  <button
                    key={state}
                    type="button"
                    onClick={() => setFilter(state)}
                    className="px-3 py-1.5 text-xs font-medium border btn-press cursor-pointer"
                    style={{
                      borderColor: active ? "var(--color-ink)" : "var(--color-rule)",
                      backgroundColor: active ? "var(--color-ink)" : "var(--color-paper)",
                      color: active ? "var(--color-paper)" : "var(--color-ink-2)",
                      borderRadius: "var(--radius-sm)",
                    }}
                  >
                    {state === "todos" ? "Todos" : state === "aprovado" ? "Aprovados" : "Em revisão"}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y" style={{ borderColor: "var(--color-rule)" }}>
            {visibleItems.map((row) => (
              <div
                key={row.id}
                className="py-3 flex items-center justify-between gap-4 text-sm"
                style={{ borderColor: "var(--color-rule)" }}
              >
                <div className="flex items-center gap-3">
                  <span className="tabular-nums text-xs" style={{ color: "var(--color-muted)" }}>
                    {row.id}
                  </span>
                  <span style={{ color: "var(--color-ink)" }}>{row.item}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs hidden sm:inline" style={{ color: "var(--color-muted)" }}>
                    {row.spec}
                  </span>
                  <span
                    className="px-2 py-0.5 text-xs border"
                    style={{
                      borderRadius: "var(--radius-pill)",
                      borderColor:
                        row.status === "aprovado" ? "var(--color-success)" : "var(--color-accent)",
                      color: row.status === "aprovado" ? "var(--color-success)" : "var(--color-ink)",
                    }}
                  >
                    {row.status === "aprovado" ? "Aprovado" : "Revisão"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
