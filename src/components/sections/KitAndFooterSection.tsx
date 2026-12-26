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
    } finally {
      setBusy(false);
    }
  };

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
          className="rounded-2xl border p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          <div>
            <div className="text-lg font-medium" style={{ color: "var(--ink)" }}>
              Pacote {brand.name} (.zip)
            </div>
            <p className="text-[13px] mt-1" style={{ color: "var(--muted)" }}>
              4 versões em SVG vetorial + arquivo CSS com as cores e o degradê ativo.
            </p>
          </div>
          <button
            type="button"
            onClick={handleZip}
            disabled={busy}
            className="btn-bm-primary px-6 h-11 cursor-pointer shrink-0"
          >
            {busy ? "Gerando..." : "Baixar Brand Kit (.zip)"}
          </button>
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
            style={{ backgroundColor: "var(--shell-bg)" }}
          >
            <div className="relative rounded-2xl overflow-hidden min-h-[340px] sm:min-h-[400px] flex flex-col justify-between p-8 sm:p-10 lg:p-12 text-white select-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeClosing}
                alt={`${brand.name} Encerramento`}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(10,9,8,0.52) 0%, rgba(10,9,8,0.45) 45%, rgba(10,9,8,0.84) 100%)",
                }}
              />

              <div className="relative z-10 max-w-2xl">
                <h2
                  className="font-medium tracking-[-0.045em] leading-[1.02]"
                  style={{ fontSize: "clamp(2rem, 4.2vw, 3.5rem)" }}
                >
                  <span className="text-white block">{brand.name}.</span>
                  <span className="text-white/55 block">Pronta para ficar na memória.</span>
                </h2>
              </div>

              <div className="relative z-10 mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
                <div className="flex flex-wrap gap-2">
                  {["Identidade Visual", "Sistema de Marca", "Motion", "Brand Portal"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-black/45 border border-white/15 text-white/85"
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
                    className="h-10 px-5 rounded-full bg-white text-[#0B0D12] text-[12px] font-medium cursor-pointer hover:bg-white/90 transition-colors"
                  >
                    {busy ? "Gerando..." : "Baixar Brand Kit"}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="h-10 px-5 rounded-full bg-black/50 border border-white/20 text-white text-[12px] font-medium cursor-pointer hover:bg-black/70 transition-colors"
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
          backgroundColor: "var(--shell-bg)",
          color: "var(--muted)",
        }}
      >
        <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <span className="font-medium" style={{ color: "var(--ink)" }}>
              {brand.name}
            </span>
            <span className="mx-2 opacity-40">·</span>
            <span>Brand guidelines v1.0</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="btn-bm-secondary px-4 h-8 cursor-pointer"
          >
            Voltar ao topo
          </button>
        </div>
      </footer>
    </>
  );
}
