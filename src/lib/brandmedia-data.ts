import type { BrandIdentity, NicheGroup } from "@/domain/brand";
import type { ChapterItem, PresentationSectionVisibility } from "@/domain/presentation";

export type {
  MotionStyle,
  SymbolKey,
  BrandColorItem,
  CustomLogoAsset,
  BrandIdentity,
  NicheGroup,
} from "@/domain/brand";
export type { ChapterSubItem, ChapterItem } from "@/domain/presentation";

export const NICHES: NicheGroup[] = [
  {
    id: "tecnologia",
    label: "Tecnologia & Produto",
    brands: [
      {
        id: "kanto",
        code: "01",
        name: "Kanto",
        motion: "draw",
        symbolKey: "kanto",
        sector: "Sistemas espaciais",
        tagline: "Objetos digitais e sistemas espaciais desenhados com precisão.",
        concept:
          "O símbolo combina uma moldura chanfrada a 45° com um círculo inscrito e eixo diagonal. Cada traço nasce de uma grade fixa para manter leitura idêntica de 16px ao outdoor.",
        colors: [
          {
            name: "Azul Cobalto",
            hex: "#1D4ED8",
            rgb: "29, 78, 216",
            cmyk: "87, 64, 0, 15",
            ratio: 35,
            role: "Cor principal, botões e atmosfera da marca",
            onDarkText: true,
          },
          {
            name: "Âmbar Sinal",
            hex: "#F59E0B",
            rgb: "245, 158, 11",
            cmyk: "0, 36, 96, 4",
            ratio: 10,
            role: "Destaque de direção e ponto focal do degradê",
            onDarkText: false,
          },
          {
            name: "Tinta Carvão",
            hex: "#0A0B0F",
            rgb: "10, 11, 15",
            cmyk: "33, 27, 0, 94",
            ratio: 25,
            role: "Tipografia de títulos e filetes estruturais",
            onDarkText: true,
          },
          {
            name: "Papel Branco",
            hex: "#FFFFFF",
            rgb: "255, 255, 255",
            cmyk: "0, 0, 0, 0",
            ratio: 30,
            role: "Fundo principal e respiro das páginas",
            onDarkText: false,
          },
        ],
        soft: "#E8EFFC",
        ink: "#FFFFFF",
        site: true,
        url: "https://kanto.exemplo.br",
        isExample: true,
        siteHeadline: "Plataforma de documentação técnica para times de produto.",
        siteSummary: "Estrutura modular com navegação lateral, busca instantânea e entrega contínua.",
      },
      {
        id: "norte",
        code: "02",
        name: "Norte",
        motion: "orbit",
        symbolKey: "norte",
        sector: "Infraestrutura de dados",
        tagline: "Telemetria e painéis operacionais sem ruído visual.",
        concept:
          "Dois anéis concêntricos se alinham a um ponto cardeal superior. A rotação de abertura representa sincronização contínua entre operação e leitura.",
        colors: [
          {
            name: "Esmeralda Profundo",
            hex: "#0F766E",
            rgb: "15, 118, 110",
            cmyk: "87, 0, 7, 54",
            ratio: 38,
            role: "Cor principal e estados ativos",
            onDarkText: true,
          },
          {
            name: "Lima Técnico",
            hex: "#84CC16",
            rgb: "132, 204, 22",
            cmyk: "35, 0, 89, 20",
            ratio: 8,
            role: "Sinal de status e composição do degradê",
            onDarkText: false,
          },
          {
            name: "Grafite Noite",
            hex: "#0A0B0F",
            rgb: "10, 11, 15",
            cmyk: "33, 27, 0, 94",
            ratio: 24,
            role: "Textos e contrastes escuros",
            onDarkText: true,
          },
          {
            name: "Branco Puro",
            hex: "#FFFFFF",
            rgb: "255, 255, 255",
            cmyk: "0, 0, 0, 0",
            ratio: 30,
            role: "Superfície de leitura",
            onDarkText: false,
          },
        ],
        soft: "#E6F4F2",
        ink: "#FFFFFF",
        site: true,
        url: "https://norte.exemplo.br",
        isExample: true,
        siteHeadline: "Monitoramento operacional em tempo real para empresas.",
        siteSummary: "Painel unificado com alertas objetivos e relatórios exportáveis.",
      },
    ],
  },
  {
    id: "clinicas",
    label: "Clínicas & Saúde",
    brands: [
      {
        id: "verve",
        code: "01",
        name: "Verve",
        motion: "reveal",
        symbolKey: "verve",
        sector: "Odontologia estética",
        tagline: "Cuidado clínico com clareza, calma e precisão diagnóstica.",
        concept:
          "Dois arcos suaves formam uma abertura simétrica em torno de um núcleo central. A entrada sem giro transmite serenidade e confiança ao paciente.",
        colors: [
          {
            name: "Verde Sálvia",
            hex: "#2F5E55",
            rgb: "47, 94, 85",
            cmyk: "50, 0, 10, 63",
            ratio: 36,
            role: "Cor principal e sinalização da clínica",
            onDarkText: true,
          },
          {
            name: "Areia Dourada",
            hex: "#D6A86E",
            rgb: "214, 168, 110",
            cmyk: "0, 21, 49, 16",
            ratio: 12,
            role: "Acento acolhedor e degradê institucional",
            onDarkText: false,
          },
          {
            name: "Preto Mineral",
            hex: "#0A0B0F",
            rgb: "10, 11, 15",
            cmyk: "33, 27, 0, 94",
            ratio: 22,
            role: "Tipografia e leitura",
            onDarkText: true,
          },
          {
            name: "Branco Clínico",
            hex: "#FFFFFF",
            rgb: "255, 255, 255",
            cmyk: "0, 0, 0, 0",
            ratio: 30,
            role: "Fundo principal",
            onDarkText: false,
          },
        ],
        soft: "#EAF1EF",
        ink: "#FFFFFF",
        site: true,
        url: "https://verve.exemplo.br",
        isExample: true,
        siteHeadline: "Agendamento direto e apresentação clara de procedimentos.",
        siteSummary: "Site focado em conversão para primeira avaliação clínica pelo celular.",
      },
      {
        id: "lumen",
        code: "02",
        name: "Lumen",
        motion: "orbit",
        symbolKey: "lumen",
        sector: "Oftalmologia",
        tagline: "Diagnóstico ocular de alta definição com atendimento humano.",
        concept:
          "Uma elipse externa envolve uma pupila geométrica deslocada para o centro óptico, evocando foco e nitidez imediata.",
        colors: [
          {
            name: "Azul Marinho",
            hex: "#1E3A5F",
            rgb: "30, 58, 95",
            cmyk: "68, 39, 0, 63",
            ratio: 40,
            role: "Cor principal e confiança médica",
            onDarkText: true,
          },
          {
            name: "Ciano Claro",
            hex: "#38BDF8",
            rgb: "56, 189, 248",
            cmyk: "77, 24, 0, 3",
            ratio: 10,
            role: "Ponto luminoso do degradê",
            onDarkText: false,
          },
          {
            name: "Obsidiana",
            hex: "#0A0B0F",
            rgb: "10, 11, 15",
            cmyk: "33, 27, 0, 94",
            ratio: 20,
            role: "Tipografia",
            onDarkText: true,
          },
          {
            name: "Branco Puro",
            hex: "#FFFFFF",
            rgb: "255, 255, 255",
            cmyk: "0, 0, 0, 0",
            ratio: 30,
            role: "Fundo principal",
            onDarkText: false,
          },
        ],
        soft: "#EBF3F9",
        ink: "#FFFFFF",
        site: false,
        url: "",
        isExample: true,
        siteHeadline: "",
        siteSummary: "",
      },
    ],
  },
  {
    id: "gastronomia",
    label: "Gastronomia & Varejo",
    brands: [
      {
        id: "brasa",
        code: "01",
        name: "Brasa",
        motion: "type",
        symbolKey: "brasa",
        sector: "Padaria artesanal",
        tagline: "Fermentação natural, forno de pedra e rotina de bairro.",
        concept:
          "Um selo dividido por duas linhas de corte que remetem à pestana do pão artesanal. O nome entra letra a letra com ritmo editorial.",
        colors: [
          {
            name: "Terracota Forno",
            hex: "#B45309",
            rgb: "180, 83, 9",
            cmyk: "0, 54, 95, 29",
            ratio: 35,
            role: "Cor principal e embalagens",
            onDarkText: true,
          },
          {
            name: "Mel Tostado",
            hex: "#FBBF24",
            rgb: "251, 191, 36",
            cmyk: "0, 24, 86, 2",
            ratio: 10,
            role: "Luminosidade do degradê",
            onDarkText: false,
          },
          {
            name: "Carvão",
            hex: "#0A0B0F",
            rgb: "10, 11, 15",
            cmyk: "33, 27, 0, 94",
            ratio: 25,
            role: "Tipografia e rótulos",
            onDarkText: true,
          },
          {
            name: "Papel Branco",
            hex: "#FFFFFF",
            rgb: "255, 255, 255",
            cmyk: "0, 0, 0, 0",
            ratio: 30,
            role: "Respiro e cardápio",
            onDarkText: false,
          },
        ],
        soft: "#FDF3E7",
        ink: "#FFFFFF",
        site: true,
        url: "https://brasa.exemplo.br",
        isExample: true,
        siteHeadline: "Cardápio do dia e encomendas diretas sem taxa de aplicativo.",
        siteSummary: "Página rápida para celular com horários de fornada e retirada.",
      },
      {
        id: "silo",
        code: "02",
        name: "Silo",
        motion: "draw",
        symbolKey: "silo",
        sector: "Torrefação de café",
        tagline: "Grãos rastreados da fazenda à xícara com torra precisa.",
        concept:
          "Retângulo vertical com topo semicircular inspirado na arquitetura dos silos de grãos, cortado por um eixo central.",
        colors: [
          {
            name: "Borgonha Café",
            hex: "#7F1D1D",
            rgb: "127, 29, 29",
            cmyk: "0, 77, 77, 50",
            ratio: 38,
            role: "Cor principal e sacarias",
            onDarkText: true,
          },
          {
            name: "Cobre Quente",
            hex: "#EA580C",
            rgb: "234, 88, 12",
            cmyk: "0, 62, 95, 8",
            ratio: 10,
            role: "Destaque e degradê",
            onDarkText: true,
          },
          {
            name: "Preto Absoluto",
            hex: "#0A0B0F",
            rgb: "10, 11, 15",
            cmyk: "33, 27, 0, 94",
            ratio: 22,
            role: "Tipografia",
            onDarkText: true,
          },
          {
            name: "Branco Puro",
            hex: "#FFFFFF",
            rgb: "255, 255, 255",
            cmyk: "0, 0, 0, 0",
            ratio: 30,
            role: "Fundo principal",
            onDarkText: false,
          },
        ],
        soft: "#F9ECEC",
        ink: "#FFFFFF",
        site: false,
        url: "",
        isExample: true,
        siteHeadline: "",
        siteSummary: "",
      },
    ],
  },
];

export function getPortalChapters(
  brand: BrandIdentity,
  visibility?: Partial<PresentationSectionVisibility>
): ChapterItem[] {
  const main = brand.colors[0]?.hex ?? "#2B7DE9";
  const accent = brand.colors[1]?.hex ?? "#E5B869";
  const show = (key: keyof PresentationSectionVisibility) => visibility?.[key] !== false;
  const mockups = brand.mockups ?? [];
  const pickThumb = (idx: number) =>
    mockups.length > 0 ? mockups[idx % mockups.length]?.imageUrl : undefined;

  const chapters: ChapterItem[] = [
    {
      id: "introducao",
      title: "Introdução",
      count: 1,
      thumbGrad: `linear-gradient(135deg, ${main}, ${accent})`,
      thumbImage: pickThumb(0),
      subItems: [{ id: "capa", label: "Visão geral" }],
    },
  ];

  const logoSubItems = [
    show("construction") ? { id: "construcao", label: "Construção" } : null,
    show("motion") ? { id: "motion", label: "Motion" } : null,
    show("versions") ? { id: "versoes", label: "Logos" } : null,
    show("playground") ? { id: "playground", label: "Playground" } : null,
    show("clearspace") ? { id: "respiro", label: "Área de respiro" } : null,
    show("clearspace") ? { id: "minimo", label: "Tamanho mínimo" } : null,
  ].filter((item): item is { id: string; label: string } => item !== null);

  if (logoSubItems.length > 0) {
    chapters.push({
      id: "logo",
      title: "Logo",
      count: logoSubItems.length,
      thumbGrad: `linear-gradient(135deg, #0E1015, ${main})`,
      thumbImage: pickThumb(1),
      subItems: logoSubItems,
    });
  }

  if (show("colors")) {
    chapters.push({
      id: "cores-cap",
      title: "Cores",
      count: brand.colors.length,
      thumbGrad: `linear-gradient(135deg, ${accent}, ${main})`,
      thumbImage: pickThumb(2),
      subItems: [{ id: "cores", label: "Cores & degradê" }],
    });
  }

  if (show("typography")) {
    chapters.push({
      id: "tipografia-cap",
      title: "Tipografia",
      count: 1,
      thumbGrad: `linear-gradient(135deg, #1E293B, #475569)`,
      thumbImage: pickThumb(3),
      subItems: [{ id: "tipografia", label: "Família e escala" }],
    });
  }

  if (brand.site && show("sitePreview")) {
    chapters.push({
      id: "produto-cap",
      title: "Produto",
      count: 1,
      thumbGrad: `linear-gradient(135deg, #0F172A, ${accent})`,
      thumbImage: pickThumb(5),
      subItems: [{ id: "site", label: "Site & Plataforma" }],
    });
  }

  if (show("voice")) {
    chapters.push({
      id: "voz-cap",
      title: "Voz",
      count: 1,
      thumbGrad: `linear-gradient(135deg, ${main}, #1E3A8A)`,
      thumbImage: pickThumb(6),
      subItems: [{ id: "voz", label: "Tom e princípios" }],
    });
  }

  const appSubItems = [
    show("inUse") ? { id: "aplicacoes", label: "Em uso" } : null,
    show("inUse") && brand.mockups && brand.mockups.length > 0
      ? { id: "mockups", label: "Mockups & peças" }
      : null,
    show("misuse") ? { id: "proibidos", label: "Uso incorreto" } : null,
  ].filter((item): item is { id: string; label: string } => item !== null);

  if (appSubItems.length > 0) {
    chapters.push({
      id: "aplicacoes-cap",
      title: "Aplicações",
      count: appSubItems.length,
      thumbGrad: `linear-gradient(135deg, #334155, ${accent})`,
      thumbImage: pickThumb(7),
      subItems: appSubItems,
    });
  }

  const commercialSubItems = [
    show("diagnosis") ? { id: "diagnostico", label: "Diagnóstico" } : null,
    show("mentorship") ? { id: "mentoria", label: "Mentoria" } : null,
    show("plans") ? { id: "planos", label: "Plano de marca" } : null,
  ].filter((item): item is { id: string; label: string } => item !== null);

  if (commercialSubItems.length > 0) {
    chapters.push({
      id: "comercial-cap",
      title: "Proposta & Mentoria",
      count: commercialSubItems.length,
      thumbGrad: `linear-gradient(135deg, ${main}, #0F172A)`,
      thumbImage: pickThumb(8),
      subItems: commercialSubItems,
    });
  }

  if (show("brandKit")) {
    chapters.push({
      id: "downloads-cap",
      title: "Downloads",
      count: 1,
      thumbGrad: `linear-gradient(135deg, ${main}, #0E1015)`,
      thumbImage: pickThumb(9),
      subItems: [{ id: "brand-kit", label: "Brand kit (.zip)" }],
    });
  }

  return chapters;
}
