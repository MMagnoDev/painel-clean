"use client";

import React, { useState } from "react";
import type { BrandMockupItem } from "@/domain/brand";
import { sanitizeSafeImageUrl } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { removeBrandLogo, uploadBrandMockup } from "@/lib/supabase/storage";

interface MockupsEditorTabProps {
  presentationId: string;
  mockups: BrandMockupItem[];
  onChange: (next: BrandMockupItem[]) => void;
  cardStyle: React.CSSProperties;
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
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Não foi possível ler a imagem."));
      }
    };
    reader.onerror = () => reject(new Error("Falha ao ler a imagem."));
    reader.readAsDataURL(file);
  });
}

export function MockupsEditorTab({
  presentationId,
  mockups,
  onChange,
  cardStyle,
}: MockupsEditorTabProps) {
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (fileList.length === 0) return;

    setUploadError(null);
    setBusy(true);

    const added: BrandMockupItem[] = [];
    const hasExisting = mockups.length > 0;

    try {
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        setUploadStatus(
          fileList.length > 1
            ? `Enviando ${i + 1} de ${fileList.length}...`
            : "Enviando imagem..."
        );

        let imageUrl: string;
        let storagePath: string | undefined;

        if (isSupabaseConfigured()) {
          const uploaded = await uploadBrandMockup(file, presentationId);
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
          featured: !hasExisting && i === 0,
        });
      }

      if (added.length > 0) {
        onChange([...mockups, ...added]);
      }
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        console.error(err);
      }
      setUploadError(
        err instanceof Error ? err.message : "Não foi possível enviar a imagem."
      );
      if (added.length > 0) {
        onChange([...mockups, ...added]);
      }
    } finally {
      setBusy(false);
      setUploadStatus(null);
    }
  };

  const updateItem = (id: string, patch: Partial<BrandMockupItem>) => {
    onChange(mockups.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const toggleFeatured = (id: string) => {
    onChange(
      mockups.map((item) =>
        item.id === id ? { ...item, featured: !item.featured } : item
      )
    );
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= mockups.length) return;
    const copy = [...mockups];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const handleRemove = async (item: BrandMockupItem) => {
    onChange(mockups.filter((m) => m.id !== item.id));
    if (item.storagePath && isSupabaseConfigured()) {
      await removeBrandLogo(item.storagePath);
    }
  };

  return (
    <section className="rounded-2xl border p-7 sm:p-9 space-y-7" style={cardStyle}>
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <h2
            className="font-medium tracking-[-0.025em]"
            style={{ fontSize: "var(--text-card-title)" }}
          >
            Imagens e mockups
          </h2>
          <p className="text-[13px] leading-[1.5]" style={{ color: "var(--muted)" }}>
            A primeira imagem marcada como capa vira o fundo principal da apresentação. As demais alimentam os banners dos capítulos, as miniaturas do menu lateral e a galeria de aplicações. PNG e JPEG são convertidos automaticamente para WebP.
          </p>
        </div>

        <label
          className={`btn-bm-dark h-10 px-5 gap-2 shrink-0 cursor-pointer inline-flex items-center justify-center ${
            busy ? "opacity-60 pointer-events-none" : ""
          }`}
        >
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            onChange={handleFilesSelected}
            className="sr-only"
            disabled={busy}
          />
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 10.5V3.5M8 3.5L5.2 6.3M8 3.5L10.8 6.3M2.5 11.5V12.5C2.5 13.05 2.95 13.5 3.5 13.5H12.5C13.05 13.5 13.5 13.05 13.5 12.5V11.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{uploadStatus ?? "Enviar imagens"}</span>
        </label>
      </div>

      {uploadError && (
        <div
          className="rounded-xl px-4 py-3 text-[13px] border flex items-center justify-between gap-4"
          style={{
            borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
            backgroundColor: "color-mix(in srgb, var(--danger) 7%, transparent)",
            color: "var(--danger)",
          }}
        >
          <span>{uploadError}</span>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="text-[12px] font-medium underline cursor-pointer shrink-0"
          >
            Fechar
          </button>
        </div>
      )}

      {mockups.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed p-12 text-center space-y-3 flex flex-col items-center"
          style={{
            borderColor: "var(--rule-strong)",
            backgroundColor: "var(--surface-2)",
          }}
        >
          <div
            className="w-11 h-11 rounded-xl border flex items-center justify-center mb-1"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--rule)",
              color: "var(--muted)",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="9" cy="10" r="1.5" fill="currentColor" />
              <path d="M4 17l5-5 4 4 3-3 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="text-[15px] font-medium" style={{ color: "var(--ink)" }}>
            Nenhuma imagem adicionada ainda
          </div>
          <p className="text-[13px] max-w-md mx-auto leading-[1.55]" style={{ color: "var(--muted)" }}>
            Envie a capa e os mockups do brand book em PNG, JPEG ou WebP. Você poderá definir a ordem, editar os títulos e escolher a imagem de destaque.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {mockups.map((item, idx) => {
            const safeUrl = sanitizeSafeImageUrl(item.imageUrl);
            return (
              <div
                key={item.id}
                className="rounded-2xl border p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start"
                style={{
                  borderColor: item.featured ? "var(--ink)" : "var(--rule)",
                  backgroundColor: "var(--surface-2)",
                }}
              >
                {/* Thumbnail Preview */}
                <div className="md:col-span-4 space-y-2.5">
                  <div
                    className="relative rounded-xl overflow-hidden aspect-[16/10] bg-black/10 border"
                    style={{ borderColor: "var(--rule)" }}
                  >
                    <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-md text-[10.5px] font-medium tabular-nums bg-black/65 text-white backdrop-blur-sm">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {safeUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={safeUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: "var(--muted)" }}>
                        Prévia indisponível
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(item.id)}
                      aria-pressed={Boolean(item.featured)}
                      className="h-8 px-3 rounded-lg text-[11.5px] font-medium cursor-pointer transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97]"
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
                      {item.featured ? "Capa / Destaque" : "Marcar como capa"}
                    </button>

                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      title="Mover para cima"
                      aria-label="Mover imagem para cima"
                      className="h-8 px-2.5 rounded-lg text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer transition-transform duration-150 active:scale-[0.95] disabled:opacity-35"
                      style={{
                        backgroundColor: "var(--surface)",
                        color: "var(--ink-2)",
                        border: "1px solid var(--rule)",
                      }}
                    >
                      <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M8 12.5V3.5M8 3.5L4.5 7M8 3.5L11.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Subir</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === mockups.length - 1}
                      title="Mover para baixo"
                      aria-label="Mover imagem para baixo"
                      className="h-8 px-2.5 rounded-lg text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer transition-transform duration-150 active:scale-[0.95] disabled:opacity-35"
                      style={{
                        backgroundColor: "var(--surface)",
                        color: "var(--ink-2)",
                        border: "1px solid var(--rule)",
                      }}
                    >
                      <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M8 3.5V12.5M8 12.5L4.5 9M8 12.5L11.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Descer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      className="h-8 px-3 rounded-lg text-[11.5px] font-medium cursor-pointer ml-auto transition-opacity duration-150 hover:opacity-80 active:scale-[0.97]"
                      style={{ color: "var(--danger)" }}
                    >
                      Remover
                    </button>
                  </div>
                </div>

                {/* Editable Metadata */}
                <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Tag / categoria
                    </span>
                    <input
                      type="text"
                      value={item.tag}
                      onChange={(e) => updateItem(item.id, { tag: e.target.value })}
                      placeholder="Ex.: Sinalização, Cartaz, Celular"
                      className="bm-input"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Título
                    </span>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      placeholder="Título da peça"
                      className="bm-input"
                    />
                  </label>

                  <label className="block sm:col-span-2 space-y-1.5">
                    <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
                      Descrição
                    </span>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) =>
                        updateItem(item.id, { description: e.target.value })
                      }
                      placeholder="Contexto exibido ao abrir a imagem em tela cheia"
                      className="bm-textarea resize-none"
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
