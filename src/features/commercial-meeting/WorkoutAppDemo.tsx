"use client";

import React, { useState } from "react";
import { WORKOUT_DEMO_DATA, type WorkoutExercise } from "./meeting-data";

interface WorkoutAppDemoProps {
  initialBrandName?: string;
  initialColor?: string;
}

const PRESET_COLORS = [
  { label: "Esmeralda", hex: "#0F766E" },
  { label: "Brasa", hex: "#DB4F27" },
  { label: "Azul", hex: "#1D4ED8" },
  { label: "Grafite", hex: "#18181B" },
];

export function WorkoutAppDemo({
  initialBrandName = "Studio Personal",
  initialColor = "#0F766E",
}: WorkoutAppDemoProps) {
  const [brandName, setBrandName] = useState(initialBrandName);
  const [accentColor, setAccentColor] = useState(initialColor);
  const [activeTab, setActiveTab] = useState<"hoje" | "anterior" | "evolucao">("hoje");
  const [selectedExercise, setSelectedExercise] = useState<WorkoutExercise>(
    WORKOUT_DEMO_DATA.exercises[0]
  );
  const [completedIds, setCompletedIds] = useState<string[]>(["ex-1"]);

  const toggleComplete = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const maxMinutes = Math.max(...WORKOUT_DEMO_DATA.exercises.map((e) => e.avgMinutes));
  const longestExercise = WORKOUT_DEMO_DATA.exercises.reduce((a, b) =>
    b.avgMinutes > a.avgMinutes ? b : a
  );
  const initials = (brandName.trim() || "SP")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Interactive Phone App Simulator */}
      <div className="lg:col-span-7 space-y-4">
        {/* Live White-Label Customization Bar */}
        <div
          className="rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Nome do personal / estúdio"
              aria-label="Personalizar nome no app"
              className="bm-input h-9 text-[12.5px] flex-1 min-w-[140px]"
            />
          </div>

          <div className="flex items-center gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.label}
                aria-label={`Cor ${c.label}`}
                aria-pressed={accentColor === c.hex}
                onClick={() => setAccentColor(c.hex)}
                className="w-6 h-6 rounded-full cursor-pointer transition-[transform,box-shadow] duration-150 hover:scale-110 active:scale-95"
                style={{
                  backgroundColor: c.hex,
                  boxShadow:
                    accentColor === c.hex
                      ? "0 0 0 2px var(--surface), 0 0 0 3.5px var(--ink)"
                      : "inset 0 0 0 1px rgba(255,255,255,0.2)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Phone Frame */}
        <div
          className="rounded-[28px] p-5 sm:p-6 border"
          style={{
            backgroundColor: "#141720",
            borderColor: "rgba(255,255,255,0.12)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.08), 0 24px 48px -20px rgba(0,0,0,0.6)",
            color: "#FFFFFF",
          }}
        >
          {/* App Top Bar */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[13px] font-semibold text-white shrink-0 transition-colors duration-250"
                style={{
                  backgroundColor: accentColor,
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22)",
                }}
              >
                {initials || "PT"}
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-medium truncate">
                  {brandName.trim() || "Studio Personal"}
                </div>
                <div className="text-[11px] text-white/55 truncate">
                  Aluno · {WORKOUT_DEMO_DATA.studentName}
                </div>
              </div>
            </div>
          </div>

          {/* App Navigation Tabs with GPU Sliding Indicator */}
          <div className="relative grid grid-cols-3 p-1 rounded-xl bg-white/[0.06] border border-white/[0.06] my-4">
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-1 rounded-lg pointer-events-none"
              style={{
                width: "calc((100% - 8px) / 3)",
                backgroundColor: accentColor,
                transform: `translate3d(${
                  (["hoje", "anterior", "evolucao"].indexOf(activeTab)) * 100
                }%, 0, 0)`,
                transition:
                  "transform 340ms cubic-bezier(0.23, 1, 0.32, 1), background-color 250ms ease",
              }}
            />
            {[
              { id: "hoje", label: "Treino do dia" },
              { id: "anterior", label: "Treino anterior" },
              { id: "evolucao", label: "Evolução & tempo" },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className="relative z-10 h-8 rounded-lg text-[11.5px] font-medium cursor-pointer bg-transparent transition-colors duration-200"
                  style={{
                    color: active ? "#FFFFFF" : "rgba(255,255,255,0.68)",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div key={activeTab} className="cm-panel-swap">
            {/* Tab 1: Sugestão de treino do dia */}
            {activeTab === "hoje" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-white/90">
                    {WORKOUT_DEMO_DATA.planName}
                  </span>
                  <span className="text-white/55 tabular-nums">
                    {completedIds.length}/{WORKOUT_DEMO_DATA.exercises.length} feitos
                  </span>
                </div>

                <div className="space-y-2">
                  {WORKOUT_DEMO_DATA.exercises.map((ex) => {
                    const done = completedIds.includes(ex.id);
                    const isSelected = selectedExercise.id === ex.id;
                    return (
                      <div
                        key={ex.id}
                        onClick={() => setSelectedExercise(ex)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedExercise(ex);
                          }
                        }}
                        className="rounded-xl p-3.5 cursor-pointer transition-[background-color,border-color,transform] duration-200 flex items-center justify-between gap-3 border active:scale-[0.99]"
                        style={{
                          backgroundColor: isSelected
                            ? "rgba(255,255,255,0.09)"
                            : "rgba(255,255,255,0.03)",
                          borderColor: isSelected
                            ? accentColor
                            : "rgba(255,255,255,0.07)",
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleComplete(ex.id);
                            }}
                            aria-label={`Marcar ${ex.name}`}
                            aria-pressed={done}
                            className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-[background-color,border-color,transform] duration-150 active:scale-90"
                            style={{
                              backgroundColor: done ? accentColor : "transparent",
                              borderColor: done ? accentColor : "rgba(255,255,255,0.3)",
                            }}
                          >
                            {done && (
                              <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </button>
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium truncate">
                              {ex.name}
                            </div>
                            <div className="text-[11px] text-white/55 tabular-nums">
                              {ex.sets} · {ex.reps} · descanso {ex.rest}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-[12px] font-medium tabular-nums">
                            {ex.todayLoad}
                          </div>
                          <div className="text-[10px] text-white/48">Ver tutorial</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 2: Consulta ao treino anterior */}
            {activeTab === "anterior" && (
              <div className="space-y-3">
                <div className="rounded-xl p-3.5 bg-white/[0.05] border border-white/[0.07] flex items-center justify-between text-[12px]">
                  <span className="text-white/88 font-medium">Última sessão registrada</span>
                  <span className="text-white/55 tabular-nums">{WORKOUT_DEMO_DATA.previousSessionDate}</span>
                </div>

                <div className="space-y-2">
                  {WORKOUT_DEMO_DATA.exercises.map((ex) => (
                    <div
                      key={ex.id}
                      className="rounded-xl p-3.5 bg-white/[0.03] border border-white/[0.07] flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-[13px] font-medium">{ex.name}</div>
                        <div className="text-[11px] text-white/55 tabular-nums">
                          {ex.sets} · {ex.reps} · {ex.avgMinutes} min gastos
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className="text-[11px] text-white/48">Anterior: {ex.lastLoad}</div>
                        <div
                          className="text-[12px] font-medium"
                          style={{ color: accentColor }}
                        >
                          Hoje: {ex.todayLoad}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Treinos concluídos, repetições, tempo total e gargalo por exercício */}
            {activeTab === "evolucao" && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { value: String(WORKOUT_DEMO_DATA.completedWorkouts), label: "Treinos concluídos" },
                    { value: WORKOUT_DEMO_DATA.totalRepsMonth.toLocaleString("pt-BR"), label: "Repetições" },
                    { value: WORKOUT_DEMO_DATA.totalTimeLabel, label: "Tempo total" },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl p-3 bg-white/[0.05] border border-white/[0.07]"
                    >
                      <div className="text-[18px] font-medium tabular-nums leading-none">
                        {metric.value}
                      </div>
                      <div className="text-[10.5px] text-white/55 mt-1.5">{metric.label}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl p-4 bg-white/[0.04] border border-white/[0.07] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-white/90">
                      Tempo médio por exercício
                    </span>
                    <span
                      className="text-[10.5px] px-2.5 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: `${accentColor}40`, color: "#FFFFFF" }}
                    >
                      Maior tempo: {longestExercise.name}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {WORKOUT_DEMO_DATA.exercises.map((ex) => {
                      const pct = Math.round((ex.avgMinutes / maxMinutes) * 100);
                      const isLongest = ex.id === longestExercise.id;
                      return (
                        <div key={ex.id} className="space-y-1">
                          <div className="flex items-center justify-between text-[11.5px]">
                            <span className={isLongest ? "text-white font-medium" : "text-white/70"}>
                              {ex.name}
                            </span>
                            <span className="tabular-nums text-white/75">{ex.avgMinutes} min</span>
                          </div>
                          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-[width,background-color] duration-500 ease-[var(--ease-out)]"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: isLongest ? accentColor : "rgba(255,255,255,0.35)",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Exercise Execution Reference + Remote Scale Value */}
      <div className="lg:col-span-5 space-y-4">
        {/* Exercise Tutorial Card */}
        <div
          className="rounded-2xl border p-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div key={selectedExercise.id} className="space-y-4 cm-panel-swap">
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-[10.5px] font-medium uppercase tracking-[0.08em]"
                style={{ color: accentColor }}
              >
                Referência de execução & tutorial
              </span>
              <span className="text-[11px]" style={{ color: "var(--muted)" }}>
                {selectedExercise.muscle}
              </span>
            </div>

            <div>
              <h4
                className="text-[18px] font-medium tracking-[-0.02em]"
                style={{ color: "var(--ink)" }}
              >
                {selectedExercise.name}
              </h4>
              <p className="text-[13px] mt-1 leading-[1.55]" style={{ color: "var(--muted)" }}>
                {selectedExercise.executionCue}
              </p>
            </div>

            <ol className="space-y-2.5 pt-1">
              {selectedExercise.tutorialSteps.map((step, i) => (
                <li
                  key={step}
                  className="flex items-start gap-2.5 text-[12.5px] leading-[1.45]"
                  style={{ color: "var(--ink-2)" }}
                >
                  <span
                    className="w-5 h-5 rounded-full text-[10.5px] font-semibold tabular-nums flex items-center justify-center shrink-0 text-white mt-0.5"
                    style={{ backgroundColor: accentColor }}
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Commercial Value Card for the Personal Trainer */}
        <div
          className="rounded-2xl border p-6 space-y-2"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <h4 className="text-[16px] font-medium tracking-[-0.02em]" style={{ color: "var(--ink)" }}>
            Acompanhamento a distância
          </h4>
          <p className="text-[13px] leading-[1.55]" style={{ color: "var(--muted)" }}>
            Mais alunos atendidos com sua marca, sem depender de presença física.
          </p>
        </div>
      </div>
    </div>
  );
}
