"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { SymbolKey } from "@/domain/brand";
import type {
  Presentation,
  PresentationSectionVisibility,
  PresentationStatus,
  PresentationType,
} from "@/domain/presentation";
import { presentationRepository } from "@/repositories";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { removeBrandLogo, uploadBrandLogo } from "@/lib/supabase/storage";
import {
  BRAND_FONTS,
  getBrandFont,
  getBrandFontStylesheetUrl,
} from "@/lib/brand-fonts";
import { BrandLockup, BrandSymbol } from "@/components/brand/BrandMark";
import { MockupsEditorTab } from "./MockupsEditorTab";

type EditorTab = "cliente" | "marca" | "imagens" | "estrategia" | "planos";

const SYMBOL_OPTIONS: { key: SymbolKey; label: string }[] = [
  { key: "verve", label: "Verve (Arcos)" },
  { key: "lumen", label: "Lumen (Óptica)" },
  { key: "brasa", label: "Brasa (Curva)" },
  { key: "silo", label: "Silo (Arquitetural)" },
];

const VISIBILITY_LABELS: { key: keyof PresentationSectionVisibility; label: string }[] = [
  { key: "construction", label: "Construção do símbolo" },
  { key: "motion", label: "Motion" },
  { key: "versions", label: "Logos (variações)" },
  { key: "playground", label: "Playground de contraste" },
  { key: "clearspace", label: "Área de respiro e mínimo" },
  { key: "colors", label: "Cores e degradê" },
  { key: "typography", label: "Tipografia" },
  { key: "sitePreview", label: "Prévia de site / produto" },
  { key: "voice", label: "Tom de voz" },
  { key: "inUse", label: "Aplicações em uso" },
  { key: "misuse", label: "Usos incorretos" },
  { key: "diagnosis", label: "Diagnóstico e posicionamento" },
  { key: "mentorship", label: "Jornada de mentoria" },
  { key: "plans", label: "Plano de marca e investimento" },
  { key: "brandKit", label: "Downloads (Brand kit .zip)" },
];

export function PresentationEditor({
  initialPresentation,
}: {
  initialPresentation: Presentation;
}) {
  const [draft, setDraft] = useState<Presentation>(initialPresentation);
  const [activeTab, setActiveTab] = useState<EditorTab>("cliente");
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingSymbol, setUploadingSymbol] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);

  useEffect(() => {
    const font = getBrandFont(draft.brand.fontFamily);
    const href = getBrandFontStylesheetUrl(draft.brand.fontFamily);
    if (!href) return;
    const selector = `link[data-brand-font-id="${font.id}"]`;
    if (document.querySelector(selector)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.setAttribute("data-brand-font-id", font.id);
    document.head.appendChild(link);
  }, [draft.brand.fontFamily]);

  const handleSave = async (): Promise<Presentation | null> => {
    setSaving(true);
    setSaveError(null);
    try {
      const saved = await presentationRepository.save(draft);
      setDraft(saved);
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 1800);
      return saved;
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar a apresentação."
      );
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndOpen = async () => {
    const saved = await handleSave();
    if (!saved) return;
    window.open(`/p/${saved.slug}`, "_blank", "noopener,noreferrer");
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setLogoError(null);

    if (isSupabaseConfigured()) {
      setUploadingLogo(true);
      const prevStoragePath = draft.brand.customLogo?.storagePath;
      try {
        const uploaded = await uploadBrandLogo(file, draft.id);
        setDraft((prev) => ({
          ...prev,
          brand: {
            ...prev.brand,
            customLogo: {
              imageUrl: uploaded.imageUrl,
              storagePath: uploaded.storagePath,
              svgMarkup: uploaded.svgMarkup,
              includesWordmark: prev.brand.customLogo?.includesWordmark ?? true,
            },
          },
        }));
        if (prevStoragePath && prevStoragePath !== uploaded.storagePath) {
          await removeBrandLogo(prevStoragePath);
        }
      } catch (err) {
        if (process.env.NODE_ENV !== "production") {
          console.error(err);
        }
        setLogoError(
          err instanceof Error
            ? err.message
            : "Não foi possível enviar a logo."
        );
      } finally {
        setUploadingLogo(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const imageUrl = reader.result;

      if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
        const textReader = new FileReader();
        textReader.onload = () => {
          const svgMarkup = typeof textReader.result === "string" ? textReader.result : undefined;
          setDraft((prev) => ({
            ...prev,
            brand: {
              ...prev.brand,
              customLogo: { imageUrl, svgMarkup },
            },
          }));
        };
        textReader.readAsText(file);
      } else {
        setDraft((prev) => ({
          ...prev,
          brand: {
            ...prev.brand,
            customLogo: { imageUrl },
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = async () => {
    setLogoError(null);
    const prevStoragePath = draft.brand.customLogo?.storagePath;
    setDraft((p) => ({
      ...p,
      brand: { ...p.brand, customLogo: undefined },
    }));
    if (prevStoragePath && isSupabaseConfigured()) {
      await removeBrandLogo(prevStoragePath);
    }
  };

  const handleSymbolUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setLogoError(null);

    if (isSupabaseConfigured()) {
      setUploadingSymbol(true);
      const prevStoragePath = draft.brand.symbolLogo?.storagePath;
      try {
        const uploaded = await uploadBrandLogo(file, draft.id);
        setDraft((prev) => ({
          ...prev,
          brand: {
            ...prev.brand,
            symbolLogo: {
              imageUrl: uploaded.imageUrl,
              storagePath: uploaded.storagePath,
              svgMarkup: uploaded.svgMarkup,
            },
          },
        }));
        if (prevStoragePath && prevStoragePath !== uploaded.storagePath) {
          await removeBrandLogo(prevStoragePath);
        }
      } catch (err) {
        if (process.env.NODE_ENV !== "production") {
          console.error(err);
        }
        setLogoError(
          err instanceof Error
            ? err.message
            : "Não foi possível enviar o símbolo."
        );
      } finally {
        setUploadingSymbol(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const imageUrl = reader.result;
      if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
        const textReader = new FileReader();
        textReader.onload = () => {
          const svgMarkup = typeof textReader.result === "string" ? textReader.result : undefined;
          setDraft((prev) => ({
            ...prev,
            brand: {
              ...prev.brand,
              symbolLogo: { imageUrl, svgMarkup },
            },
          }));
        };
        textReader.readAsText(file);
      } else {
        setDraft((prev) => ({
          ...prev,
          brand: {
            ...prev.brand,
            symbolLogo: { imageUrl },
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSymbol = async () => {
    setLogoError(null);
    const prevStoragePath = draft.brand.symbolLogo?.storagePath;
    setDraft((p) => ({
      ...p,
      brand: { ...p.brand, symbolLogo: undefined },
    }));
    if (prevStoragePath && isSupabaseConfigured()) {
      await removeBrandLogo(prevStoragePath);
    }
  };

  const mockupsCount = (draft.brand.mockups ?? []).length;

  const tabs: { id: EditorTab; label: string; count?: number }[] = [
    { id: "cliente", label: "Cliente e capa" },
    { id: "marca", label: "Marca, logo e cores" },
    { id: "imagens", label: "Imagens e mockups", count: mockupsCount },
    { id: "estrategia", label: "Diagnóstico e mentoria" },
    { id: "planos", label: "Planos e visibilidade" },
  ];

  const cardStyle: React.CSSProperties = {
    backgroundColor: "var(--surface)",
    borderColor: "var(--rule)",
    boxShadow: "var(--shadow-card)",
  };

  return (
    <div
      className="min-h-screen pb-24"
      style={{ backgroundColor: "var(--shell-bg)", color: "var(--ink)" }}
    >
      {/* Translucent Sticky Action Header */}
      <header
        className="sticky top-0 z-40 border-b px-6 sm:px-10 lg:px-12 h-16 flex items-center justify-between gap-4 backdrop-blur-xl"
        style={{
          backgroundColor: "color-mix(in srgb, var(--surface) 88%, transparent)",
          borderColor: "var(--rule)",
        }}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <Link
            href="/dashboard"
            className="btn-bm-secondary h-9 px-3.5 gap-1.5 shrink-0"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Painel</span>
          </Link>
          <span className="h-5 w-px shrink-0" style={{ backgroundColor: "var(--rule-strong)" }} />
          <div className="min-w-0">
            <div
              className="text-[14px] font-medium tracking-[-0.015em] truncate"
              style={{ color: "var(--ink)" }}
            >
              {draft.client.companyName}
            </div>
            <div className="text-[11px] font-mono tabular-nums truncate" style={{ color: "var(--muted)" }}>
              /p/{draft.slug}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn-bm-secondary h-9 px-4 sm:px-5 gap-1.5 cursor-pointer disabled:opacity-60"
            style={{
              color: savedFeedback ? "var(--success)" : undefined,
              borderColor: savedFeedback
                ? "color-mix(in srgb, var(--success) 38%, transparent)"
                : undefined,
            }}
          >
            {savedFeedback && (
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <span>{saving ? "Salvando..." : savedFeedback ? "Salvo" : "Salvar"}</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAndOpen}
            disabled={saving}
            className="btn-bm-primary h-9 px-4 sm:px-5 cursor-pointer disabled:opacity-60"
          >
            Salvar e apresentar
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 sm:px-10 pt-9 space-y-7">
        {saveError && (
          <div
            className="rounded-xl px-4 py-3 text-[13px] border flex items-center justify-between gap-4"
            style={{
              borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
              backgroundColor: "color-mix(in srgb, var(--danger) 7%, transparent)",
              color: "var(--danger)",
            }}
          >
            <span>{saveError}</span>
            <button
              type="button"
              onClick={() => setSaveError(null)}
              className="text-[12px] font-medium underline cursor-pointer shrink-0"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Architectural Pill Tabs */}
        <nav
          aria-label="Seções do editor"
          className="inline-flex flex-wrap gap-1 p-1 rounded-2xl sm:rounded-full border"
          style={cardStyle}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(tab.id)}
                className="px-4 h-9 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-[background-color,color,transform] duration-200 ease-[var(--ease-out)] active:scale-[0.97]"
                style={{
                  backgroundColor: active ? "var(--ink)" : "transparent",
                  color: active ? "var(--surface)" : "var(--muted)",
                }}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className="text-[10.5px] tabular-nums px-1.5 py-0.5 rounded-full leading-none"
                    style={{
                      backgroundColor: active
                        ? "color-mix(in srgb, var(--surface) 18%, transparent)"
                        : "var(--surface-recessed)",
                      color: active ? "var(--surface)" : "var(--muted)",
                    }}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div key={activeTab} className="cm-panel-swap">
          {/* Tab 1: Cliente e Capa */}
          {activeTab === "cliente" && (
            <section className="rounded-2xl border p-7 sm:p-9 space-y-7" style={cardStyle}>
              <div className="space-y-1">
                <h2
                  className="font-medium tracking-[-0.025em]"
                  style={{ fontSize: "var(--text-card-title)" }}
                >
                  Dados do cliente e apresentação
                </h2>
                <p className="text-[13px]" style={{ color: "var(--muted)" }}>
                  Informações exibidas na capa e no endereço compartilhado da proposta.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <label className="block space-y-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Empresa cliente
                  </span>
                  <input
                    type="text"
                    value={draft.client.companyName}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        client: { ...p.client, companyName: e.target.value },
                      }))
                    }
                    className="bm-input"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Contato / decisor
                  </span>
                  <input
                    type="text"
                    value={draft.client.contactName ?? ""}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        client: { ...p.client, contactName: e.target.value },
                      }))
                    }
                    className="bm-input"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Consultor / apresentador
                  </span>
                  <input
                    type="text"
                    value={draft.client.presenterName}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        client: { ...p.client, presenterName: e.target.value },
                      }))
                    }
                    className="bm-input"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Cargo / área
                  </span>
                  <input
                    type="text"
                    value={draft.client.presenterRole}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        client: { ...p.client, presenterRole: e.target.value },
                      }))
                    }
                    className="bm-input"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Data exibida na capa
                  </span>
                  <input
                    type="text"
                    value={draft.client.dateLabel}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        client: { ...p.client, dateLabel: e.target.value },
                      }))
                    }
                    className="bm-input"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Segmento / nicho
                  </span>
                  <input
                    type="text"
                    value={draft.nicheLabel}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, nicheLabel: e.target.value }))
                    }
                    className="bm-input"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Slug do link (/p/...)
                  </span>
                  <input
                    type="text"
                    value={draft.slug}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        slug: e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, "-"),
                      }))
                    }
                    className="bm-input font-mono text-[13px]"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Tipo de apresentação
                  </span>
                  <select
                    value={draft.presentationType ?? "branding"}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        presentationType: e.target.value as PresentationType,
                      }))
                    }
                    className="bm-input"
                  >
                    <option value="branding">Identidade Visual & Branding</option>
                    <option value="commercial">Reunião Comercial · Assessoria</option>
                  </select>
                </label>

                <label className="block space-y-2 md:col-span-2">
                  <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                    Status comercial
                  </span>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        status: e.target.value as PresentationStatus,
                      }))
                    }
                    className="bm-input"
                  >
                    <option value="draft">Rascunho</option>
                    <option value="ready">Pronta</option>
                    <option value="presented">Apresentada</option>
                    <option value="approved">Aprovada</option>
                  </select>
                  <span className="block text-[11.5px] leading-[1.45]" style={{ color: "var(--muted)" }}>
                    Rascunho fica visível apenas para a equipe autenticada. Pronta, Apresentada e Aprovada ficam acessíveis pelo link público /p/{draft.slug}.
                  </span>
                </label>
              </div>
            </section>
          )}

          {/* Tab: Imagens e Mockups */}
          {activeTab === "imagens" && (
            <MockupsEditorTab
              presentationId={draft.id}
              mockups={draft.brand.mockups ?? []}
              onChange={(nextMockups) =>
                setDraft((prev) => ({
                  ...prev,
                  brand: { ...prev.brand, mockups: nextMockups },
                }))
              }
              cardStyle={cardStyle}
            />
          )}

          {/* Tab: Marca, Logo e Cores */}
          {activeTab === "marca" && (
            <div className="space-y-6">
              <section className="rounded-2xl border p-7 sm:p-9 space-y-7" style={cardStyle}>
                <div className="space-y-1">
                  <h2
                    className="font-medium tracking-[-0.025em]"
                    style={{ fontSize: "var(--text-card-title)" }}
                  >
                    Identidade e logo
                  </h2>
                  <p className="text-[13px]" style={{ color: "var(--muted)" }}>
                    Arquivos SVG enviados são animados automaticamente nas seções de construção e motion.
                  </p>
                </div>

                {/* Live Logo Preview + Upload */}
                <div
                  className="rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border"
                  style={{ borderColor: "var(--rule)", backgroundColor: "var(--surface-2)" }}
                >
                  <div className="flex flex-wrap items-center gap-4">
                    <BrandLockup brand={draft.brand} variant="primary" size={56} />
                    {draft.brand.customLogo?.storagePath && (
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border"
                        style={{
                          color: "var(--success)",
                          borderColor: "color-mix(in srgb, var(--success) 35%, transparent)",
                          backgroundColor: "color-mix(in srgb, var(--success) 8%, transparent)",
                        }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                        Logo salva
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label
                      className={`btn-bm-dark h-9 px-5 ${
                        uploadingLogo ? "opacity-60 pointer-events-none" : "cursor-pointer"
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/svg+xml,image/png,image/webp,image/jpeg"
                        onChange={handleLogoUpload}
                        disabled={uploadingLogo}
                        className="sr-only"
                      />
                      {uploadingLogo ? "Enviando..." : "Enviar logo principal (SVG/PNG)"}
                    </label>
                    {draft.brand.customLogo?.imageUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        disabled={uploadingLogo}
                        className="btn-bm-secondary h-9 px-4 cursor-pointer disabled:opacity-60"
                        style={{ color: "var(--danger)" }}
                      >
                        Remover logo
                      </button>
                    )}
                  </div>
                </div>

                {(draft.brand.customLogo?.svgMarkup || draft.brand.customLogo?.imageUrl) && (
                  <label className="inline-flex items-center gap-2.5 text-[13px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.brand.customLogo?.includesWordmark !== false}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setDraft((p) => ({
                          ...p,
                          brand: {
                            ...p.brand,
                            customLogo: p.brand.customLogo
                              ? { ...p.brand.customLogo, includesWordmark: checked }
                              : undefined,
                          },
                        }));
                      }}
                    />
                    <span style={{ color: "var(--ink-2)" }}>
                      Esta logo já inclui o nome da marca (não repetir texto ao lado)
                    </span>
                  </label>
                )}

                {/* Optional Standalone Symbol / Icon Upload */}
                <div
                  className="rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border"
                  style={{ borderColor: "var(--rule)" }}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className="w-12 h-12 rounded-xl border flex items-center justify-center shrink-0"
                      style={{ borderColor: "var(--rule)", backgroundColor: "var(--surface-2)" }}
                    >
                      <BrandSymbol brand={draft.brand} variant="primary" size={28} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium" style={{ color: "var(--ink)" }}>
                        Símbolo / ícone isolado (opcional)
                      </div>
                      <p className="text-[12px]" style={{ color: "var(--muted)" }}>
                        Usado na barra lateral, favicon e aplicações quadradas.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label
                      className={`btn-bm-secondary h-9 px-4 ${
                        uploadingSymbol ? "opacity-60 pointer-events-none" : "cursor-pointer"
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/svg+xml,image/png,image/webp,image/jpeg"
                        onChange={handleSymbolUpload}
                        disabled={uploadingSymbol}
                        className="sr-only"
                      />
                      {uploadingSymbol ? "Enviando..." : "Enviar ícone (SVG/PNG)"}
                    </label>
                    {(draft.brand.symbolLogo?.imageUrl || draft.brand.symbolLogo?.svgMarkup) && (
                      <button
                        type="button"
                        onClick={handleRemoveSymbol}
                        disabled={uploadingSymbol}
                        className="btn-bm-secondary h-9 px-3.5 cursor-pointer disabled:opacity-60"
                        style={{ color: "var(--danger)" }}
                      >
                        Remover ícone
                      </button>
                    )}
                  </div>
                </div>

                {logoError && (
                  <div
                    className="rounded-xl px-4 py-3 text-[12.5px] border"
                    style={{
                      borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
                      backgroundColor: "color-mix(in srgb, var(--danger) 7%, transparent)",
                      color: "var(--danger)",
                    }}
                  >
                    {logoError}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  <label className="block space-y-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Nome da marca
                    </span>
                    <input
                      type="text"
                      value={draft.brand.name}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, name: e.target.value },
                        }))
                      }
                      className="bm-input"
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Setor
                    </span>
                    <input
                      type="text"
                      value={draft.brand.sector}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, sector: e.target.value },
                        }))
                      }
                      className="bm-input"
                    />
                  </label>

                  <label className="block space-y-2 md:col-span-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Tagline / frase de capa
                    </span>
                    <input
                      type="text"
                      value={draft.brand.tagline}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, tagline: e.target.value },
                        }))
                      }
                      className="bm-input"
                    />
                  </label>

                  <label className="block space-y-2 md:col-span-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Conceito do símbolo
                    </span>
                    <textarea
                      rows={3}
                      value={draft.brand.concept}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, concept: e.target.value },
                        }))
                      }
                      className="bm-textarea"
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Símbolo base (quando sem upload)
                    </span>
                    <select
                      value={draft.brand.symbolKey}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, symbolKey: e.target.value as SymbolKey },
                        }))
                      }
                      className="bm-input"
                    >
                      {SYMBOL_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Tipografia da marca
                    </span>
                    <select
                      value={draft.brand.fontFamily ?? "dm-sans"}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          brand: { ...p.brand, fontFamily: e.target.value },
                        }))
                      }
                      className="bm-input"
                    >
                      {BRAND_FONTS.map((font) => (
                        <option key={font.id} value={font.id}>
                          {font.label} ({font.category})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>

              {/* Palette Editor */}
              <section className="rounded-2xl border p-7 sm:p-9 space-y-6" style={cardStyle}>
                <div className="space-y-1">
                  <h2
                    className="font-medium tracking-[-0.025em]"
                    style={{ fontSize: "var(--text-card-title)" }}
                  >
                    Paleta de cores
                  </h2>
                  <p className="text-[13px]" style={{ color: "var(--muted)" }}>
                    Ajuste o hexadecimal, nome e função de cada cor do sistema cromático.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.brand.colors.map((color, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl p-4 border space-y-3"
                      style={{
                        borderColor: "var(--rule)",
                        backgroundColor: "var(--surface-2)",
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <label
                          className="w-10 h-10 rounded-lg cursor-pointer shrink-0 border relative overflow-hidden"
                          style={{
                            backgroundColor: color.hex,
                            borderColor: "var(--rule-strong)",
                          }}
                        >
                          <input
                            type="color"
                            value={color.hex}
                            onChange={(e) => {
                              const nextHex = e.target.value.toUpperCase();
                              setDraft((p) => {
                                const colors = [...p.brand.colors];
                                colors[idx] = { ...colors[idx], hex: nextHex };
                                return { ...p, brand: { ...p.brand, colors } };
                              });
                            }}
                            className="opacity-0 absolute inset-0 cursor-pointer"
                            aria-label={`Cor ${color.name}`}
                          />
                        </label>
                        <input
                          type="text"
                          value={color.name}
                          onChange={(e) => {
                            const nextName = e.target.value;
                            setDraft((p) => {
                              const colors = [...p.brand.colors];
                              colors[idx] = { ...colors[idx], name: nextName };
                              return { ...p, brand: { ...p.brand, colors } };
                            });
                          }}
                          className="bm-input flex-1 h-9"
                        />
                        <span
                          className="text-[11px] font-mono font-medium tabular-nums shrink-0 px-2 py-1 rounded-md border"
                          style={{
                            color: "var(--ink-2)",
                            borderColor: "var(--rule)",
                            backgroundColor: "var(--surface)",
                          }}
                        >
                          {color.hex.toUpperCase()}
                        </span>
                      </div>
                      <input
                        type="text"
                        value={color.role}
                        onChange={(e) => {
                          const nextRole = e.target.value;
                          setDraft((p) => {
                            const colors = [...p.brand.colors];
                            colors[idx] = { ...colors[idx], role: nextRole };
                            return { ...p, brand: { ...p.brand, colors } };
                          });
                        }}
                        className="bm-input h-9 text-[12.5px]"
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Tab: Diagnóstico e Mentoria */}
          {activeTab === "estrategia" && (
            <div className="space-y-6">
              <section className="rounded-2xl border p-7 sm:p-9 space-y-6" style={cardStyle}>
                <h2
                  className="font-medium tracking-[-0.025em]"
                  style={{ fontSize: "var(--text-card-title)" }}
                >
                  Diagnóstico e posicionamento
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  <label className="block space-y-2 md:col-span-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Headline de posicionamento
                    </span>
                    <input
                      type="text"
                      value={draft.commercial.diagnosis.headline}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          commercial: {
                            ...p.commercial,
                            diagnosis: { ...p.commercial.diagnosis, headline: e.target.value },
                          },
                        }))
                      }
                      className="bm-input"
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Arquétipo
                    </span>
                    <input
                      type="text"
                      value={draft.commercial.diagnosis.archetype}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          commercial: {
                            ...p.commercial,
                            diagnosis: { ...p.commercial.diagnosis, archetype: e.target.value },
                          },
                        }))
                      }
                      className="bm-input"
                    />
                  </label>

                  <label className="block space-y-2 md:col-span-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Resumo executivo
                    </span>
                    <textarea
                      rows={2}
                      value={draft.commercial.diagnosis.summary}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          commercial: {
                            ...p.commercial,
                            diagnosis: { ...p.commercial.diagnosis, summary: e.target.value },
                          },
                        }))
                      }
                      className="bm-textarea"
                    />
                  </label>

                  <label className="block space-y-2 md:col-span-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Declaração de posicionamento
                    </span>
                    <textarea
                      rows={2}
                      value={draft.commercial.diagnosis.positioningStatement}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          commercial: {
                            ...p.commercial,
                            diagnosis: {
                              ...p.commercial.diagnosis,
                              positioningStatement: e.target.value,
                            },
                          },
                        }))
                      }
                      className="bm-textarea"
                    />
                  </label>
                </div>
              </section>

              <section className="rounded-2xl border p-7 sm:p-9 space-y-6" style={cardStyle}>
                <h2
                  className="font-medium tracking-[-0.025em]"
                  style={{ fontSize: "var(--text-card-title)" }}
                >
                  Fases da mentoria
                </h2>

                <div className="space-y-4">
                  {draft.commercial.mentorshipPhases.map((phase, idx) => (
                    <div
                      key={phase.id}
                      className="rounded-xl p-5 border space-y-3.5"
                      style={{
                        borderColor: "var(--rule)",
                        backgroundColor: "var(--surface-2)",
                      }}
                    >
                      <div className="flex items-center justify-between text-[11px] font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                        <span>Fase {String(idx + 1).padStart(2, "0")}</span>
                        <span>{phase.duration}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                        <input
                          type="text"
                          value={phase.title}
                          onChange={(e) => {
                            const next = e.target.value;
                            setDraft((p) => {
                              const phases = [...p.commercial.mentorshipPhases];
                              phases[idx] = { ...phases[idx], title: next };
                              return { ...p, commercial: { ...p.commercial, mentorshipPhases: phases } };
                            });
                          }}
                          className="bm-input md:col-span-2"
                          placeholder="Título da fase"
                        />
                        <input
                          type="text"
                          value={phase.duration}
                          onChange={(e) => {
                            const next = e.target.value;
                            setDraft((p) => {
                              const phases = [...p.commercial.mentorshipPhases];
                              phases[idx] = { ...phases[idx], duration: next };
                              return { ...p, commercial: { ...p.commercial, mentorshipPhases: phases } };
                            });
                          }}
                          className="bm-input"
                          placeholder="Duração"
                        />
                      </div>
                      <input
                        type="text"
                        value={phase.objective}
                        onChange={(e) => {
                          const next = e.target.value;
                          setDraft((p) => {
                            const phases = [...p.commercial.mentorshipPhases];
                            phases[idx] = { ...phases[idx], objective: next };
                            return { ...p, commercial: { ...p.commercial, mentorshipPhases: phases } };
                          });
                        }}
                        className="bm-input"
                        placeholder="Objetivo"
                      />
                      <label className="block space-y-1.5">
                        <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                          Entregáveis (um por linha)
                        </span>
                        <textarea
                          rows={3}
                          value={phase.deliverables.join("\n")}
                          onChange={(e) => {
                            const lines = e.target.value.split("\n");
                            setDraft((p) => {
                              const phases = [...p.commercial.mentorshipPhases];
                              phases[idx] = { ...phases[idx], deliverables: lines };
                              return { ...p, commercial: { ...p.commercial, mentorshipPhases: phases } };
                            });
                          }}
                          className="bm-textarea text-[13px]"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Tab: Planos e Visibilidade */}
          {activeTab === "planos" && (
            <div className="space-y-6">
              <section className="rounded-2xl border p-7 sm:p-9 space-y-6" style={cardStyle}>
                <h2
                  className="font-medium tracking-[-0.025em]"
                  style={{ fontSize: "var(--text-card-title)" }}
                >
                  Planos e investimento
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5 pb-2">
                  <label className="block space-y-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Texto do botão principal (CTA)
                    </span>
                    <input
                      type="text"
                      value={draft.commercial.contactCtaLabel ?? ""}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          commercial: { ...p.commercial, contactCtaLabel: e.target.value },
                        }))
                      }
                      className="bm-input"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Link do CTA (WhatsApp / Agenda)
                    </span>
                    <input
                      type="text"
                      value={draft.commercial.contactCtaUrl ?? ""}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          commercial: { ...p.commercial, contactCtaUrl: e.target.value },
                        }))
                      }
                      placeholder="https://wa.me/55..."
                      className="bm-input"
                    />
                  </label>
                </div>

                <div className="space-y-4">
                  {draft.commercial.plans.map((plan, idx) => (
                    <div
                      key={plan.id}
                      className="rounded-xl p-5 border space-y-3.5"
                      style={{
                        borderColor: plan.highlighted ? "var(--ink)" : "var(--rule)",
                        backgroundColor: "var(--surface-2)",
                      }}
                    >
                      <div className="flex items-center justify-between text-[11px] font-medium tabular-nums" style={{ color: "var(--muted)" }}>
                        <span>Plano {String(idx + 1).padStart(2, "0")}</span>
                        {plan.highlighted && (
                          <span style={{ color: "var(--ink)" }}>Recomendado</span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5">
                        <input
                          type="text"
                          value={plan.name}
                          onChange={(e) => {
                            const next = e.target.value;
                            setDraft((p) => {
                              const plans = [...p.commercial.plans];
                              plans[idx] = { ...plans[idx], name: next };
                              return { ...p, commercial: { ...p.commercial, plans } };
                            });
                          }}
                          className="bm-input font-medium"
                          placeholder="Nome do plano"
                        />
                        <input
                          type="text"
                          value={plan.priceLabel}
                          onChange={(e) => {
                            const next = e.target.value;
                            setDraft((p) => {
                              const plans = [...p.commercial.plans];
                              plans[idx] = { ...plans[idx], priceLabel: next };
                              return { ...p, commercial: { ...p.commercial, plans } };
                            });
                          }}
                          className="bm-input tabular-nums"
                          placeholder="R$ 0.000"
                        />
                        <input
                          type="text"
                          value={plan.cadence}
                          onChange={(e) => {
                            const next = e.target.value;
                            setDraft((p) => {
                              const plans = [...p.commercial.plans];
                              plans[idx] = { ...plans[idx], cadence: next };
                              return { ...p, commercial: { ...p.commercial, plans } };
                            });
                          }}
                          className="bm-input"
                          placeholder="projeto único"
                        />
                        <input
                          type="text"
                          value={plan.timeline}
                          onChange={(e) => {
                            const next = e.target.value;
                            setDraft((p) => {
                              const plans = [...p.commercial.plans];
                              plans[idx] = { ...plans[idx], timeline: next };
                              return { ...p, commercial: { ...p.commercial, plans } };
                            });
                          }}
                          className="bm-input"
                          placeholder="6 semanas"
                        />
                      </div>
                      <input
                        type="text"
                        value={plan.summary}
                        onChange={(e) => {
                          const next = e.target.value;
                          setDraft((p) => {
                            const plans = [...p.commercial.plans];
                            plans[idx] = { ...plans[idx], summary: next };
                            return { ...p, commercial: { ...p.commercial, plans } };
                          });
                        }}
                        className="bm-input"
                      />
                      <label className="block space-y-1.5">
                        <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                          Itens inclusos (um por linha)
                        </span>
                        <textarea
                          rows={3}
                          value={plan.features.join("\n")}
                          onChange={(e) => {
                            const lines = e.target.value.split("\n");
                            setDraft((p) => {
                              const plans = [...p.commercial.plans];
                              plans[idx] = { ...plans[idx], features: lines };
                              return { ...p, commercial: { ...p.commercial, plans } };
                            });
                          }}
                          className="bm-textarea text-[13px]"
                        />
                      </label>
                      <label className="inline-flex items-center gap-2.5 text-[12.5px] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(plan.highlighted)}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((p) => {
                              const plans = p.commercial.plans.map((item, i) => ({
                                ...item,
                                highlighted: i === idx ? checked : false,
                              }));
                              return { ...p, commercial: { ...p.commercial, plans } };
                            });
                          }}
                        />
                        <span style={{ color: "var(--ink-2)" }}>Destacar como plano recomendado</span>
                      </label>
                    </div>
                  ))}
                </div>
              </section>

              {/* Section Visibility Toggles */}
              <section className="rounded-2xl border p-7 sm:p-9 space-y-5" style={cardStyle}>
                <div className="space-y-1">
                  <h2
                    className="font-medium tracking-[-0.025em]"
                    style={{ fontSize: "var(--text-card-title)" }}
                  >
                    Seções visíveis na apresentação
                  </h2>
                  <p className="text-[13px]" style={{ color: "var(--muted)" }}>
                    Escolha exatamente quais capítulos serão exibidos no link do cliente.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {VISIBILITY_LABELS.map(({ key, label }) => {
                    const checked = draft.visibility[key];
                    return (
                      <label
                        key={key}
                        className="flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer text-[13px] transition-[border-color,background-color,transform] duration-150 active:scale-[0.985]"
                        style={{
                          borderColor: checked ? "var(--ink)" : "var(--rule)",
                          backgroundColor: checked
                            ? "var(--surface-2)"
                            : "transparent",
                          color: checked ? "var(--ink)" : "var(--muted)",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              visibility: { ...p.visibility, [key]: e.target.checked },
                            }))
                          }
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className="w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors duration-150"
                          style={{
                            backgroundColor: checked ? "var(--ink)" : "transparent",
                            borderColor: checked ? "var(--ink)" : "var(--rule-strong)",
                            color: "var(--surface)",
                          }}
                        >
                          {checked && (
                            <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                              <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                        <span className="font-medium leading-tight">{label}</span>
                      </label>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
