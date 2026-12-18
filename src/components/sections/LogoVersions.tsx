"use client";

import React, { useState } from "react";
import { SectionShell } from "../SectionShell";
import { getLogoSvgString, KantoLogo, LogoVariant } from "../KantoLogo";

const VERSIONS: {
  variant: LogoVariant;
  title: string;
  usage: string;
  bg: string;
  border: string;
  textColor: string;
}[] = [
  {
    variant: "primary",
    title: "Versão principal",
    usage: "Uso padrão sobre Papel Técnico ou fundos claros.",
    bg: "var(--color-paper-hi)",
    border: "var(--color-rule)",
    textColor: "var(--color-ink)",
  },
  {
    variant: "light",
    title: "Versão clara",
    usage: "Sobre Tinta Azul-Preta ou fotografias escuras.",
    bg: "var(--color-ink)",
    border: "var(--color-ink)",
    textColor: "var(--color-paper)",
  },
  {
    variant: "dark",
    title: "Versão monocromática escura",
    usage: "Impressões a uma tinta, carimbos e baixo relevo.",
    bg: "var(--color-paper-2)",
    border: "var(--color-rule)",
    textColor: "var(--color-ink)",
  },
  {
    variant: "accent",
    title: "Sobre a cor da marca",
    usage: "Aplicação direta sobre Cádmio Sinal.",
    bg: "var(--color-accent)",
    border: "var(--color-accent)",
    textColor: "var(--color-ink)",
  },
];

export function LogoVersions() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (variant: LogoVariant) => {
    const svg = getLogoSvgString(variant);
    await navigator.clipboard.writeText(svg);
    setCopiedKey(variant);
    setTimeout(() => setCopiedKey((curr) => (curr === variant ? null : curr)), 1800);
  };

  const handleDownload = (variant: LogoVariant) => {
    const svg = getLogoSvgString(variant);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kanto-logo-${variant}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SectionShell
      id="versoes"
      number="04"
      title="Versões do logo"
      description="Quatro variações oficiais cobrem todas as superfícies digitais e impressas. Exporte sempre em SVG vetorial."
      band="paper-2"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {VERSIONS.map((item) => {
          const isCopied = copiedKey === item.variant;
          return (
            <div
              key={item.variant}
              className="border flex flex-col justify-between crop-frame"
              style={{
                borderColor: "var(--color-rule)",
                borderRadius: "var(--radius-card)",
                backgroundColor: "var(--color-paper-hi)",
              }}
            >
              <div
                className="h-44 flex items-center justify-center p-8 border-b"
                style={{
                  backgroundColor: item.bg,
                  borderColor: "var(--color-rule)",
                }}
              >
                <KantoLogo variant={item.variant} size={44} />
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
                    {item.title}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--color-muted)" }}>
                    {item.usage}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.variant)}
                    className="px-3.5 h-10 text-xs font-medium border btn-press cursor-pointer"
                    style={{
                      borderColor: "var(--color-rule)",
                      borderRadius: "var(--radius-sm)",
                      backgroundColor: isCopied ? "var(--color-ink)" : "var(--color-paper)",
                      color: isCopied ? "var(--color-paper)" : "var(--color-ink)",
                    }}
                  >
                    {isCopied ? "Copiado" : "Copiar SVG"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownload(item.variant)}
                    className="px-3.5 h-10 text-xs font-medium border btn-press cursor-pointer"
                    style={{
                      borderColor: "var(--color-ink)",
                      borderRadius: "var(--radius-sm)",
                      backgroundColor: "var(--color-paper-hi)",
                      color: "var(--color-ink)",
                    }}
                  >
                    Download
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionShell>
  );
}
