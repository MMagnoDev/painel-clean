"use client";

import React, { useEffect, useState } from "react";
import {
  clearSupabaseConfig,
  getSupabaseConfig,
  saveSupabaseConfig,
  testSupabaseConnection,
  type SupabaseConnectionResult,
} from "@/lib/supabase/client";

interface SupabaseConnectModalProps {
  open: boolean;
  onClose: () => void;
  onStatusChange: (connected: boolean) => void;
}

export function SupabaseConnectModal({
  open,
  onClose,
  onStatusChange,
}: SupabaseConnectModalProps) {
  const [url, setUrl] = useState("");
  const [publishableKey, setPublishableKey] = useState("");
  const [source, setSource] = useState<"custom" | "env" | "none">("none");
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<SupabaseConnectionResult | null>(null);

  useEffect(() => {
    if (!open) return;
    const cfg = getSupabaseConfig();
    setUrl(cfg.url);
    setPublishableKey(cfg.publishableKey);
    setSource(cfg.source);
    setResult(null);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleTest = async () => {
    setTesting(true);
    setResult(null);
    try {
      const res = await testSupabaseConnection({ url, publishableKey });
      setResult(res);
    } finally {
      setTesting(false);
    }
  };

  const handleSaveAndConnect = async () => {
    setSaving(true);
    setResult(null);
    try {
      const res = await testSupabaseConnection({ url, publishableKey });
      setResult(res);
      if (!res.ok) {
        onStatusChange(false);
        return;
      }
      saveSupabaseConfig(url, publishableKey);
      setSource("custom");
      onStatusChange(true);
    } finally {
      setSaving(false);
    }
  };

  const handleResetToEnv = async () => {
    clearSupabaseConfig();
    const cfg = getSupabaseConfig();
    setUrl(cfg.url);
    setPublishableKey(cfg.publishableKey);
    setSource(cfg.source);
    setResult(null);

    if (cfg.url && cfg.publishableKey) {
      const res = await testSupabaseConnection();
      setResult(res);
      onStatusChange(res.ok);
    } else {
      onStatusChange(false);
    }
  };

  const sourceLabel =
    source === "env"
      ? "Variáveis .env"
      : source === "custom"
        ? "Configuração manual"
        : "Não configurado";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="supabase-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/40 transition-opacity duration-300"
        onClick={onClose}
      />

      <div
        className="relative z-10 w-full max-w-lg rounded-2xl border p-7 sm:p-8 space-y-6"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--rule)",
          boxShadow: "var(--shadow-popover)",
          color: "var(--ink)",
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11.5px] font-medium" style={{ color: "var(--muted)" }}>
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: result?.ok
                    ? "var(--success)"
                    : source === "none"
                      ? "var(--muted)"
                      : "var(--brand)",
                }}
              />
              <span>{sourceLabel}</span>
            </div>
            <h2
              id="supabase-modal-title"
              className="text-[20px] font-medium tracking-[-0.025em]"
            >
              Conectar Supabase
            </h2>
            <p className="text-[13px]" style={{ color: "var(--muted)" }}>
              Conecte seu projeto Supabase para sincronizar apresentações na nuvem entre toda a equipe comercial.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-bm-secondary h-8 px-3 shrink-0 cursor-pointer"
          >
            Fechar
          </button>
        </div>

        <div className="space-y-4">
          <label className="block space-y-2">
            <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
              Project URL
            </span>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://seu-projeto.supabase.co"
              className="bm-input"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-[12px] font-medium" style={{ color: "var(--ink-2)" }}>
              Publishable Key
            </span>
            <input
              type="text"
              value={publishableKey}
              onChange={(e) => setPublishableKey(e.target.value)}
              placeholder="sb_publishable_..."
              className="bm-input font-mono text-[12.5px]"
            />
          </label>
        </div>

        {result && (
          <div
            className="rounded-xl px-4 py-3 text-[12.5px] border"
            style={{
              borderColor: result.ok
                ? "color-mix(in srgb, var(--success) 35%, transparent)"
                : "color-mix(in srgb, var(--danger) 35%, transparent)",
              backgroundColor: result.ok
                ? "color-mix(in srgb, var(--success) 7%, transparent)"
                : "color-mix(in srgb, var(--danger) 7%, transparent)",
              color: result.ok ? "var(--success)" : "var(--danger)",
            }}
          >
            {result.ok
              ? `Conexão ativa (${result.latencyMs} ms). Tabela presentations acessível com ${result.count ?? 0} registros.`
              : `Falha na conexão: ${result.error}`}
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || saving}
              className="btn-bm-secondary h-9 px-4 cursor-pointer disabled:opacity-60"
            >
              {testing ? "Testando..." : "Testar conexão"}
            </button>
            {source === "custom" && (
              <button
                type="button"
                onClick={handleResetToEnv}
                className="btn-bm-secondary h-9 px-4 cursor-pointer"
                style={{ color: "var(--muted)" }}
              >
                Usar padrão .env
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveAndConnect}
            disabled={saving || testing}
            className="btn-bm-primary h-9 px-5 cursor-pointer disabled:opacity-60"
          >
            {saving ? "Conectando..." : "Conectar e salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}
