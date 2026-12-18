"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BRAND_INFO } from "@/lib/brand-data";
import { KantoLogo } from "../KantoLogo";

export function HeroCover() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="capa"
      className="relative min-h-screen flex flex-col justify-between px-6 sm:px-10 lg:px-14 pt-24 pb-10 lg:py-14 proof-grid"
      style={{ backgroundImage: "var(--gradient-brand)" }}
    >
      <div
        className="mx-auto w-full flex-1 flex flex-col justify-between"
        style={{ maxWidth: "var(--container-max)" }}
      >
        <div className="flex items-center justify-between text-sm" style={{ color: "var(--color-muted)" }}>
          <span>Brand guidelines</span>
          <span className="tabular-nums">Sistema 1.0 · PT-BR</span>
        </div>

        <div className="my-auto py-12">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mb-10"
          >
            <KantoLogo variant="primary" size={56} />
          </motion.div>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl mb-6"
            style={{ fontSize: "var(--text-hero)" }}
          >
            Diretrizes de identidade da {BRAND_INFO.name}.
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg max-w-xl"
            style={{ color: "var(--color-ink-2)" }}
          >
            {BRAND_INFO.tagline}
          </motion.p>
        </div>

        <div
          className="flex items-center justify-between pt-6 border-t text-sm"
          style={{ borderColor: "var(--color-rule)", color: "var(--color-muted)" }}
        >
          <span>{BRAND_INFO.audience}</span>
          <a
            href="#construcao"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("construcao")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="inline-flex items-center gap-2 hover:text-[var(--color-ink)] transition-colors duration-150"
            style={{ color: "var(--color-ink-2)" }}
          >
            <span>Explorar sistema</span>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M7 2.5V11.5M7 11.5L3.5 8M7 11.5L10.5 8"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="square"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
