"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { BRAND_COLORS, BRAND_INFO } from "@/lib/brand-data";
import { getLogoSvgString, LogoVariant } from "../KantoLogo";
import { SectionShell } from "../SectionShell";

const TOKENS_CSS_TEXT = `:root {
  --color-paper: #f4f7f9;
  --color-paper-2: #e9eff3;
  --color-ink: #0f1722;
  --color-muted: #5a6675;
  --color-accent: #ff6b2b;
  --font-display: "Hedvig Letters Serif", Georgia, serif;
  --font-body: "Public Sans", system-ui, sans-serif;
  --dur-micro: 150ms;
  --dur-enter: 400ms;
  --dur-logo: 800ms;
  --ease-brand: cubic-bezier(0.22, 1, 0.36, 1);
}`;

const INDIVIDUAL_FILES: {
  id: string;
  label: string;
  filename: string;
  type: "svg" | "css" | "json";
  variant?: LogoVariant;
  symbolOnly?: boolean;
}[] = [
  { id: "primary", label: "Logo principal", filename: "kanto-logo-primary.svg", type: "svg", variant: "primary" },
  { id: "light", label: "Logo versão clara", filename: "kanto-logo-light.svg", type: "svg", variant: "light" },
  { id: "dark", label: "Logo monocromático", filename: "kanto-logo-dark.svg", type: "svg", variant: "dark" },
  { id: "accent", label: "Logo sobre marca", filename: "kanto-logo-accent.svg", type: "svg", variant: "accent" },
  { id: "symbol", label: "Símbolo isolado", filename: "kanto-symbol.svg", type: "svg", variant: "primary", symbolOnly: true },
  { id: "tokens", label: "Design tokens CSS", filename: "tokens.css", type: "css" },
];

export function BrandKitSection() {
  const [downloadingZip, setDownloadingZip] = useState(false);

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleIndividualDownload = (item: (typeof INDIVIDUAL_FILES)[number]) => {
    if (item.type === "svg" && item.variant) {
      const content = getLogoSvgString(item.variant, Boolean(item.symbolOnly));
      triggerDownload(new Blob([content], { type: "image/svg+xml;charset=utf-8" }), item.filename);
      return;
    }
    if (item.type === "css") {
      triggerDownload(new Blob([TOKENS_CSS_TEXT], { type: "text/css;charset=utf-8" }), item.filename);
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      const zip = new JSZip();
      const svgFolder = zip.folder("svg");
      svgFolder?.file("kanto-logo-primary.svg", getLogoSvgString("primary"));
      svgFolder?.file("kanto-logo-light.svg", getLogoSvgString("light"));
      svgFolder?.file("kanto-logo-dark.svg", getLogoSvgString("dark"));
      svgFolder?.file("kanto-logo-accent.svg", getLogoSvgString("accent"));
      svgFolder?.file("kanto-symbol.svg", getLogoSvgString("primary", true));

      zip.file("tokens.css", TOKENS_CSS_TEXT);
      zip.file(
        "kanto-brand-spec.json",
        JSON.stringify(
          {
            brand: BRAND_INFO,
            colors: BRAND_COLORS,
          },
          null,
          2
        )
      );

      const blob = await zip.generateAsync({ type: "blob" });
      triggerDownload(blob, "kanto-brand-kit.zip");
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <SectionShell
      id="brand-kit"
      number="15"
      title="Brand kit"
      description="Baixe todos os arquivos vetoriais, tokens CSS e especificações da Kanto em um único pacote .zip gerado localmente."
      band="paper"
    >
      <div
        className="border p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 crop-frame"
        style={{
          backgroundColor: "var(--color-ink)",
          borderColor: "var(--color-ink)",
          borderRadius: "var(--radius-card)",
        }}
      >
        <div>
          <div className="text-xl" style={{ fontFamily: "var(--font-display)", color: "var(--color-paper)" }}>
            Pacote completo da marca
          </div>
          <p className="text-sm mt-1" style={{ color: "var(--color-muted)" }}>
            Inclui 5 arquivos SVG vetoriais, tokens.css e especificação JSON.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloadingZip}
          className="px-6 h-12 text-sm font-medium btn-press cursor-pointer shrink-0"
          style={{
            backgroundColor: "var(--color-accent)",
            color: "var(--color-accent-ink)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          {downloadingZip ? "Gerando arquivo..." : "Baixar Brand Kit (.zip)"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {INDIVIDUAL_FILES.map((file) => (
          <div
            key={file.id}
            className="border p-4 flex items-center justify-between gap-4"
            style={{
              backgroundColor: "var(--color-paper-hi)",
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-card)",
            }}
          >
            <div>
              <div className="text-sm font-medium" style={{ color: "var(--color-ink)" }}>
                {file.label}
              </div>
              <div className="text-xs mt-0.5 tabular-nums" style={{ color: "var(--color-muted)" }}>
                {file.filename}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleIndividualDownload(file)}
              className="px-3 h-9 text-xs font-medium border btn-press cursor-pointer shrink-0"
              style={{
                borderColor: "var(--color-ink)",
                borderRadius: "var(--radius-sm)",
                color: "var(--color-ink)",
                backgroundColor: "var(--color-paper)",
              }}
            >
              Baixar
            </button>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
