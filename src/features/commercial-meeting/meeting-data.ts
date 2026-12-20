export type ClientProfile = "personal" | "clinica" | "servicos" | "outro";

export type DemoModuleId =
  | "identidade"
  | "sites"
  | "fotos-ia"
  | "crm"
  | "gestao"
  | "app-treino";

export interface MeetingDiagnosisState {
  clientName: string;
  profile: ClientProfile;
  motivation: string;
  attraction: string;
  transformation: string;
  hasWebsite: "nao" | "sim" | "desatualizado";
  leadChannels: string[];
  monthlyRevenue: string;
  selectedNeeds: DemoModuleId[];
}

export interface TalkTrackSuggestion {
  id: string;
  tag: string;
  title: string;
  script: string;
  deliveryTitle: string;
  demoId: DemoModuleId;
  demoActionLabel: string;
}

export interface DemoModuleInfo {
  id: DemoModuleId;
  index: string;
  title: string;
  shortDesc: string;
  deliverable: string;
  sellerCue: string;
}

export const INITIAL_DIAGNOSIS: MeetingDiagnosisState = {
  clientName: "",
  profile: "personal",
  motivation: "",
  attraction: "",
  transformation: "",
  hasWebsite: "nao",
  leadChannels: ["Indicação", "Instagram"],
  monthlyRevenue: "",
  selectedNeeds: ["identidade", "sites", "app-treino"],
};

export const PROFILE_OPTIONS: { id: ClientProfile; label: string }[] = [
  { id: "personal", label: "Personal Trainer" },
  { id: "clinica", label: "Clínica / Médico" },
  { id: "servicos", label: "Empresa / Serviços" },
  { id: "outro", label: "Outro segmento" },
];

export const LEAD_CHANNEL_OPTIONS = [
  "Indicação",
  "Instagram",
  "WhatsApp",
  "Google",
  "Tráfego pago",
];

export const DEMO_MODULES: DemoModuleInfo[] = [
  {
    id: "identidade",
    index: "01",
    title: "Identidade visual",
    shortDesc: "Marca completa e suas aplicações em telas, peças digitais e espaço físico.",
    deliverable: "Sistema de marca, logo, paleta, tipografia e brand portal vivo",
    sellerCue: "Use o mesmo projeto para mostrar como a marca se mantém coerente em todas as entregas.",
  },
  {
    id: "sites",
    index: "02",
    title: "Sites comerciais",
    shortDesc: "O caminho de quem chega, entende o serviço com clareza e pede orçamento.",
    deliverable: "Site institucional e comercial com jornada direta para WhatsApp/orçamento",
    sellerCue: "Percorra a tela como um cliente real: primeira dobra, prova de valor e pedido de contato.",
  },
  {
    id: "fotos-ia",
    index: "03",
    title: "Fotos e redes sociais",
    shortDesc: "Ensaio feito com IA aplicado diretamente nos posts e comunicações da marca.",
    deliverable: "Direção visual, ensaio fotográfico com IA e sistema de posts",
    sellerCue: "Mostre o antes/depois da consistência visual no feed e nos materiais de campanha.",
  },
  {
    id: "crm",
    index: "04",
    title: "CRM da Clean",
    shortDesc: "Acompanhamento de cada contato no funil para saber exatamente quando retomar.",
    deliverable: "Funil comercial organizado com histórico, status e lembretes de retorno",
    sellerCue: "Mostre um lead real no funil e como nenhum orçamento fica esquecido no WhatsApp.",
  },
  {
    id: "gestao",
    index: "05",
    title: "Gestão de projetos",
    shortDesc: "Visibilidade total da etapa atual, responsável pela próxima entrega e prazo.",
    deliverable: "Painel transparente de entregas, aprovações e cronograma",
    sellerCue: "Destaque a previsibilidade: o cliente sempre sabe o que está sendo feito e quando chega.",
  },
  {
    id: "app-treino",
    index: "06",
    title: "Aplicativos sob medida",
    shortDesc: "Aplicativo adaptado com o logo, as cores e a rotina do negócio do cliente.",
    deliverable: "App personalizado com a marca do cliente para escalar o atendimento",
    sellerCue: "Abra a demonstração personalizada com o nome e a cor do cliente na hora.",
  },
];

export const CLEAN_OPENING = {
  lema: "Clareza visual, estrutura comercial e execução contínua.",
  proposito:
    "Transformar empresas e profissionais em marcas memoráveis, conectando identidade, presença digital, processos e tecnologia em uma única assessoria.",
  diferenciais: [
    {
      title: "Tudo no mesmo sistema",
      detail: "Marca, site, conteúdo, CRM e tecnologia conversam entre si desde o primeiro dia.",
    },
    {
      title: "Processo previsível",
      detail: "Cada etapa tem responsável, entregável claro e prazo combinado sem surpresas.",
    },
    {
      title: "Feito para a rotina real",
      detail: "Não entregamos só arquivos bonitos, entregamos ferramentas que ajudam a vender e atender melhor.",
    },
  ],
  etapasProcesso: [
    { step: "01", title: "Diagnóstico & Direção", timeline: "Semana 1", detail: "Levantamento do momento atual, posicionamento e prioridades." },
    { step: "02", title: "Identidade & Sistema", timeline: "Semanas 2–3", detail: "Criação visual, aplicações e aprovação no portal de marca." },
    { step: "03", title: "Site, Conteúdo & Fluxo", timeline: "Semanas 4–5", detail: "Estrutura comercial no ar, ensaio visual e organização de contatos." },
    { step: "04", title: "Tecnologia & Acompanhamento", timeline: "Contínuo", detail: "Ativação de app/CRM e evolução mensal da assessoria." },
  ],
  roteiroVendedor: [
    "Apresente brevemente a Clean Design, o time e por que a assessoria vai além de uma entrega isolada.",
    "Explique como o processo funciona em 4 etapas e que tudo fica visível na gestão de projetos.",
    "Faça a transição natural para o Diagnóstico: 'Antes de te mostrar nossos projetos, quero entender o seu momento.'",
  ],
};

export function generateTalkTracks(diagnosis: MeetingDiagnosisState): TalkTrackSuggestion[] {
  const suggestions: TalkTrackSuggestion[] = [];
  const name = diagnosis.clientName.trim() || "sua marca";

  if (diagnosis.hasWebsite === "nao") {
    suggestions.push({
      id: "sem-site",
      tag: "Presença digital",
      title: "Centralizar portfólio e facilitar o orçamento",
      script:
        "Um site comercial reúne os projetos, comunica posicionamento em segundos e conduz quem chega direto para o pedido de orçamento.",
      deliveryTitle: "Site comercial com jornada direta de contato",
      demoId: "sites",
      demoActionLabel: "Abrir demonstração de Site",
    });
  } else if (diagnosis.hasWebsite === "desatualizado") {
    suggestions.push({
      id: "site-desatualizado",
      tag: "Reposicionamento web",
      title: "Alinhar o site ao nível atual do serviço",
      script:
        "Reestruturamos a presença digital para refletir a maturidade da marca e transformar visitas em oportunidades reais de contato.",
      deliveryTitle: "Redesign de site comercial focado em clareza",
      demoId: "sites",
      demoActionLabel: "Abrir demonstração de Site",
    });
  }

  if (diagnosis.profile === "personal" || diagnosis.selectedNeeds.includes("app-treino")) {
    suggestions.push({
      id: "app-personal",
      tag: diagnosis.profile === "personal" ? "Personal Trainer" : "Aplicativo próprio",
      title: "Escalar o atendimento acompanhando alunos a distância",
      script:
        "Com um aplicativo com a sua própria marca (treino do dia, tutoriais de execução e tempo por exercício) você acompanha a evolução a distância e atende mais alunos sem estar presente em cada sessão.",
      deliveryTitle: "Aplicativo personalizado com a marca e rotina do cliente",
      demoId: "app-treino",
      demoActionLabel: "Abrir App de Treino ao vivo",
    });
  }

  if (diagnosis.selectedNeeds.includes("identidade") || diagnosis.transformation.trim().length > 0) {
    suggestions.push({
      id: "identidade-marca",
      tag: "Identidade & Posicionamento",
      title: "Construir percepção de valor desde o primeiro contato",
      script: `Quando a identidade visual de ${name} é consistente do logo às aplicações reais, o cliente percebe autoridade e valor antes mesmo da primeira conversa.`,
      deliveryTitle: "Identidade visual completa + Brand Portal interativo",
      demoId: "identidade",
      demoActionLabel: "Abrir demonstração de Identidade",
    });
  }

  if (diagnosis.selectedNeeds.includes("fotos-ia") || diagnosis.leadChannels.includes("Instagram")) {
    suggestions.push({
      id: "fotos-social",
      tag: "Conteúdo & Direção Visual",
      title: "Elevar o visual das redes com consistência contínua",
      script:
        "Combinamos ensaios feitos com IA e direção de arte para manter o feed, as campanhas e os materiais comerciais sempre alinhados à identidade da marca.",
      deliveryTitle: "Ensaio visual com IA + sistema de posts para redes sociais",
      demoId: "fotos-ia",
      demoActionLabel: "Abrir Fotos & Redes Sociais",
    });
  }

  if (diagnosis.selectedNeeds.includes("crm") || diagnosis.leadChannels.includes("WhatsApp")) {
    suggestions.push({
      id: "crm-funil",
      tag: "Funil comercial",
      title: "Organizar contatos e retomar no momento certo",
      script:
        "O CRM da Clean centraliza cada lead no funil e mostra exatamente em qual etapa está cada conversa, para nenhum orçamento se perder no dia a dia.",
      deliveryTitle: "CRM da Clean com funil visual e rotina de follow-up",
      demoId: "crm",
      demoActionLabel: "Abrir CRM da Clean",
    });
  }

  if (diagnosis.selectedNeeds.includes("gestao")) {
    suggestions.push({
      id: "gestao-projetos",
      tag: "Previsibilidade",
      title: "Acompanhar cada entrega com total transparência",
      script:
        "Cada projeto conta com visão clara da etapa atual, do responsável pela próxima entrega e do prazo combinado, sem ruído durante toda a execução.",
      deliveryTitle: "Gestão transparente de etapas, responsáveis e prazos",
      demoId: "gestao",
      demoActionLabel: "Abrir Gestão de Projetos",
    });
  }

  return suggestions;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  muscle: string;
  sets: string;
  reps: string;
  rest: string;
  avgMinutes: number;
  lastLoad: string;
  todayLoad: string;
  executionCue: string;
  tutorialSteps: string[];
}

export const WORKOUT_DEMO_DATA = {
  studentName: "Lucas Ferreira",
  planName: "Hipertrofia · Treino B (Costas e Bíceps)",
  completedWorkouts: 18,
  totalRepsMonth: 4680,
  totalTimeLabel: "14h 20min",
  previousSessionDate: "Terça-feira · 48 min · 100% concluído",
  exercises: [
    {
      id: "ex-1",
      name: "Puxada frontal aberta",
      muscle: "Dorsal",
      sets: "4 séries",
      reps: "10–12 reps",
      rest: "75s",
      avgMinutes: 14,
      lastLoad: "50 kg",
      todayLoad: "55 kg",
      executionCue: "Peito aberto, puxar a barra até a linha do queixo sem jogar o tronco para trás.",
      tutorialSteps: [
        "Segure a barra um pouco além da largura dos ombros com pegada pronada.",
        "Inicie o movimento baixando as escápulas antes de flexionar os cotovelos.",
        "Segure 1 segundo na contração máxima e retorne controlando por 3 segundos.",
      ],
    },
    {
      id: "ex-2",
      name: "Remada curvada pronada",
      muscle: "Dorsal média",
      sets: "4 séries",
      reps: "8–10 reps",
      rest: "90s",
      avgMinutes: 16,
      lastLoad: "44 kg",
      todayLoad: "46 kg",
      executionCue: "Coluna neutra, abdômen firme e barra deslizando próxima às coxas.",
      tutorialSteps: [
        "Incline o tronco a cerca de 45° mantendo joelhos levemente flexionados.",
        "Puxe a barra em direção ao umbigo mantendo os cotovelos próximos ao corpo.",
        "Evite balançar a lombar; priorize amplitude completa na fase excêntrica.",
      ],
    },
    {
      id: "ex-3",
      name: "Remada unilateral com halter",
      muscle: "Grande dorsal",
      sets: "3 séries",
      reps: "12 reps",
      rest: "60s",
      avgMinutes: 11,
      lastLoad: "22 kg",
      todayLoad: "24 kg",
      executionCue: "Apoio estável no banco, puxada em arco na direção do quadril.",
      tutorialSteps: [
        "Apoie mão e joelho no banco mantendo o tronco paralelo ao chão.",
        "Traga o halter em direção ao bolso da calça, não para o ombro.",
        "Finalize alongando bem o dorsal sem girar o quadril.",
      ],
    },
    {
      id: "ex-4",
      name: "Rosca direta barra W",
      muscle: "Bíceps",
      sets: "3 séries",
      reps: "10–12 reps",
      rest: "60s",
      avgMinutes: 8,
      lastLoad: "26 kg",
      todayLoad: "28 kg",
      executionCue: "Cotovelos fixos ao lado do tronco durante toda a subida e descida.",
      tutorialSteps: [
        "Mantenha ombros encaixados para trás e punhos alinhados à barra W.",
        "Suba sem usar impulso da lombar até contrair totalmente o bíceps.",
        "Desça em controle até quase estender totalmente os braços.",
      ],
    },
  ] as WorkoutExercise[],
};
