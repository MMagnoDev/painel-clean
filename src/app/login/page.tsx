"use client";

import React, { Suspense, useId, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GrainGradient } from "@paper-design/shaders-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { mapAuthErrorMessage, sanitizeRedirectPath } from "@/lib/security";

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

function ArrowUpRightIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4.75 11.25L11.25 4.75M11.25 4.75H6M11.25 4.75V10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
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
        className="block text-[12.5px] font-medium tracking-[-0.005em] text-[#373B47] select-none"
      >
        {label}
      </label>
      <div className="relative flex h-[46px] items-center overflow-hidden rounded-[11px] border border-black/[0.13] bg-white transition-[border-color,box-shadow] duration-180 ease-[var(--ease-out)] hover:border-black/[0.24] focus-within:border-[#101217] focus-within:ring-[3px] focus-within:ring-black/[0.06]">
        <input
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          value={value}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`h-full min-w-0 flex-1 rounded-[10px] bg-transparent px-3.5 text-[14.5px] text-[#101217] outline-none placeholder:text-[#767B88] ${
            isPassword ? "pr-11" : ""
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            title={showPassword ? "Ocultar senha" : "Mostrar senha"}
            className="absolute right-2 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-[#5E6370] transition-[color,background-color,transform] duration-150 hover:bg-black/[0.045] hover:text-[#101217] active:scale-[0.94] cursor-pointer"
          >
            {showPassword ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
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
                strokeWidth="1.7"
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
  const [errorMsg, setErrorMsg] = useState<string | null>(
    callbackError === "auth_callback"
      ? "Não foi possível confirmar o link de acesso. Tente novamente ou faça login."
      : null
  );
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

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
      className="min-h-screen bg-[#F2F3F6] p-3 text-[#101217] antialiased [font-synthesis:none]"
      style={
        {
          "--surface": "#ffffff",
          "--ink": "#101217",
          "--muted": "#686d7b",
          "--rule": "rgba(14, 16, 21, 0.085)",
          "--rule-strong": "rgba(14, 16, 21, 0.15)",
        } as React.CSSProperties
      }
    >
      <div className="grid min-h-[calc(100vh-1.5rem)] gap-3 lg:grid-cols-[0.94fr_1.06fr]">
        {/* Left Panel: Architectural Auth Card */}
        <div
          className="flex items-center rounded-[20px] border border-black/[0.08] bg-white px-6 py-12 sm:px-10 lg:px-14 xl:px-20"
          style={{
            boxShadow:
              "0 1px 2px rgba(14, 16, 21, 0.04), 0 12px 32px -18px rgba(14, 16, 21, 0.08)",
          }}
        >
          <div className="mx-auto w-full max-w-[436px]">
            {/* Brand Mark */}
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 mb-10 text-[#101217] hover:opacity-80 transition-opacity"
            >
              <span
                className="w-7.5 h-7.5 rounded-[8px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "#101217",
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 6px rgba(16,18,23,0.18)",
                }}
              >
                <span className="text-[11px] font-semibold tracking-[-0.04em] text-white">
                  BM
                </span>
              </span>
              <span className="text-[14px] font-semibold tracking-[-0.02em]">
                BrandMedia
              </span>
            </Link>

            {/* Heading */}
            <div>
              <h1
                className="text-3xl font-medium tracking-[-0.04em] sm:text-4xl lg:text-[40px] lg:leading-[1.04] text-[#101217]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {mode === "signin" ? "Entrar no painel" : "Criar sua conta"}
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.5] text-[#585D6B]">
                Crie, personalize e compartilhe apresentações de marca.
              </p>
            </div>

            {/* Recessed Segmented Mode Switcher (yields focal priority to primary submit CTA) */}
            <div
              role="tablist"
              aria-label="Modo de autenticação"
              className="mt-8 grid grid-cols-2 p-1 rounded-[12px] bg-[#F2F3F6] ring-1 ring-inset ring-black/[0.05]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signin"}
                onClick={() => switchMode("signin")}
                className={`h-9 rounded-[9px] text-[13.5px] font-medium cursor-pointer transition-[background-color,color,box-shadow,transform] duration-180 ease-[var(--ease-out)] active:scale-[0.985] ${
                  mode === "signin"
                    ? "bg-white text-[#101217] shadow-[0_1px_2px_rgba(14,16,21,0.06),0_2px_6px_-2px_rgba(14,16,21,0.08)]"
                    : "text-[#585D6B] hover:text-[#101217]"
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => switchMode("signup")}
                className={`h-9 rounded-[9px] text-[13.5px] font-medium cursor-pointer transition-[background-color,color,box-shadow,transform] duration-180 ease-[var(--ease-out)] active:scale-[0.985] ${
                  mode === "signup"
                    ? "bg-white text-[#101217] shadow-[0_1px_2px_rgba(14,16,21,0.06),0_2px_6px_-2px_rgba(14,16,21,0.08)]"
                    : "text-[#585D6B] hover:text-[#101217]"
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
                  className="rounded-[11px] border px-4 py-3 text-[13px] leading-[1.45]"
                  style={{
                    borderColor: "rgba(196, 49, 43, 0.28)",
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
                  className="rounded-[11px] border px-4 py-3 text-[13px] leading-[1.45]"
                  style={{
                    borderColor: "rgba(27, 110, 71, 0.28)",
                    backgroundColor: "rgba(27, 110, 71, 0.06)",
                    color: "#1B6E47",
                  }}
                >
                  {infoMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-[11px] bg-[#101217] text-[14.5px] font-medium text-white transition-[background-color,transform,box-shadow,opacity] duration-180 ease-[var(--ease-out)] hover:bg-[#1D2029] active:scale-[0.985] cursor-pointer disabled:opacity-60"
                style={{
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 20px -10px rgba(16,18,23,0.45)",
                }}
              >
                {submitting && (
                  <svg
                    className="animate-spin"
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="8"
                      cy="8"
                      r="6"
                      stroke="currentColor"
                      strokeOpacity="0.25"
                      strokeWidth="1.75"
                    />
                    <path
                      d="M14 8a6 6 0 0 0-6-6"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                <span>
                  {submitting
                    ? mode === "signin"
                      ? "Entrando..."
                      : "Criando conta..."
                    : mode === "signin"
                      ? "Entrar no painel"
                      : "Criar conta"}
                </span>
              </button>
            </form>

            {/* Mobile link to showcase */}
            <div className="mt-7 flex justify-center lg:hidden">
              <Link
                href="/p/subba-marketing"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#585D6B] hover:text-[#101217] transition-colors"
              >
                <span>Ver vitrine demo</span>
                <ArrowUpRightIcon size={13} />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Panel: Curated GrainGradient Showcase */}
        <div
          className="relative hidden lg:flex overflow-hidden rounded-[20px] border border-black/[0.08] bg-[#F7F7F9] p-11 xl:p-14 text-[#101217]"
          style={{
            boxShadow:
              "0 1px 2px rgba(14, 16, 21, 0.04), 0 12px 32px -18px rgba(14, 16, 21, 0.08)",
          }}
        >
          <GrainGradient
            speed={0.75}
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

          {/* Subtle inner architectural hairline ring */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[20px] pointer-events-none z-20"
            style={{
              boxShadow: "inset 0 0 0 1px rgba(16, 18, 23, 0.06)",
            }}
          />

          <div className="relative z-10 flex h-full w-full flex-col justify-between">
            <h2
              className="max-w-[520px] pt-4 text-5xl font-medium tracking-[-0.045em] text-[#101217] xl:text-[62px] xl:leading-[0.96]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Pense rápido,
              <br />
              Apresente melhor
            </h2>

            <div className="flex items-end justify-between gap-6">
              <Link
                href="/p/subba-marketing"
                className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-black/[0.12] bg-white/82 px-5 text-[13.5px] font-medium text-[#101217] backdrop-blur-md transition-[background-color,border-color,transform,box-shadow] duration-180 ease-[var(--ease-out)] hover:border-black/25 hover:bg-white active:scale-[0.975]"
                style={{
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.75), 0 6px 20px -8px rgba(16,18,23,0.16)",
                }}
              >
                <span>Ver vitrine demo</span>
                <ArrowUpRightIcon size={14} />
              </Link>

              <div className="hidden xl:flex items-center gap-2.5 text-[12px] font-medium tracking-[-0.005em] text-[#101217]/68">
                <span>Identidade</span>
                <span aria-hidden="true" className="opacity-45">·</span>
                <span>Motion</span>
                <span aria-hidden="true" className="opacity-45">·</span>
                <span>Diretrizes</span>
              </div>
            </div>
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
