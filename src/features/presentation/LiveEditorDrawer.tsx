"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { BrandMockupItem, MotionStyle } from "@/domain/brand";
import type {
  Presentation,
  PresentationSectionVisibility,
  PresentationStatus,
} from "@/domain/presentation";
import { BRAND_FONTS } from "@/lib/brand-fonts";
import { sanitizeSafeImageUrl } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  removeBrandLogo,
  uploadBrandLogo,
  uploadBrandMockup,
} from "@/lib/supabase/storage";

type DrawerTab = "marca" | "cores" | "imagens" | "secoes";

const VISIBILITY_LABELS: { key: keyof PresentationSectionVisibility; label: string }[] = [
  { key: "construction", label: "Construção" },
  { key: "motion", label: "Motion" },
  { key: "versions", label: "Logos" },
  { key: "playground", label: "Playground" },
  { key: "clearspace", label: "Respiro e mínimo" },
  { key: "colors", label: "Cores e degradê" },
  { key: "typography", label: "Tipografia" },
  { key: "sitePreview", label: "Site / produto" },
  { key: "voice", label: "Tom de voz" },
  { key: "inUse", label: "Em uso e mockups" },
  { key: "misuse", label: "Uso incorreto" },
  { key: "diagnosis", label: "Diagnóstico" },
  { key: "mentorship", label: "Mentoria" },
  { key: "plans", label: "Planos" },
  { key: "brandKit", label: "Downloads (.zip)" },
];

interface LiveEditorDrawerProps {
  open: boolean;
  presentation: Presentation;
  onChange: (next: Presentation) => void;
  onSave: (next: Presentation) => Promise<void>;
  saving: boolean;
  savedFeedback: boolean;
  saveError: string | null;
  onClose: () => void;
}

function titleFromFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  if (!base) return "Nova aplicação";
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Não foi possível ler a imagem."));
    };
    reader.onerror = () => reject(new Error("Falha ao ler a imagem."));
    reader.readAsDataURL(file);
  });
}

export function LiveEditorDrawer({
  open,
  presentation,
  onChange,
  onSave,
  saving,
  savedFeedback,
  saveError,
  onClose,
}: LiveEditorDrawerProps) {
  const [renderedOpen, setRenderedOpen] = useState(open);
  const [isClosing, setIsClosing] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerTab>("marca");
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open) {
      setRenderedOpen(true);
      setIsClosing(false);
      return;
    }

    if (renderedOpen) {
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setRenderedOpen(false);
        setIsClosing(false);
        closeTimerRef.current = null;
      }, 170);
    }
  }, [open, renderedOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const requestClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setRenderedOpen(false);
      setIsClosing(false);
      closeTimerRef.current = null;
      onClose();
    }, 170);
  }, [isClosing, onClose]);

  useEffect(() => {
    if (!renderedOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [renderedOpen, requestClose]);

  if (!renderedOpen) return null;

  const { brand, client, visibility } = presentation;
  const mockups = brand.mockups ?? [];

  const handleLogoFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "customLogo" | "symbolLogo"
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError(null);
    setUploadStatus(kind === "customLogo" ? "Enviando logo..." : "Enviando ícone...");
    try {
      const prevStoragePath = brand[kind]?.storagePath;
      if (isSupabaseConfigured()) {
        const uploaded = await uploadBrandLogo(file, presentation.id);
        onChange({
          ...presentation,
          brand: {
            ...brand,
            [kind]: {
              imageUrl: uploaded.imageUrl,
              storagePath: uploaded.storagePath,
              svgMarkup: uploaded.svgMarkup,
              includesWordmark:
                kind === "customLogo"
                  ? brand.customLogo?.includesWordmark ?? true
                  : false,
            },
          },
        });
        if (prevStoragePath && prevStoragePath !== uploaded.storagePath) {
          await removeBrandLogo(prevStoragePath);
        }
      } else {
        const imageUrl = await readAsDataUrl(file);
        const svgMarkup =
          file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")
            ? await file.text()
            : undefined;
        onChange({
          ...presentation,
          brand: {
            ...brand,
            [kind]: {
              imageUrl,
              svgMarkup,
              includesWordmark:
                kind === "customLogo"
                  ? brand.customLogo?.includesWordmark ?? true
                  : false,
            },
          },
        });
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Não foi possível enviar o arquivo."
      );
    } finally {
      setUploadStatus(null);
    }
  };

  const handleMockupFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploadError(null);
    const added: BrandMockupItem[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadStatus(
          files.length > 1
            ? `Enviando ${i + 1} de ${files.length}...`
            : "Enviando imagem..."
        );
        let imageUrl: string;
        let storagePath: string | undefined;
        if (isSupabaseConfigured()) {
          const uploaded = await uploadBrandMockup(file, presentation.id);
          imageUrl = uploaded.imageUrl;
          storagePath = uploaded.storagePath;
        } else {
          imageUrl = await readAsDataUrl(file);
        }
        added.push({
          id: `mockup-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          tag: "Aplicação",
          title: titleFromFileName(file.name),
          description: "",
          imageUrl,
          storagePath,
          featured: mockups.length === 0 && i === 0,
        });
      }
      if (added.length > 0) {
        onChange({
          ...presentation,
          brand: { ...brand, mockups: [...mockups, ...added] },
        });
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Não foi possível enviar a imagem."
      );
      if (added.length > 0) {
        onChange({
          ...presentation,
          brand: { ...brand, mockups: [...mockups, ...added] },
        });
      }
    } finally {
      setUploadStatus(null);
    }
  };

  const updateMockup = (id: string, patch: Partial<BrandMockupItem>) => {
    onChange({
      ...presentation,
      brand: {
        ...brand,
        mockups: mockups.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      },
    });
  };

  const moveMockup = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= mockups.length) return;
    const copy = [...mockups];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange({ ...presentation, brand: { ...brand, mockups: copy } });
  };

  const removeMockup = async (item: BrandMockupItem) => {
    onChange({
      ...presentation,
      brand: { ...brand, mockups: mockups.filter((m) => m.id !== item.id) },
    });
    if (item.storagePath && isSupabaseConfigured()) {
      await removeBrandLogo(item.storagePath);
    }
  };

  const updateColor = (
    idx: number,
    patch: Partial<(typeof brand.colors)[number]>
  ) => {
    const nextColors = brand.colors.map((c, i) =>
      i === idx ? { ...c, ...patch } : c
    );
    onChange({
      ...presentation,
      brand: { ...brand, colors: nextColors },
    });
  };

  return (
    <aside
      data-lenis-prevent
      aria-label="Edição ao vivo"
      className={`fixed top-3 right-3 bottom-3 z-50 w-[420px] max-w-[calc(100vw-24px)] rounded-2xl border flex flex-col overflow-hidden ${
        isClosing ? "cm-modal-out" : "cm-modal-in"
      }`}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--rule)",
        color: "var(--ink)",
        boxShadow: "var(--shadow-popover)",
      }}
    >
      {/* Header */}
      <div
        className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
        style={{ borderColor: "var(--rule)" }}
      >
        <div className="min-w-0">
          <div className="text-[14.5px] font-semibold tracking-[-0.02em]">
            Edição ao vivo
          </div>
          <div className="text-[11px] truncate" style={{ color: "var(--muted)" }}>
            Alterações aparecem na hora
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/editor/${presentation.id}`}
            className="h-7 px-3 rounded-full text-[11.5px] font-medium inline-flex items-center border transition-colors hover:bg-[var(--surface-recessed)]"
            style={{ borderColor: "var(--rule)", color: "var(--ink-2)" }}
          >
            Completo
          </Link>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Fechar edição ao vivo"
            className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-recessed)]"
            style={{ color: "var(--muted)" }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4 4L12 12M12 4L4 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-5 pt-3 pb-2 shrink-0">
        <div
          className="grid grid-cols-4 p-0.5 rounded-xl"
          style={{ backgroundColor: "var(--surface-recessed)" }}
        >
          {(
            [
              { id: "marca", label: "Marca" },
              { id: "cores", label: "Cores" },
              { id: "imagens", label: "Imagens" },
              { id: "secoes", label: "Seções" },
            ] as { id: DrawerTab; label: string }[]
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className="h-8 rounded-lg text-[11.5px] font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? "var(--surface)" : "transparent",
                  color: active ? "var(--ink)" : "var(--muted)",
                  boxShadow: active ? "var(--shadow-subtle)" : "none",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div
        data-lenis-prevent
        className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-4"
      >
        {uploadError && (
          <div
            className="rounded-xl px-3.5 py-2.5 text-[12px] border flex items-center justify-between gap-2"
            style={{
              borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
              color: "var(--danger)",
            }}
          >
            <span>{uploadError}</span>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="underline cursor-pointer shrink-0"
            >
              OK
            </button>
          </div>
        )}

        <div key={activeTab} className="space-y-4 cm-panel-swap">
          {activeTab === "marca" && (
            <>
              <label className="block space-y-1.5">
                <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                  Empresa cliente
                </span>
                <input
                  type="text"
                  value={client.companyName}
                  onChange={(e) =>
                    onChange({
                      ...presentation,
                      client: { ...client, companyName: e.target.value },
                    })
                  }
                  className="bm-input"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                  Nome da marca
                </span>
                <input
                  type="text"
                  value={brand.name}
                  onChange={(e) =>
                    onChange({
                      ...presentation,
                      brand: { ...brand, name: e.target.value },
                    })
                  }
                  className="bm-input"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                  Setor
                </span>
                <input
                  type="text"
                  value={brand.sector}
                  onChange={(e) =>
                    onChange({
                      ...presentation,
                      brand: { ...brand, sector: e.target.value },
                    })
                  }
                  className="bm-input"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                  Tagline
                </span>
                <input
                  type="text"
                  value={brand.tagline}
                  onChange={(e) =>
                    onChange({
                      ...presentation,
                      brand: { ...brand, tagline: e.target.value },
                    })
                  }
                  className="bm-input"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                  Conceito
                </span>
                <textarea
                  rows={3}
                  value={brand.concept}
                  onChange={(e) =>
                    onChange({
                      ...presentation,
                      brand: { ...brand, concept: e.target.value },
                    })
                  }
                  className="bm-textarea resize-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                    Fonte
                  </span>
                  <select
                    value={brand.fontFamily ?? "dm-sans"}
                    onChange={(e) =>
                      onChange({
                        ...presentation,
                        brand: { ...brand, fontFamily: e.target.value },
                      })
                    }
                    className="bm-input"
                  >
                    {BRAND_FONTS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                    Motion
                  </span>
                  <select
                    value={brand.motion}
                    onChange={(e) =>
                      onChange({
                        ...presentation,
                        brand: { ...brand, motion: e.target.value as MotionStyle },
                      })
                    }
                    className="bm-input"
                  >
                    <option value="reveal">Luz & Foco</option>
                    <option value="type">Cortina Editorial</option>
                    <option value="orbit">Montagem Magnética</option>
                    <option value="draw">Traço Arquitetural</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <label
                  className="h-9 px-3 rounded-xl border text-[12px] font-medium flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-recessed)]"
                  style={{ borderColor: "var(--rule)" }}
                >
                  <input
                    type="file"
                    accept="image/svg+xml,image/png,image/webp,image/jpeg"
                    onChange={(e) => handleLogoFile(e, "customLogo")}
                    className="sr-only"
                  />
                  <span>Trocar logo</span>
                </label>
                <label
                  className="h-9 px-3 rounded-xl border text-[12px] font-medium flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-recessed)]"
                  style={{ borderColor: "var(--rule)" }}
                >
                  <input
                    type="file"
                    accept="image/svg+xml,image/png,image/webp,image/jpeg"
                    onChange={(e) => handleLogoFile(e, "symbolLogo")}
                    className="sr-only"
                  />
                  <span>Trocar ícone</span>
                </label>
              </div>
              {uploadStatus && (
                <div className="text-[11.5px]" style={{ color: "var(--muted)" }}>
                  {uploadStatus}
                </div>
              )}
            </>
          )}

          {activeTab === "cores" && (
            <div className="space-y-3">
              {brand.colors.map((c, idx) => (
                <div
                  key={`${idx}-${c.name}`}
                  className="rounded-xl p-3.5 border space-y-2.5"
                  style={{
                    borderColor: "var(--rule)",
                    backgroundColor: "var(--surface-2)",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      value={c.hex}
                      onChange={(e) =>
                        updateColor(idx, { hex: e.target.value.toUpperCase() })
                      }
                      aria-label={`Cor ${c.name}`}
                      className="w-9 h-9 rounded-lg border-0 bg-transparent cursor-pointer shrink-0 p-0"
                    />
                    <input
                      type="text"
                      value={c.name}
                      onChange={(e) => updateColor(idx, { name: e.target.value })}
                      className="bm-input h-9 flex-1"
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={c.ratio}
                      onChange={(e) =>
                        updateColor(idx, { ratio: Number(e.target.value) || 0 })
                      }
                      aria-label="Proporção"
                      className="bm-input h-9 w-16 text-center tabular-nums"
                    />
                  </div>
                  <input
                    type="text"
                    value={c.hex}
                    onChange={(e) => updateColor(idx, { hex: e.target.value })}
                    className="bm-input h-8 text-[12px] font-mono"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === "imagens" && (
            <div className="space-y-3.5">
              <label
                className={`w-full h-10 rounded-xl text-[12.5px] font-medium flex items-center justify-center cursor-pointer ${
                  uploadStatus ? "opacity-60 pointer-events-none" : ""
                }`}
                style={{
                  backgroundColor: "var(--ink)",
                  color: "var(--surface)",
                }}
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={handleMockupFiles}
                  className="sr-only"
                  disabled={Boolean(uploadStatus)}
                />
                <span>{uploadStatus ?? "Adicionar imagens (auto WebP)"}</span>
              </label>

              {mockups.length === 0 ? (
                <p className="text-[12.5px] text-center py-8" style={{ color: "var(--muted)" }}>
                  Nenhuma imagem ainda. Envie mockups ou a capa da marca.
                </p>
              ) : (
                <div className="space-y-3">
                  {mockups.map((item, idx) => {
                    const safeUrl = sanitizeSafeImageUrl(item.imageUrl);
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl p-3 border space-y-2.5"
                        style={{
                          borderColor: item.featured ? "var(--ink)" : "var(--rule)",
                          backgroundColor: "var(--surface-2)",
                        }}
                      >
                        <div className="flex gap-3">
                          <div className="w-20 h-14 rounded-lg overflow-hidden bg-black/10 shrink-0">
                            {safeUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={safeUrl}
                                alt={item.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                updateMockup(item.id, { title: e.target.value })
                              }
                              placeholder="Título"
                              className="bm-input h-7 text-[12px] px-2.5"
                            />
                            <input
                              type="text"
                              value={item.tag}
                              onChange={(e) =>
                                updateMockup(item.id, { tag: e.target.value })
                              }
                              placeholder="Tag"
                              className="bm-input h-7 text-[11.5px] px-2.5"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateMockup(item.id, { featured: !item.featured })
                            }
                            className="h-7 px-2.5 rounded-lg text-[11px] font-medium cursor-pointer"
                            style={{
                              backgroundColor: item.featured
                                ? "var(--ink)"
                                : "var(--surface)",
                              color: item.featured
                                ? "var(--surface)"
                                : "var(--ink-2)",
                              border: "1px solid var(--rule)",
                            }}
                          >
                            {item.featured ? "Capa" : "Virar capa"}
                          </button>
                          <button
                            type="button"
                            onClick={() => moveMockup(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Mover para cima"
                            className="h-7 px-2 rounded-lg text-[11px] cursor-pointer disabled:opacity-35 border"
                            style={{ borderColor: "var(--rule)", backgroundColor: "var(--surface)" }}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveMockup(idx, 1)}
                            disabled={idx === mockups.length - 1}
                            aria-label="Mover para baixo"
                            className="h-7 px-2 rounded-lg text-[11px] cursor-pointer disabled:opacity-35 border"
                            style={{ borderColor: "var(--rule)", backgroundColor: "var(--surface)" }}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMockup(item)}
                            className="h-7 px-2.5 rounded-lg text-[11px] font-medium cursor-pointer ml-auto"
                            style={{ color: "var(--danger)" }}
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "secoes" && (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
                  Status comercial
                </span>
                <select
                  value={presentation.status}
                  onChange={(e) =>
                    onChange({
                      ...presentation,
                      status: e.target.value as PresentationStatus,
                    })
                  }
                  className="bm-input"
                >
                  <option value="draft">Rascunho</option>
                  <option value="ready">Pronta</option>
                  <option value="presented">Apresentada</option>
                  <option value="approved">Aprovada</option>
                </select>
              </label>

              <div className="space-y-1.5">
                {VISIBILITY_LABELS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl border cursor-pointer text-[12.5px]"
                    style={{
                      borderColor: visibility[key] ? "var(--ink)" : "var(--rule)",
                      backgroundColor: visibility[key]
                        ? "var(--surface-2)"
                        : "transparent",
                    }}
                  >
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={visibility[key]}
                      onChange={(e) =>
                        onChange({
                          ...presentation,
                          visibility: { ...visibility, [key]: e.target.checked },
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div
        className="px-5 py-3.5 border-t flex items-center justify-between gap-3 shrink-0"
        style={{ borderColor: "var(--rule)", backgroundColor: "var(--surface)" }}
      >
        <span
          className="text-[11.5px] truncate"
          style={{
            color: saveError
              ? "var(--danger)"
              : savedFeedback
                ? "var(--success)"
                : "var(--muted)",
          }}
        >
          {saveError
            ? saveError
            : savedFeedback
              ? "Salvo no banco"
              : "Edição em tempo real"}
        </span>

        <button
          type="button"
          onClick={() => onSave(presentation)}
          disabled={saving}
          className="btn-bm-dark h-9 px-5 cursor-pointer disabled:opacity-60 shrink-0"
        >
          {saving ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </aside>
  );
}
