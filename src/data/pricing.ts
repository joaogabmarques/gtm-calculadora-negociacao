// Fonte: planilha de pricing da Lastro (Google Sheets).
// Atualize aqui se os valores de plano/preço mudarem — não precisa tocar na lógica da calculadora.

export type DescontoDisponivel = {
  /** Valor mensal cobrado no plano anual, já com o desconto aplicado. `null` = combinação não existe (ex.: "-" na planilha). */
  valorMensal: number | null;
  /** true quando a planilha marca "Consultar" em vez de um valor fixo (fora de tabela, preço precisa ser negociado com pricing). */
  consultar: boolean;
};

export type Plano = {
  id: string;
  nome: string;
  /** Limite de atendimentos do plano */
  atendimentos: number;
  /** Valor mensal cheio, sem desconto (cobrança mensal "normal") */
  valorMensalCheio: number;
  /** Preço por atendimento no plano mensal cheio */
  precoPorAtendimento: number;
  /** Fidelidade mínima (meses) quando contratado no plano MENSAL. null = sem fidelidade mínima informada. */
  fidelidadeMinimaMensal: number | null;
  /** Fidelidade mínima (meses) quando contratado no plano ANUAL. */
  fidelidadeMinimaAnual: number | null;
  enterprise: boolean;
  descontosAnuais: {
    15: DescontoDisponivel;
    20: DescontoDisponivel;
    25: DescontoDisponivel;
  };
};

export const PLANOS: Plano[] = [
  {
    id: "150",
    nome: "150",
    atendimentos: 150,
    valorMensalCheio: 999,
    precoPorAtendimento: 6.66,
    fidelidadeMinimaMensal: 6,
    fidelidadeMinimaAnual: 6,
    enterprise: false,
    descontosAnuais: {
      15: { valorMensal: 849.15, consultar: false },
      20: { valorMensal: 799.2, consultar: false },
      25: { valorMensal: 749.25, consultar: false },
    },
  },
  {
    id: "essencial",
    nome: "Essencial",
    atendimentos: 300,
    valorMensalCheio: 1499,
    precoPorAtendimento: 5.0,
    fidelidadeMinimaMensal: 6,
    fidelidadeMinimaAnual: 12,
    enterprise: false,
    descontosAnuais: {
      15: { valorMensal: 1274.15, consultar: false },
      20: { valorMensal: null, consultar: false },
      25: { valorMensal: null, consultar: false },
    },
  },
  {
    id: "avancado",
    nome: "Avançado",
    atendimentos: 500,
    valorMensalCheio: 2250,
    precoPorAtendimento: 4.5,
    fidelidadeMinimaMensal: 6,
    fidelidadeMinimaAnual: 12,
    enterprise: false,
    descontosAnuais: {
      15: { valorMensal: 1912.5, consultar: false },
      20: { valorMensal: null, consultar: false },
      25: { valorMensal: null, consultar: false },
    },
  },
  {
    id: "master",
    nome: "Master",
    atendimentos: 700,
    valorMensalCheio: 2999,
    precoPorAtendimento: 4.28,
    fidelidadeMinimaMensal: 6,
    fidelidadeMinimaAnual: 12,
    enterprise: false,
    descontosAnuais: {
      15: { valorMensal: 2549.15, consultar: false },
      20: { valorMensal: null, consultar: false },
      25: { valorMensal: null, consultar: false },
    },
  },
  {
    id: "elite",
    nome: "Elite",
    atendimentos: 1000,
    valorMensalCheio: 3949,
    precoPorAtendimento: 3.95,
    fidelidadeMinimaMensal: 3,
    fidelidadeMinimaAnual: 12,
    enterprise: false,
    descontosAnuais: {
      15: { valorMensal: 3356.65, consultar: false },
      20: { valorMensal: 3159.2, consultar: false },
      25: { valorMensal: 2961.75, consultar: false },
    },
  },
  {
    id: "ent1500",
    nome: "Enterprise (1,5k)",
    atendimentos: 1500,
    valorMensalCheio: 5499,
    precoPorAtendimento: 3.67,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: 12,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: 4674.15, consultar: false },
      20: { valorMensal: 4399.2, consultar: false },
      25: { valorMensal: 4124.25, consultar: false },
    },
  },
  {
    id: "ent2000",
    nome: "Enterprise (2k)",
    atendimentos: 2000,
    valorMensalCheio: 7000,
    precoPorAtendimento: 3.5,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: 12,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: 5950, consultar: false },
      20: { valorMensal: 5600, consultar: false },
      25: { valorMensal: 5250, consultar: false },
    },
  },
  {
    id: "ent2500",
    nome: "Enterprise (2,5k)",
    atendimentos: 2500,
    valorMensalCheio: 8500,
    precoPorAtendimento: 3.4,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: 12,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: 7225, consultar: false },
      20: { valorMensal: 6800, consultar: false },
      25: { valorMensal: 6375, consultar: false },
    },
  },
  {
    id: "ent3000",
    nome: "Enterprise (3k)",
    atendimentos: 3000,
    valorMensalCheio: 9900,
    precoPorAtendimento: 3.3,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: 12,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: 8415, consultar: false },
      20: { valorMensal: 7920, consultar: false },
      25: { valorMensal: 7425, consultar: false },
    },
  },
  {
    id: "ent4000",
    nome: "Enterprise (4k)",
    atendimentos: 4000,
    valorMensalCheio: 12000,
    precoPorAtendimento: 3.0,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: 12,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: 10200, consultar: false },
      20: { valorMensal: 9600, consultar: false },
      25: { valorMensal: null, consultar: true },
    },
  },
  {
    id: "ent5000",
    nome: "Enterprise (5k)",
    atendimentos: 5000,
    valorMensalCheio: 14000,
    precoPorAtendimento: 2.8,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: 12,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: 11900, consultar: false },
      20: { valorMensal: null, consultar: true },
      25: { valorMensal: null, consultar: true },
    },
  },
  {
    id: "ent6000",
    nome: "Enterprise (6k)",
    atendimentos: 6000,
    valorMensalCheio: 15600,
    precoPorAtendimento: 2.6,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: 12,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: null, consultar: true },
      20: { valorMensal: null, consultar: true },
      25: { valorMensal: null, consultar: true },
    },
  },
  {
    id: "ent7000",
    nome: "Enterprise (7k)",
    atendimentos: 7000,
    valorMensalCheio: 17500,
    precoPorAtendimento: 2.5,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: 12,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: null, consultar: true },
      20: { valorMensal: null, consultar: true },
      25: { valorMensal: null, consultar: true },
    },
  },
  {
    id: "ent8000",
    nome: "Enterprise (8k)",
    atendimentos: 8000,
    valorMensalCheio: 19200,
    precoPorAtendimento: 2.4,
    fidelidadeMinimaMensal: null,
    fidelidadeMinimaAnual: null,
    enterprise: true,
    descontosAnuais: {
      15: { valorMensal: null, consultar: true },
      20: { valorMensal: null, consultar: true },
      25: { valorMensal: null, consultar: true },
    },
  },
];

export const LIMIAR_ENTERPRISE = 3000;

export function getPlano(id: string): Plano | undefined {
  return PLANOS.find((p) => p.id === id);
}
