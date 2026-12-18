export interface BrandSectionItem {
  id: string;
  number: string;
  label: string;
}

export const BRAND_SECTIONS: BrandSectionItem[] = [
  { id: "capa", number: "01", label: "Capa" },
  { id: "construcao", number: "02", label: "Construção do logo" },
  { id: "motion", number: "03", label: "Motion" },
  { id: "versoes", number: "04", label: "Versões do logo" },
  { id: "playground", number: "05", label: "Playground" },
  { id: "respiro", number: "06", label: "Respiro e mínimo" },
  { id: "cores-logo", number: "07", label: "Cores do logo" },
  { id: "proibidos", number: "08", label: "Usos proibidos" },
  { id: "paleta", number: "09", label: "Paleta" },
  { id: "tipografia", number: "10", label: "Tipografia" },
  { id: "imagem", number: "11", label: "Imagem" },
  { id: "componentes", number: "12", label: "Componentes" },
  { id: "voz", number: "13", label: "Voz" },
  { id: "aplicacoes", number: "14", label: "Aplicações" },
  { id: "brand-kit", number: "15", label: "Brand kit" },
];

export const BRAND_INFO = {
  name: "Kanto",
  tagline: "Objetos digitais e sistemas espaciais desenhados com precisão geométrica.",
  voiceWords: ["Preciso", "Contido", "Claro"],
  audience: "Designers, engenheiros de produto e parceiros gráficos.",
  phrases: [
    "Menos superfície, mais estrutura.",
    "Cada milímetro tem função ou não entra na grade.",
    "Sistemas visuais feitos para permanecer legíveis em qualquer escala.",
    "Clareza técnica é a forma mais respeitosa de design.",
  ],
};

export interface BrandColor {
  id: string;
  name: string;
  token: string;
  hex: string;
  rgb: string;
  cmyk: string;
  ratio: number;
  role: string;
  onDarkText: boolean;
}

export const BRAND_COLORS: BrandColor[] = [
  {
    id: "paper",
    name: "Papel Técnico",
    token: "--color-paper",
    hex: "#F4F7F9",
    rgb: "244, 247, 249",
    cmyk: "2, 1, 0, 2",
    ratio: 52,
    role: "Fundo principal e respiro editorial",
    onDarkText: false,
  },
  {
    id: "paper-2",
    name: "Papel Mineral",
    token: "--color-paper-2",
    hex: "#E9EFF3",
    rgb: "233, 239, 243",
    cmyk: "4, 2, 0, 5",
    ratio: 18,
    role: "Superfícies secundárias e faixas de contraste",
    onDarkText: false,
  },
  {
    id: "ink",
    name: "Tinta Azul-Preta",
    token: "--color-ink",
    hex: "#0F1722",
    rgb: "15, 23, 34",
    cmyk: "56, 32, 0, 87",
    ratio: 22,
    role: "Tipografia principal, logo e fios estruturais",
    onDarkText: true,
  },
  {
    id: "muted",
    name: "Grafite Frio",
    token: "--color-muted",
    hex: "#5A6675",
    rgb: "90, 102, 117",
    cmyk: "23, 13, 0, 54",
    ratio: 5,
    role: "Rótulos, cotas e metadados técnicos",
    onDarkText: true,
  },
  {
    id: "accent",
    name: "Cádmio Sinal",
    token: "--color-accent",
    hex: "#FF6B2B",
    rgb: "255, 107, 43",
    cmyk: "0, 58, 83, 0",
    ratio: 3,
    role: "Ação primária e linhas de construção",
    onDarkText: false,
  },
];

export const TYPE_SCALE = [
  {
    name: "Hero / Capa",
    token: "--text-hero",
    family: "Hedvig Letters Serif",
    weight: "400",
    size: "44px – 76px",
    leading: "1.02",
    sample: "Sistemas espaciais em equilíbrio.",
  },
  {
    name: "Título de Seção",
    token: "--text-3xl",
    family: "Hedvig Letters Serif",
    weight: "400",
    size: "38px",
    leading: "1.02",
    sample: "Proporção antes da ornamentação.",
  },
  {
    name: "Subtítulo",
    token: "--text-xl",
    family: "Public Sans",
    weight: "500",
    size: "22px",
    leading: "1.25",
    sample: "Grade modular de 24 pixels para leitura contínua.",
  },
  {
    name: "Corpo de Texto",
    token: "--text-base",
    family: "Public Sans",
    weight: "400",
    size: "16px",
    leading: "1.55",
    sample: "Toda decisão tipográfica prioriza legibilidade, ritmo de linha e contraste mínimo AA.",
  },
  {
    name: "Rótulo Técnico",
    token: "--text-xs",
    family: "Public Sans",
    weight: "500",
    size: "12px",
    leading: "1.25",
    sample: "01 — ESCALA 1:1 · TABULAR-NUMS 24.00 PX",
  },
];

export const VOICE_COMPARISONS = [
  {
    say: "Sistema modular com grade de 8 pontos e contraste mínimo 4,5:1.",
    dont: "Solução inovadora e revolucionária para elevar sua marca ao próximo nível!",
    note: "Fatos e medidas concretas no lugar de adjetivos genéricos.",
  },
  {
    say: "Exporte os ativos em SVG para manter nitidez em qualquer tela.",
    dont: "Baixe agora nossos arquivos incríveis e dê vida ao seu projeto!",
    note: "Verbos diretos, sem exclamações ou apelo promocional.",
  },
  {
    say: "Use a versão clara apenas sobre fundos com luminância abaixo de 25%.",
    dont: "Evite usar o logo branco em fundos clarinhos para não ficar feio.",
    note: "Critério objetivo que orienta quem aplica a marca.",
  },
];

/**
 * Computes WCAG 2.1 contrast ratio between two hex colors.
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const lum = (hex: string) => {
    const clean = hex.replace("#", "");
    const full =
      clean.length === 3
        ? clean
            .split("")
            .map((c) => c + c)
            .join("")
        : clean;
    const num = parseInt(full, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    const [sr, sg, sb] = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * sr + 0.7152 * sg + 0.0722 * sb;
  };
  const l1 = lum(hex1);
  const l2 = lum(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
