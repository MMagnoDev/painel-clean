"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup";

function sanitizeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/dashboard";
  }
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(
    () => sanitizeNextPath(searchParams.get("next")),
    [searchParams]
  );
  const callbackError = searchParams.get("error");

  const [mode, setMode] = useState<AuthMode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    callbackError === "auth_callback"
      ? "Não foi possível confirmar o link de acesso. Tente novamente ou faça login."
      : null
  );
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!isSupabaseConfigured()) {
      setErrorMsg("Supabase não está configurado neste ambiente (.env).");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = getSupabaseClient();

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        router.push(nextPath);
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            nextPath
          )}`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session) {
        router.push(nextPath);
        router.refresh();
        return;
      }

      setInfoMsg(
        "Conta criada! Enviamos um e-mail de confirmação para o seu endereço. Confirme o link para acessar o painel."
      );
      setPassword("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro inesperado ao autenticar."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 py-12"
      style={{ backgroundColor: "var(--shell-bg)", color: "var(--ink)" }}
    >
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div
            className="text-[11.5px] font-medium uppercase tracking-[0.08em]"
            style={{ color: "var(--muted)" }}
          >
            BrandMedia · Equipe Comercial
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.75rem, 3vw, 2.125rem)",
              fontWeight: 500,
              letterSpacing: "-0.035em",
              lineHeight: 1.1,
            }}
          >
            {mode === "signin" ? "Acessar painel" : "Criar conta"}
          </h1>
          <p className="text-[13.5px]" style={{ color: "var(--muted)" }}>
            Entre com sua conta da equipe para criar, editar e publicar apresentações comerciais.
          </p>
        </div>

        <div
          className="rounded-2xl border p-7 sm:p-8 space-y-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--rule)",
            boxShadow: "var(--shadow-subtle)",
          }}
        >
          {/* Mode Switch */}
          <div
            className="grid grid-cols-2 p-1 rounded-full border"
            style={{
              backgroundColor: "var(--surface-2)",
              borderColor: "var(--rule)",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className="h-9 rounded-full text-[13px] font-medium cursor-pointer bm-state-transition"
              style={{
                backgroundColor: mode === "signin" ? "var(--ink)" : "transparent",
                color: mode === "signin" ? "var(--surface)" : "var(--muted)",
              }}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className="h-9 rounded-full text-[13px] font-medium cursor-pointer bm-state-transition"
              style={{
                backgroundColor: mode === "signup" ? "var(--ink)" : "transparent",
                color: mode === "signup" ? "var(--surface)" : "var(--muted)",
              }}
            >
              Criar conta
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <label className="block space-y-2">
                <span
                  className="text-[12px] font-medium"
                  style={{ color: "var(--ink-2)" }}
                >
                  Nome completo
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Seu nome"
                  autoComplete="name"
                  className="bm-input"
                />
              </label>
            )}

            <label className="block space-y-2">
              <span
                className="text-[12px] font-medium"
                style={{ color: "var(--ink-2)" }}
              >
                E-mail
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@empresa.com"
                autoComplete="email"
                className="bm-input"
              />
            </label>

            <label className="block space-y-2">
              <span
                className="text-[12px] font-medium"
                style={{ color: "var(--ink-2)" }}
              >
                Senha
              </span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "Mínimo de 6 caracteres" : "••••••••"}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                className="bm-input"
              />
            </label>

            {errorMsg && (
              <div
                className="rounded-xl px-4 py-3 text-[12.5px] border"
                style={{
                  borderColor: "color-mix(in srgb, var(--danger) 35%, transparent)",
                  backgroundColor: "color-mix(in srgb, var(--danger) 7%, transparent)",
                  color: "var(--danger)",
                }}
              >
                {errorMsg}
              </div>
            )}

            {infoMsg && (
              <div
                className="rounded-xl px-4 py-3 text-[12.5px] border"
                style={{
                  borderColor: "color-mix(in srgb, var(--success) 35%, transparent)",
                  backgroundColor: "color-mix(in srgb, var(--success) 7%, transparent)",
                  color: "var(--success)",
                }}
              >
                {infoMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-bm-primary w-full h-10 mt-2 cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? mode === "signin"
                  ? "Entrando..."
                  : "Criando conta..."
                : mode === "signin"
                  ? "Entrar no painel"
                  : "Criar conta"}
            </button>
          </form>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="btn-bm-secondary h-9 px-5 inline-flex items-center"
          >
            Ver vitrine demo
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center p-6 text-sm"
          style={{ backgroundColor: "var(--shell-bg)", color: "var(--muted)" }}
        >
          Carregando...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
