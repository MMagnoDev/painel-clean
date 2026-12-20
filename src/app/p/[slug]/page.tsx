"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { Presentation } from "@/domain/presentation";
import { presentationRepository } from "@/repositories";
import { PresentationPortal } from "@/features/presentation/PresentationPortal";
import { CommercialMeetingPortal } from "@/features/commercial-meeting/CommercialMeetingPortal";

export default function ClientPresentationPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";

  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    presentationRepository
      .getBySlug(slug)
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
  }, [slug]);

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6 text-sm"
        style={{ backgroundColor: "var(--shell-bg)", color: "var(--muted)" }}
      >
        Carregando apresentação...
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
          style={{
            backgroundColor: "var(--surface)",
            boxShadow: "var(--shadow-subtle)",
          }}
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
          <p className="text-[13.5px] leading-[1.55]" style={{ color: "var(--muted)" }}>
            {loadError ? (
              loadError
            ) : (
              <>
                Não encontramos nenhuma proposta publicada para o endereço{" "}
                <code className="px-1.5 py-0.5 rounded bg-black/5">/p/{slug}</code>.
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              href="/dashboard"
              className="btn-bm-primary px-5 h-10"
            >
              Ir para o painel
            </Link>
            <Link
              href="/p/subba-marketing"
              className="px-5 h-10 inline-flex items-center justify-center rounded-full text-[12px] font-medium btn-press"
              style={{
                backgroundColor: "var(--surface-recessed)",
                color: "var(--ink)",
              }}
            >
              Ver vitrine demo
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (presentation.presentationType === "commercial") {
    return <CommercialMeetingPortal presentation={presentation} />;
  }

  return <PresentationPortal presentation={presentation} />;
}
