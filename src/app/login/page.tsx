"use client";

import React, { Suspense, useEffect, useId, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { mapAuthErrorMessage, sanitizeRedirectPath } from "@/lib/security";

const GrainGradient = dynamic(
  () => import("@paper-design/shaders-react").then((m) => m.GrainGradient),
  { ssr: false }
);

type AuthMode = "signin" | "signup";

interface FieldBoxProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  placeholder?: string;
}

function FieldBox({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  required,
  minLength,
  placeholder,
}: FieldBoxProps) {
  const inputId = useId();
  const isPassword = type === "password";
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-[12.5px] font-medium text-[#373B47] select-none"
      >
        {label}
      </label>
      <div className="relative flex h-[46px] items-center overflow-hidden rounded-[11px] border border-black/15 bg-white transition-[border-color,box-shadow] duration-150 hover:border-black/25 focus-within:border-[#111216] focus-within:ring-2 focus-within:ring-black/5">
        <input
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          value={value}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`h-full min-w-0 flex-1 rounded-[10px] bg-transparent px-3.5 text-[14.5px] text-[#111216] outline-none placeholder:text-[#767B88] ${
            isPassword ? "pr-11" : ""
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            title={showPassword ? "Ocultar senha" : "Mostrar senha"}
            className="absolute right-2 z-10 flex h-8 w-8 items-center justify-center rounded-md text-black/45 transition-colors hover:text-[#111216] cursor-pointer"
          >
            {showPassword ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                <path d="m2 2 20 20" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(
    () => sanitizeRedirectPath(searchParams.get("next"), "/dashboard"),
    [searchParams]
  );
  const callbackError = searchParams.get("error");

  const [mode, setMode] = useState<AuthMode>("signin");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showShader, setShowShader] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    callbackError === "auth_callback"
      ? "Não foi possível confirmar o link de acesso. Tente novamente ou faça login."
      : null
  );
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Mount WebGL shader only on desktop after initial paint (respects reduced motion)
  useEffect(() => {
    if (window.innerWidth < 1024) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setShowShader(true), 120);
    return () => window.clearTimeout(id);
  }, []);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!isSupabaseConfigured()) {
      setErrorMsg("Serviço de autenticação não configurado neste ambiente.");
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
          setErrorMsg(mapAuthErrorMessage(error.message));
          return;
        }
        router.push(nextPath);
        router.refresh();
        return;
      }

      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            nextPath
          )}`,
        },
      });

      if (error) {
        setErrorMsg(mapAuthErrorMessage(error.message));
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
    } catch {
      setErrorMsg("Não foi possível autenticar. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="min-h-screen bg-[#F5F5F7] p-3 text-[#111216] antialiased [font-synthesis:none]"
      style={
        {
          "--surface": "#ffffff",
          "--ink": "#111216",
          "--muted": "#6c7180",
          "--rule": "rgba(14, 16, 21, 0.08)",
          "--rule-strong": "rgba(14, 16, 21, 0.14)",
        } as React.CSSProperties
      }
    >
      <div className="grid min-h-[calc(100vh-1.5rem)] gap-3 lg:grid-cols-[0.94fr_1.06fr]">
        {/* Left Panel: Light-Mode Auth Card */}
        <div className="flex items-center rounded-2xl border border-black/10 bg-white px-6 py-12 sm:px-10 lg:px-14 xl:px-20">
          <div className="mx-auto w-full max-w-[440px]">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 mb-10 text-[#111216] hover:opacity-80 transition-opacity"
            >
              <span
                className="w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0"
                style={{ backgroundColor: "#111216" }}
              >
                <span className="text-[11px] font-semibold tracking-[-0.04em] text-white">
                  BM
                </span>
              </span>
              <span className="text-[13.5px] font-semibold tracking-[-0.02em]">
                BrandMedia
              </span>
            </Link>

            <div>
              <h1
                className="text-3xl font-medium tracking-[-0.04em] sm:text-4xl lg:text-[40px] lg:leading-[1.06]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {mode === "signin" ? "Entrar no painel" : "Criar sua conta"}
              </h1>
              <p className="mt-2.5 text-[15px] leading-snug text-black/55">
                Crie, personalize e compartilhe apresentações de marca.
              </p>
            </div>

            {/* Recessed Segmented Mode Switcher */}
            <div
              role="tablist"
              aria-label="Modo de autenticação"
              className="mt-8 grid grid-cols-2 p-1 rounded-[11px] bg-[#F2F3F6]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signin"}
                onClick={() => switchMode("signin")}
                className={`h-9 rounded-[8px] text-[13.5px] font-medium cursor-pointer transition-colors ${
                  mode === "signin"
                    ? "bg-white text-[#111216] shadow-xs"
                    : "text-black/55 hover:text-[#111216]"
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => switchMode("signup")}
                className={`h-9 rounded-[8px] text-[13.5px] font-medium cursor-pointer transition-colors ${
                  mode === "signup"
                    ? "bg-white text-[#111216] shadow-xs"
                    : "text-black/55 hover:text-[#111216]"
                }`}
              >
                Criar conta
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              {mode === "signup" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldBox
                    label="Nome"
                    value={firstName}
                    onChange={setFirstName}
                    autoComplete="given-name"
                    required
                    placeholder="Seu nome"
                  />
                  <FieldBox
                    label="Sobrenome"
                    value={lastName}
                    onChange={setLastName}
                    autoComplete="family-name"
                    placeholder="Opcional"
                  />
                </div>
              )}

              <FieldBox
                label="E-mail"
                type="email"
                value={email}
                onChange={setEmail}
                autoComplete="email"
                required
                placeholder="voce@empresa.com"
              />

              <FieldBox
                label="Senha"
                type="password"
                value={password}
                onChange={setPassword}
                autoComplete={
                  mode === "signin" ? "current-password" : "new-password"
                }
                required
                minLength={6}
                placeholder={
                  mode === "signup" ? "Mínimo 6 caracteres" : "Sua senha"
                }
              />

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-[10px] border px-4 py-3 text-[13px]"
                  style={{
                    borderColor: "rgba(196, 49, 43, 0.32)",
                    backgroundColor: "rgba(196, 49, 43, 0.06)",
                    color: "#B42722",
                  }}
                >
                  {errorMsg}
                </div>
              )}

              {infoMsg && (
                <div
                  role="status"
                  className="rounded-[10px] border px-4 py-3 text-[13px]"
                  style={{
                    borderColor: "rgba(31, 111, 74, 0.32)",
                    backgroundColor: "rgba(31, 111, 74, 0.06)",
                    color: "#1F6F4A",
                  }}
                >
                  {infoMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex h-12 w-full items-center justify-center rounded-[11px] bg-[#111216] text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-black/85 active:scale-[0.985] cursor-pointer disabled:opacity-60"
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

            {/* Mobile link to showcase */}
            <div className="mt-6 text-center lg:hidden">
              <Link
                href="/p/subba-marketing"
                className="text-[13px] font-medium text-black/55 hover:text-[#111216] underline underline-offset-4 transition-colors"
              >
                Ver vitrine demo ↗
              </Link>
            </div>
          </div>
        </div>

        {/* Right Panel: Instant CSS gradient with deferred GrainGradient */}
        <div
          className="relative hidden lg:flex overflow-hidden rounded-2xl border border-black/10 p-10 xl:p-14 text-[#111216]"
          style={{
            background:
              "radial-gradient(ellipse 68% 58% at 88% 18%, #FC7819 0%, #FDBA74 34%, transparent 72%), radial-gradient(ellipse 65% 65% at 18% 82%, #FC7819 0%, #FDBA74 36%, transparent 72%), #F7F7F9",
          }}
        >
          {showShader && (
            <GrainGradient
              speed={0.5}
              scale={1}
              rotation={0}
              offsetX={0}
              offsetY={0}
              softness={0.55}
              intensity={0.42}
              noise={0.2}
              shape="corners"
              colors={["#FFFFFF", "#FC7819", "#FDBA74", "#FFFFFF"]}
              colorBack="#F7F7F9"
              className="absolute inset-0"
            />
          )}

          <div className="relative z-10 flex h-full w-full flex-col justify-between">
            <h2
              className="max-w-[520px] pt-6 text-5xl font-medium tracking-[-0.045em] text-[#111216] xl:text-[62px] xl:leading-[0.98]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Pense rápido,
              <br />
              Apresente melhor
            </h2>

            <Link
              href="/p/subba-marketing"
              className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-black/15 bg-white/90 px-5 text-[14px] font-medium text-[#111216] transition-colors hover:border-black/30 hover:bg-white"
            >
              <span>Ver vitrine demo</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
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
