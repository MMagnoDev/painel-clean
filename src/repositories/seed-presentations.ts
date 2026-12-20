import { BrandIdentity } from "@/domain/brand";
import { CommercialProposal } from "@/domain/commercial";
import { DEFAULT_SECTION_VISIBILITY, Presentation } from "@/domain/presentation";
import { NICHES } from "@/lib/brandmedia-data";

export function createDefaultCommercialProposal(brand: BrandIdentity): CommercialProposal {
  return {
    diagnosis: {
      headline: `Clareza e posicionamento para ${brand.name} liderar em ${brand.sector}.`,
      summary: `Estruturamos uma identidade visual autoral alinhada à proposta de valor da ${brand.name}, eliminando ruído comunicacional e elevando a percepção de autoridade em todos os pontos de contato.`,
      archetype: "O Arquiteto",
      positioningStatement: `Para empresas que buscam excelência em ${brand.sector.toLowerCase()}, ${brand.name} entrega rigor técnico, experiência fluida e presença de marca memorável.`,
      pillars: [
        {
          label: "Território",
          value: brand.sector,
          detail: "Foco claro na categoria com diferenciação visual imediata frente aos concorrentes.",
        },
        {
          label: "Promessa",
          value: "Precisão & Clareza",
          detail: "Comunicação direta, estética atemporal e consistência entre digital e físico.",
        },
        {
          label: "Personalidade",
          value: "Segura · Contemporânea",
          detail: "Autoridade acessível, ritmo editorial limpo e atenção obsessiva ao detalhe.",
        },
      ],
    },
    mentorshipTitle: "Jornada de mentoria",
    mentorshipSubtitle:
      "Um processo estruturado em 4 fases para transformar diagnóstico estratégico em uma marca viva, aplicada e pronta para escalar comercialmente.",
    mentorshipPhases: [
      {
        id: "fase-1",
        step: "01",
        title: "Imersão & Diagnóstico",
        duration: "Semanas 1–2",
        objective: "Alinhar negócio, público-alvo, concorrência e percepção desejada junto à liderança.",
        deliverables: [
          "Entrevista de imersão com sócios",
          "Auditoria visual e de comunicação",
          "Mapa de território e posicionamento",
        ],
      },
      {
        id: "fase-2",
        step: "02",
        title: "Direção Estratégica & Identidade",
        duration: "Semanas 3–5",
        objective: "Construir o sistema visual completo: símbolo, tipografia, paleta, degradês e linguagem gráfica.",
        deliverables: [
          "Sistema de marca e variações em SVG",
          "Paleta institucional + acessibilidade",
          "Direção tipográfica e tom de voz",
        ],
      },
      {
        id: "fase-3",
        step: "03",
        title: "Aplicações & Produto",
        duration: "Semanas 6–7",
        objective: "Desdobrar a identidade nos ativos reais de venda: site, apresentações, redes e papelaria.",
        deliverables: [
          "Key visuals e templates comerciais",
          "Diretrizes de site / plataforma",
          "Portal interativo de Brand Guidelines",
        ],
      },
      {
        id: "fase-4",
        step: "04",
        title: "Implementação & Acompanhamento",
        duration: "Semana 8+",
        objective: "Garantir adoção consistente pelo time interno com sessões práticas de mentoria e revisão.",
        deliverables: [
          "Workshop de handoff para a equipe",
          "Revisão de peças piloto",
          "Suporte estratégico pós-lançamento",
        ],
      },
    ],
    plansTitle: "Plano de marca & investimento",
    plansSubtitle:
      "Escolha o escopo ideal para o momento atual da empresa. Todos os planos incluem o portal interativo de apresentação e arquivos vetoriais completos.",
    plans: [
      {
        id: "essencial",
        name: "Essencial",
        priceLabel: "R$ 8.500",
        cadence: "projeto único",
        timeline: "3 semanas",
        summary: "Base visual sólida para empresas que precisam profissionalizar a marca rapidamente.",
        features: [
          "Logo principal, símbolo e wordmark",
          "Paleta de cores e tipografia oficial",
          "Área de respiro, usos corretos e proibidos",
          "Brand kit (.zip) em SVG e PNG",
          "Portal interativo de diretrizes",
        ],
        ctaLabel: "Selecionar Essencial",
      },
      {
        id: "crescimento",
        name: "Crescimento",
        badge: "Recomendado",
        highlighted: true,
        priceLabel: "R$ 16.900",
        cadence: "projeto único",
        timeline: "6 semanas",
        summary: "Identidade completa com posicionamento, voz e mentoria estratégica para escalar vendas.",
        features: [
          "Tudo do plano Essencial",
          "Diagnóstico e posicionamento de marca",
          "Tom de voz e guia de narrativa",
          "3 encontros de mentoria executiva",
          "Templates de apresentação e social",
          "Prévia aplicada de site / landing page",
        ],
        ctaLabel: "Aprovar Crescimento",
      },
      {
        id: "completo",
        name: "Completo",
        priceLabel: "R$ 29.000",
        cadence: "projeto + 90 dias",
        timeline: "8 semanas + acompanhamento",
        summary: "Transformação de ponta a ponta com implementação guiada e consultoria contínua.",
        features: [
          "Tudo do plano Crescimento",
          "Sistema de motion e microinterações",
          "Design system inicial para produto",
          "Workshop presencial ou remoto de handoff",
          "Mentoria quinzenal por 90 dias",
          "Revisão ilimitada de peças piloto",
        ],
        ctaLabel: "Falar sobre Completo",
      },
    ],
    contactCtaLabel: "Agendar reunião de alinhamento",
    contactCtaUrl: "#",
  };
}

const NOW_ISO = new Date("2026-12-19T12:00:00.000Z").toISOString();

export const SEED_PRESENTATIONS: Presentation[] = NICHES.flatMap((niche) =>
  niche.brands.map((brand) => ({
    id: `seed-${brand.id}`,
    slug: brand.id,
    nicheId: niche.id,
    nicheLabel: niche.label,
    status: "ready" as const,
    client: {
      companyName: brand.name,
      contactName: "Diretoria",
      presenterName: "Equipe Comercial",
      presenterRole: "Estratégia & Identidade Visual",
      dateLabel: "Dezembro 2026",
    },
    brand,
    commercial: createDefaultCommercialProposal(brand),
    visibility: { ...DEFAULT_SECTION_VISIBILITY },
    createdAt: NOW_ISO,
    updatedAt: NOW_ISO,
  }))
);
