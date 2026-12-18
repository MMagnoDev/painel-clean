"use client";

import React, { useState } from "react";
import { BRAND_COLORS, getContrastRatio } from "@/lib/brand-data";
import { SectionShell } from "../SectionShell";
import { KantoLogo } from "../KantoLogo";

export function PlaygroundSection() {
  const [bgColor, setBgColor] = useState("#F4F7F9");
  const [logoMode, setLogoMode] = useState<"dark" | "light">("dark");
  const [logoSize, setLogoSize] = useState(52);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const logoHex = logoMode === "dark" ? "#0F1722" : "#F4F7F9";
  const contrast = getContrastRatio(logoHex, bgColor);
  const lowContrast = !photoUrl && contrast < 4.5;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <SectionShell
      id="playground"
      number="05"
      title="Playground"
      description="Teste o comportamento do logo em diferentes fundos, escalas e fotografias. O cálculo de contraste AA é atualizado em tempo real."
      band="paper"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Preview Canvas */}
        <div
          className="lg:col-span-7 relative min-h-[320px] border flex flex-col items-center justify-center p-8 overflow-hidden crop-frame"
          style={{
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
            backgroundColor: bgColor,
            backgroundImage: photoUrl ? `url(${photoUrl})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {photoUrl && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ backgroundColor: "rgba(15, 23, 34, 0.18)" }}
            />
          )}

          <div className="relative z-10 flex items-center justify-center">
            <KantoLogo variant={logoMode === "dark" ? "primary" : "light"} size={logoSize} />
          </div>

          <div
            className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between px-3 py-2 text-xs border"
            style={{
              backgroundColor: "color-mix(in srgb, var(--color-paper-hi) 92%, transparent)",
              borderColor: lowContrast ? "var(--color-danger)" : "var(--color-rule)",
              borderRadius: "var(--radius-sm)",
              color: "var(--color-ink)",
            }}
          >
            {photoUrl ? (
              <span>Modo fotografia ativo · Verifique legibilidade nas áreas claras e escuras</span>
            ) : (
              <span className="tabular-nums">
                Contraste WCAG: <strong>{contrast.toFixed(2)}:1</strong>{" "}
                {lowContrast ? "— Abaixo do mínimo AA (4,5:1)" : "— Aprovado (AA)"}
              </span>
            )}
            {lowContrast && (
              <span className="font-medium" style={{ color: "var(--color-danger)" }}>
                Contraste baixo
              </span>
            )}
          </div>
        </div>

        {/* Controls */}
        <div
          className="lg:col-span-5 border p-6 flex flex-col gap-6"
          style={{
            backgroundColor: "var(--color-paper-hi)",
            borderColor: "var(--color-rule)",
            borderRadius: "var(--radius-card)",
          }}
        >
          <div>
            <div className="text-sm font-medium mb-2.5" style={{ color: "var(--color-ink)" }}>
              Cor de fundo
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {BRAND_COLORS.map((c) => {
                const selected = !photoUrl && bgColor.toLowerCase() === c.hex.toLowerCase();
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setPhotoUrl(null);
                      setBgColor(c.hex);
                    }}
                    title={c.name}
                    aria-label={`Selecionar fundo ${c.name}`}
                    className="w-10 h-10 border btn-press cursor-pointer"
                    style={{
                      backgroundColor: c.hex,
                      borderColor: selected ? "var(--color-accent)" : "var(--color-rule)",
                      borderRadius: "var(--radius-sm)",
                      boxShadow: selected ? "0 0 0 2px var(--color-accent)" : "none",
                    }}
                  />
                );
              })}

              <label
                className="inline-flex items-center gap-2 px-2.5 h-8 border text-xs cursor-pointer"
                style={{
                  borderColor: "var(--color-rule)",
                  borderRadius: "var(--radius-sm)",
                  color: "var(--color-ink-2)",
                  backgroundColor: "var(--color-paper)",
                }}
              >
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setPhotoUrl(null);
                    setBgColor(e.target.value);
                  }}
                  className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                  aria-label="Seletor de cor livre"
                />
                <span className="tabular-nums">{bgColor.toUpperCase()}</span>
              </label>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium mb-2.5" style={{ color: "var(--color-ink)" }}>
              Versão do logo
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLogoMode("dark")}
                className="h-10 text-sm font-medium border btn-press cursor-pointer"
                style={{
                  borderColor: logoMode === "dark" ? "var(--color-ink)" : "var(--color-rule)",
                  borderRadius: "var(--radius-sm)",
                  backgroundColor: logoMode === "dark" ? "var(--color-ink)" : "var(--color-paper)",
                  color: logoMode === "dark" ? "var(--color-paper)" : "var(--color-ink)",
                }}
              >
                Escura (Tinta)
              </button>
              <button
                type="button"
                onClick={() => setLogoMode("light")}
                className="h-10 text-sm font-medium border btn-press cursor-pointer"
                style={{
                  borderColor: logoMode === "light" ? "var(--color-ink)" : "var(--color-rule)",
                  borderRadius: "var(--radius-sm)",
                  backgroundColor: logoMode === "light" ? "var(--color-ink)" : "var(--color-paper)",
                  color: logoMode === "light" ? "var(--color-paper)" : "var(--color-ink)",
                }}
              >
                Clara (Papel)
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="logo-size-slider" className="font-medium" style={{ color: "var(--color-ink)" }}>
                Tamanho
              </label>
              <span className="tabular-nums text-xs" style={{ color: "var(--color-muted)" }}>
                {logoSize} px
              </span>
            </div>
            <input
              id="logo-size-slider"
              type="range"
              min={24}
              max={88}
              value={logoSize}
              onChange={(e) => setLogoSize(Number(e.target.value))}
              className="w-full accent-[var(--color-accent)] cursor-pointer"
            />
          </div>

          <div>
            <div className="text-sm font-medium mb-2" style={{ color: "var(--color-ink)" }}>
              Testar sobre fotografia
            </div>
            <div className="flex items-center gap-2">
              <label
                className="flex-1 h-10 px-3 border flex items-center justify-center text-xs font-medium cursor-pointer btn-press"
                style={{
                  borderColor: "var(--color-rule)",
                  borderRadius: "var(--radius-sm)",
                  backgroundColor: "var(--color-paper)",
                  color: "var(--color-ink)",
                }}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
                <span>{photoUrl ? "Trocar foto enviada" : "Enviar foto do dispositivo"}</span>
              </label>
              {photoUrl && (
                <button
                  type="button"
                  onClick={() => setPhotoUrl(null)}
                  className="px-3 h-10 text-xs border btn-press cursor-pointer"
                  style={{
                    borderColor: "var(--color-rule)",
                    borderRadius: "var(--radius-sm)",
                    color: "var(--color-danger)",
                    backgroundColor: "var(--color-paper-hi)",
                  }}
                >
                  Remover
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
