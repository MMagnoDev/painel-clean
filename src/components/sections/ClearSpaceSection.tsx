"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SectionShell } from "../SectionShell";
import { KantoLogo, KantoSymbol } from "../KantoLogo";

export function ClearSpaceSection() {
  const prefersReduced = useReducedMotion();

  return (
    <SectionShell
      id="respiro"
      number="06"
      title="Área de respiro e tamanho mínimo"
      description="A margem de proteção equivale a 0,5x da altura do símbolo em todos os quatro lados. Abaixo do limite mínimo, o chanfro e o círculo perdem definição."
      band="paper-2"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Clear Space Diagram */}
        <div
          className="lg:col-span-7 border p-8 sm:p-12 flex flex-col items-center justify-center proof-grid crop-frame"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div className="relative p-10 sm:p-12 border" style={{ borderColor: "var(--color-accent)" }}>
            {/* Animated dashed guide lines */}
            <motion.div
              aria-hidden="true"
              initial={prefersReduced ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -left-8 -right-8 top-10 sm:top-12 h-px origin-left"
              style={{ backgroundColor: "var(--color-accent)" }}
            />
            <motion.div
              aria-hidden="true"
              initial={prefersReduced ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -left-8 -right-8 bottom-10 sm:bottom-12 h-px origin-left"
              style={{ backgroundColor: "var(--color-accent)" }}
            />
            <motion.div
              aria-hidden="true"
              initial={prefersReduced ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -top-6 -bottom-6 left-10 sm:left-12 w-px origin-top"
              style={{ backgroundColor: "var(--color-accent)" }}
            />
            <motion.div
              aria-hidden="true"
              initial={prefersReduced ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -top-6 -bottom-6 right-10 sm:right-12 w-px origin-top"
              style={{ backgroundColor: "var(--color-accent)" }}
            />

            <span
              className="absolute top-2.5 left-1/2 -translate-x-1/2 text-xs tabular-nums"
              style={{ color: "var(--color-accent)" }}
            >
              0.5x
            </span>
            <span
              className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-xs tabular-nums"
              style={{ color: "var(--color-accent)" }}
            >
              0.5x
            </span>
            <span
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs tabular-nums"
              style={{ color: "var(--color-accent)" }}
            >
              0.5x
            </span>
            <span
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs tabular-nums"
              style={{ color: "var(--color-accent)" }}
            >
              0.5x
            </span>

            <KantoLogo variant="primary" size={44} />
          </div>

          <p className="text-xs mt-8 text-center" style={{ color: "var(--color-muted)" }}>
            x = altura total do símbolo quadrado. Nenhum texto, borda ou elemento gráfico pode invadir a caixa laranja.
          </p>
        </div>

        {/* Minimum Sizes */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div
            className="border p-6 flex-1 flex flex-col justify-between"
            style={{
              backgroundColor: "var(--color-paper-hi)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-card)",
            }}
          >
            <div>
              <div className="text-xs tabular-nums mb-2" style={{ color: "var(--color-muted)" }}>
                DIGITAL · MÍNIMO EM TELA
              </div>
              <div className="flex items-baseline justify-between mb-6">
                <span className="text-lg font-medium" style={{ color: "var(--color-ink)" }}>
                  24 px de altura (logo completo)
                </span>
                <span className="text-xs tabular-nums" style={{ color: "var(--color-accent)" }}>
                  16 px símbolo
                </span>
              </div>
            </div>

            <div
              className="p-4 border flex items-center justify-between gap-4"
              style={{ borderColor: "var(--color-rule)", backgroundColor: "var(--color-paper)" }}
            >
              <div className="flex items-center gap-3">
                <KantoLogo variant="primary" size={24} />
                <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                  24 px
                </span>
              </div>
              <div className="flex items-center gap-3">
                <KantoSymbol size={16} />
                <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                  16 px
                </span>
              </div>
            </div>
          </div>

          <div
            className="border p-6 flex-1 flex flex-col justify-between"
            style={{
              backgroundColor: "var(--color-paper-hi)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-card)",
            }}
          >
            <div>
              <div className="text-xs tabular-nums mb-2" style={{ color: "var(--color-muted)" }}>
                IMPRESSO · MÍNIMO FÍSICO
              </div>
              <div className="flex items-baseline justify-between mb-6">
                <span className="text-lg font-medium" style={{ color: "var(--color-ink)" }}>
                  8 mm de altura (logo completo)
                </span>
                <span className="text-xs tabular-nums" style={{ color: "var(--color-accent)" }}>
                  5 mm símbolo
                </span>
              </div>
            </div>

            <div
              className="p-4 border flex items-center justify-between gap-4"
              style={{ borderColor: "var(--color-rule)", backgroundColor: "var(--color-paper)" }}
            >
              <div className="flex items-center gap-3">
                <div style={{ height: "8mm" }} className="flex items-center">
                  <KantoLogo variant="primary" size={30} className="h-full w-auto" />
                </div>
                <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                  8 mm
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div style={{ height: "5mm" }} className="flex items-center">
                  <KantoSymbol size={19} className="h-full w-auto" />
                </div>
                <span className="text-xs tabular-nums" style={{ color: "var(--color-muted)" }}>
                  5 mm
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
