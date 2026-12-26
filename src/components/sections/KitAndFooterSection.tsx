"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { BrandIdentity } from "@/lib/brandmedia-data";
import { sanitizeSafeImageUrl } from "@/lib/security";
import { getBrandSvgString } from "@/components/brand/BrandMark";
import { BrandMediaSection } from "@/components/layout/BrandMediaSection";

export function KitAndFooterSection({
  brand,
  sectionNumber,
  gradCss,
}: {
  brand: BrandIdentity;
  sectionNumber: string;
  gradCss: string;
}) {
  const [busy, setBusy] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleZip = async () => {
    setBusy(true);
    try {
      const zip = new JSZip();
      zip.file(`${brand.id}-logo-principal.svg`, getBrandSvgString(brand, "primary"));
      zip.file(`${brand.id}-logo-invertida.svg`, getBrandSvgString(brand, "inverted"));
      zip.file(`${brand.id}-logo-sobre-marca.svg`, getBrandSvgString(brand, "on-brand"));
      zip.file(`${brand.id}-simbolo.svg`, getBrandSvgString(brand, "primary", true));
      zip.file(
        `${brand.id}-tokens.css`,
        `:root {\n  --brand: ${brand.colors[0].hex};\n  --brand-soft: ${brand.soft};\n  --grad: ${gradCss};\n}\n`
      );
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, `${brand.id}-brand-kit.zip`);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2200);
    } finally {
      setBusy(false);
    }
  };

  const kitItems = [
    "Logo principal (.svg)",
    "Versão invertida (.svg)",
    "Sobre cor da marca (.svg)",
    "Símbolo isolado (.svg)",
    "Tokens CSS (.css)",
  ];

  return (
    <>
      <BrandMediaSection
        id="brand-kit"
        number={sectionNumber}
        label="Brand kit"
        title="Downloads"
        subtitle="Baixe o pacote completo em .zip com todas as versões vetoriais em SVG e os tokens CSS do degradê selecionado."
      >
        <div
          className="rounded-2xl border p-7 sm:p-9 space-y-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div
                className="text-[19px] font-medium tracking-[-0.025em]"
                style={{ color: "var(--ink)" }}
              >
                Pacote {brand.name} (.zip)
              </div>
              <p className="text-[13.5px] leading-[1.55]" style={{ color: "var(--muted)" }}>
                4 versões em SVG vetorial + arquivo CSS com as cores e o degradê ativo.
              </p>
            </div>

            <button
              type="button"
              onClick={handleZip}
              disabled={busy}
              className="btn-bm-primary px-6 h-11 gap-2 cursor-pointer shrink-0 disabled:opacity-65"
            >
              {downloaded ? (
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2.5V10.5M8 10.5L5 7.5M8 10.5L11 7.5M2.5 12.5H13.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              <span>
                {busy ? "Gerando..." : downloaded ? "Brand Kit baixado" : "Baixar Brand Kit (.zip)"}
              </span>
            </button>
          </div>

          <div
            className="pt-5 border-t flex flex-wrap gap-2"
            style={{ borderColor: "var(--rule)" }}
          >
            {kitItems.map((item) => (
              <span
                key={item}
                className="px-3 py-1 rounded-full text-[11px] font-medium border"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--rule)",
                  color: "var(--ink-2)",
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </BrandMediaSection>

      {/* Full-Bleed Photographic Closing Card */}
      {(() => {
        const list = brand.mockups ?? [];
        const closingPick = list[list.length - 1] ?? list[0];
        const safeClosing = closingPick ? sanitizeSafeImageUrl(closingPick.imageUrl) : null;
        if (!safeClosing) return null;

        return (
          <div
            className="px-8 sm:px-10 lg:px-12 pb-12"
            style={{ backgroundColor: "var(--stage-bg, var(--shell-bg))" }}
          >
            <div className="group relative rounded-2xl overflow-hidden min-h-[340px] sm:min-h-[400px] flex flex-col justify-between p-8 sm:p-10 lg:p-12 text-white select-none border border-white/12">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeClosing}
                alt={`${brand.name} Encerramento`}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-transform duration-1000 ease-[var(--ease-out)] group-hover:scale-[1.025]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(10,9,8,0.58) 0%, rgba(10,9,8,0.44) 45%, rgba(10,9,8,0.88) 100%)",
                }}
              />

              <div className="relative z-10 max-w-2xl">
                <h2
                  className="font-medium tracking-[-0.045em] leading-[1.02]"
                  style={{ fontSize: "clamp(2rem, 4.2vw, 3.5rem)" }}
                >
                  <span className="text-white block">{brand.name}.</span>
                  <span className="text-white/60 block">Pronta para ficar na memória.</span>
                </h2>
              </div>

              <div className="relative z-10 mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div className="flex flex-wrap gap-2">
                  {["Identidade Visual", "Sistema de Marca", "Motion", "Brand Portal"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-black/40 border border-white/16 text-white/88 backdrop-blur-md"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleZip}
                    disabled={busy}
                    className="h-10 px-5 rounded-full bg-white text-[#0B0D12] text-[12px] font-medium cursor-pointer transition-[background-color,transform] duration-200 hover:bg-white/92 active:scale-[0.97] disabled:opacity-65"
                  >
                    {busy ? "Gerando..." : downloaded ? "Baixado ✓" : "Baixar Brand Kit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="h-10 px-5 rounded-full bg-black/45 border border-white/22 text-white text-[12px] font-medium backdrop-blur-md cursor-pointer transition-[background-color,transform] duration-200 hover:bg-black/65 active:scale-[0.97]"
                  >
                    Voltar ao topo
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Clean Minimal Brand Footer */}
      <footer
        className="px-8 sm:px-10 lg:px-12 py-10 border-t"
        style={{
          borderColor: "var(--rule)",
          backgroundColor: "var(--stage-bg, var(--shell-bg))",
          color: "var(--muted)",
        }}
      >
        <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "var(--brand)" }}
            />
            <span className="font-medium" style={{ color: "var(--ink)" }}>
              {brand.name}
            </span>
            <span className="opacity-35">·</span>
            <span className="tabular-nums">Brand guidelines v1.0</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="btn-bm-secondary px-4 h-8 gap-1.5 cursor-pointer"
          >
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Voltar ao topo</span>
          </button>
        </div>
      </footer>
    </>
  );
}
