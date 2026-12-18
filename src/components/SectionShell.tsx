"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

interface SectionShellProps {
  id: string;
  number: string;
  title: string;
  description?: string;
  band?: "paper" | "paper-2";
  children: React.ReactNode;
}

export function SectionShell({
  id,
  number,
  title,
  description,
  band = "paper",
  children,
}: SectionShellProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id={id}
      className="scroll-mt-16 lg:scroll-mt-0 border-t px-6 sm:px-10 lg:px-14"
      style={{
        paddingTop: "var(--space-section)",
        paddingBottom: "var(--space-section)",
        borderColor: "var(--color-rule)",
        backgroundColor: band === "paper-2" ? "var(--color-paper-2)" : "var(--color-paper)",
      }}
    >
      <motion.div
        className="mx-auto"
        style={{ maxWidth: "var(--container-max)" }}
        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{
          duration: 0.4,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 mb-10 border-b"
          style={{ borderColor: "var(--color-ink)" }}
        >
          <div className="lg:col-span-5 flex items-baseline gap-4">
            <span
              className="tabular-nums text-sm shrink-0"
              style={{ color: "var(--color-accent)", fontWeight: "var(--weight-medium)" }}
            >
              {number}
            </span>
            <h2
              style={{
                fontSize: "var(--text-3xl)",
                fontFamily: "var(--font-display)",
                letterSpacing: "var(--tracking-display)",
              }}
            >
              {title}
            </h2>
          </div>
          {description && (
            <p
              className="lg:col-span-7 text-base max-w-2xl"
              style={{ color: "var(--color-ink-2)" }}
            >
              {description}
            </p>
          )}
        </div>

        {children}
      </motion.div>
    </section>
  );
}
