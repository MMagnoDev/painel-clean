"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Presentation } from "@/domain/presentation";
import { presentationRepository } from "@/repositories";
import { PresentationEditor } from "@/features/editor/PresentationEditor";

export default function EditorPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    presentationRepository
      .getById(id)
      .then((result) => {
        if (!active) return;
        setPresentation(result);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : "Erro ao carregar a apresentação."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6 text-sm"
        style={{ backgroundColor: "var(--shell-bg)", color: "var(--muted)" }}
      >
        Carregando editor...
      </div>
    );
  }

  if (!presentation) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ backgroundColor: "var(--shell-bg)", color: "var(--ink)" }}
      >
        <div
          className="w-full max-w-md rounded-2xl p-8 space-y-5 text-center"
          style={{ backgroundColor: "var(--surface)", boxShadow: "var(--shadow-subtle)" }}
        >
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.75rem",
              fontWeight: 500,
              letterSpacing: "-0.03em",
            }}
          >
            Apresentação não encontrada
          </h1>
          <p className="text-[13.5px]" style={{ color: "var(--muted)" }}>
            {loadError ?? "O registro solicitado não existe no painel."}
          </p>
          <Link href="/dashboard" className="btn-bm-primary px-6 h-10">
            Voltar ao painel
          </Link>
        </div>
      </div>
    );
  }

  return <PresentationEditor initialPresentation={presentation} />;
}
