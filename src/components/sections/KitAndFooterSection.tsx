"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { BrandIdentity } from "@/lib/brandmedia-data";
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
          className="rounded-2xl p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          style={{
            backgroundColor: "var(--surface)",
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
