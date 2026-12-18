"use client";

import React from "react";
import { SectionShell } from "../SectionShell";

const PHOTO_PAIRS = [
  {
    principle: "Luz natural difusa, linhas verticais alinhadas e superfície limpa.",
    rightUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
    rightAlt: "Fachada arquitetônica minimalista com linhas ortogonais e luz natural",
    rightCaption: "Certo: enquadramento ortogonal, luz natural e contraste equilibrado.",
    wrongUrl:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
    wrongAlt: "Placa eletrônica com iluminação artificial saturada",
    wrongCaption: "Errado: iluminação neon artificial e excesso de ruído visual.",
  },
  {
    principle: "Objetos reais em escala humana, sem filtros pesados ou saturação artificial.",
    rightUrl:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80",
    rightAlt: "Estúdio minimalista iluminado por luz do dia",
    rightCaption: "Certo: ambiente neutro com temperatura de cor fiel.",
    wrongUrl:
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=900&q=80",
    wrongAlt: "Textura abstrata com gradiente saturado",
    wrongCaption: "Errado: texturas abstratas com filtros cromáticos intensos.",
  },
];

export function ImagerySection() {
  return (
    <SectionShell
      id="imagem"
      number="11"
      title="Imagem"
      description="A fotografia da Kanto documenta arquitetura, materiais e uso real com luz do dia e fidelidade cromática."
      band="paper"
    >
      <div className="space-y-10">
        {PHOTO_PAIRS.map((pair, idx) => (
          <div key={idx} className="space-y-4">
            <p className="text-base font-medium" style={{ color: "var(--color-ink)" }}>
              {pair.principle}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <figure
                className="border overflow-hidden crop-frame"
                style={{
                  borderColor: "var(--color-rule)",
                  borderRadius: "var(--radius-card)",
                  backgroundColor: "var(--color-paper-hi)",
                }}
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={pair.rightUrl}
                    alt={pair.rightAlt}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <figcaption className="p-4 flex items-center justify-between gap-3 text-xs">
                  <span style={{ color: "var(--color-ink-2)" }}>{pair.rightCaption}</span>
                  <span
                    className="px-2 py-0.5 border shrink-0 font-medium"
                    style={{
                      borderColor: "var(--color-success)",
                      color: "var(--color-success)",
                      borderRadius: "var(--radius-pill)",
                    }}
                  >
                    Certo
                  </span>
                </figcaption>
              </figure>

              <figure
                className="border overflow-hidden"
                style={{
                  borderColor: "var(--color-rule)",
                  borderRadius: "var(--radius-card)",
                  backgroundColor: "var(--color-paper-hi)",
                }}
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={pair.wrongUrl}
                    alt={pair.wrongAlt}
                    className="w-full h-full object-cover saturate-150 contrast-125"
                    loading="lazy"
                  />
                </div>
                <figcaption className="p-4 flex items-center justify-between gap-3 text-xs">
                  <span style={{ color: "var(--color-ink-2)" }}>{pair.wrongCaption}</span>
                  <span
                    className="px-2 py-0.5 border shrink-0 font-medium"
                    style={{
                      borderColor: "var(--color-danger)",
                      color: "var(--color-danger)",
                      borderRadius: "var(--radius-pill)",
                    }}
                  >
                    Errado
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
