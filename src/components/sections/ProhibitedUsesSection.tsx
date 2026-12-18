"use client";

import React from "react";
import { SectionShell } from "../SectionShell";
import { KantoLogo } from "../KantoLogo";

export function ProhibitedUsesSection() {
  const cases = [
    {
      title: "Não esticar ou achatar",
      render: (
        <div style={{ transform: "scaleX(1.48) scaleY(0.68)" }}>
          <KantoLogo variant="primary" size={34} />
        </div>
      ),
    },
    {
      title: "Não rotacionar o conjunto",
      render: (
        <div style={{ transform: "rotate(-16deg)" }}>
          <KantoLogo variant="primary" size={34} />
        </div>
      ),
    },
    {
      title: "Não aplicar apenas contorno",
      render: (
        <svg width="110" height="36" viewBox="0 0 202 64" fill="none" aria-hidden="true">
          <path d="M8 8H42L56 22V56H8V8Z" stroke="#0F1722" strokeWidth="1.2" />
          <circle cx="32" cy="32" r="13" stroke="#0F1722" strokeWidth="1.2" />
          <line x1="20" y1="44" x2="44" y2="20" stroke="#0F1722" strokeWidth="1.2" />
          <text
            x="74"
            y="44"
            fill="none"
            stroke="#0F1722"
            strokeWidth="1"
            fontFamily="'Hedvig Letters Serif', Georgia, serif"
            fontSize="36"
          >
            kanto.
          </text>
        </svg>
      ),
    },
    {
      title: "Não recolorir fora dos tokens",
      render: <KantoLogo variant="primary" size={34} customColor="#7E22CE" />,
    },
    {
      title: "Não adicionar sombra projetada",
      render: (
        <div style={{ filter: "drop-shadow(4px 6px 6px rgba(0, 0, 0, 0.45))" }}>
          <KantoLogo variant="primary" size={34} />
        </div>
      ),
    },
    {
      title: "Não aplicar gradiente arbitrário",
      render: (
        <div
          className="px-4 py-2"
          style={{
            background: "linear-gradient(90deg, #4F46E5, #EC4899)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          <KantoLogo variant="light" size={30} />
        </div>
      ),
    },
    {
      title: "Não aplicar sobre foto poluída",
      render: (
        <div
          className="w-full h-full flex items-center justify-center p-3"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, #0F1722 0 6px, #FF6B2B 6px 12px, #F4F7F9 12px 18px)",
          }}
        >
          <KantoLogo variant="primary" size={32} />
        </div>
      ),
    },
  ];

  return (
    <SectionShell
      id="proibidos"
      number="08"
      title="Usos proibidos"
      description="Qualquer distorção geométrica, efeito de profundidade ou alteração cromática compromete a leitura da marca."
      band="paper-2"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cases.map((item) => (
          <div
            key={item.title}
            className="border flex flex-col justify-between"
            style={{
              borderColor: "var(--color-rule)",
              borderRadius: "var(--radius-card)",
              backgroundColor: "var(--color-paper-hi)",
            }}
          >
            <div className="h-32 flex items-center justify-center p-4 overflow-hidden border-b" style={{ borderColor: "var(--color-rule)" }}>
              {item.render}
            </div>
            <div className="px-4 py-3 flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="w-5 h-5 shrink-0 flex items-center justify-center text-xs font-semibold border"
                style={{
                  borderColor: "var(--color-danger)",
                  color: "var(--color-danger)",
                  borderRadius: "var(--radius-sm)",
                }}
              >
                ×
              </span>
              <span className="text-xs font-medium" style={{ color: "var(--color-ink-2)" }}>
                {item.title}
              </span>
            </div>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
