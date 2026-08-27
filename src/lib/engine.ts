import { CONTATOS, REGRAS } from "../data/policy";
import { getPlano, LIMIAR_ENTERPRISE } from "../data/pricing";

export type Situacao = "mensal_desconto" | "migracao_anual" | "upsell" | "downsell" | "isencao";

export type Veredito = {
  liberado: boolean;
  /** true = bloqueado mesmo com escalonamento (ex.: "não fazemos"); false/ausente = escalonável */
  bloqueadoTotal?: boolean;
  regra: string;
  regraCodigo: string;
  alcada?: string[];
  resumo: string;
  observacoes?: string[];
};

function fmtBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// ---------- 1. Planos mensais ----------
export function avaliarMensalDesconto(): Veredito {
  return {
    liberado: false,
    regra: REGRAS.r1.titulo,
    regraCodigo: REGRAS.r1.codigo,
    alcada: [CONTATOS.n3Sales, CONTATOS.amSenior, CONTATOS.kam],
    resumo:
      "Política vigente não permite desconto em plano mensal (regra 1). Escale para N3 Sales, AM ou KAM conforme a área responsável pela conta.",
  };
}

// ---------- 2. Migração para plano anual ----------
export type InputMigracaoAnual = {
  planoPropostoId: string;
  /** Percentual livre — a política padrão cobre 15–25%, mas o account pode simular qualquer valor */
  descontoPct: number;
  /** Meses de bônus livres — a política padrão cobre até 2 */
  bonusMeses: number;
  atendimentosMediosMes: number;
};

/** Receita mensal mínima para fechar 40% de margem: 0,9R − A − 1500 ≥ 0,4R  →  R ≥ 2(A + 1500) */
export function receitaMinimaEnterprise(atendimentosMes: number): number {
  return 2 * (atendimentosMes + 1500);
}

export function avaliarMigracaoAnual(input: InputMigracaoAnual): Veredito {
  const planoProposto = getPlano(input.planoPropostoId);
  const observacoes: string[] = [];

  if (!planoProposto) {
    return {
      liberado: false,
      regra: REGRAS.r2.titulo,
      regraCodigo: REGRAS.r2.codigo,
      resumo: "Selecione um plano proposto válido.",
    };
  }

  // --- validação da faixa da política ---
  const foraDaPolitica: string[] = [];
  if (input.descontoPct > 25) {
    foraDaPolitica.push(`desconto de ${input.descontoPct}% acima do teto de 25% da política`);
  }
  if (input.descontoPct < 15 && input.descontoPct > 0) {
    observacoes.push(
      `Desconto de ${input.descontoPct}% está abaixo da faixa padrão (15–25%) — não fere margem, mas confirme se faz sentido comercial.`
    );
  }
  if (input.bonusMeses > 2) {
    foraDaPolitica.push(`${input.bonusMeses} meses de bônus acima do máximo de 2 meses da política`);
  }

  // --- preço resultante ---
  const pctTabelado = ([15, 20, 25] as const).find((p) => p === input.descontoPct);
  const celula = pctTabelado ? planoProposto.descontosAnuais[pctTabelado] : undefined;

  let receitaMensal: number | null = null;
  if (celula?.valorMensal != null) {
    receitaMensal = celula.valorMensal;
    observacoes.push(
      `Valor tabelado: ${fmtBRL(receitaMensal)}/mês (${fmtBRL(receitaMensal * 12)}/ano) no ${planoProposto.nome} com ${input.descontoPct}%.`
    );
  } else if (celula?.consultar) {
    receitaMensal = planoProposto.valorMensalCheio * (1 - input.descontoPct / 100);
    observacoes.push(
      `A planilha marca "Consultar" para ${planoProposto.nome} com ${input.descontoPct}% — o valor abaixo é estimado (${fmtBRL(
        receitaMensal
      )}/mês) e precisa ser validado com pricing antes de ir pro cliente.`
    );
  } else if (pctTabelado && celula && celula.valorMensal === null) {
    observacoes.push(
      `O plano ${planoProposto.nome} não oferece ${input.descontoPct}% na tabela (combinação marcada como "-"). Proposta fora do tabelado.`
    );
    receitaMensal = planoProposto.valorMensalCheio * (1 - input.descontoPct / 100);
  } else {
    // percentual não tabelado (ex.: 18%): estimar a partir do preço cheio
    receitaMensal = planoProposto.valorMensalCheio * (1 - input.descontoPct / 100);
    observacoes.push(
      `${input.descontoPct}% não é um degrau tabelado (15/20/25) — valor estimado: ${fmtBRL(receitaMensal)}/mês (${fmtBRL(
        receitaMensal * 12
      )}/ano).`
    );
  }

  // --- exceção Enterprise (3.000+ atendimentos): margem bruta mínima de 40% ---
  // Atenção: o gatilho é volume de atendimentos (3.000+), não o nome comercial "Enterprise" do plano.
  const isEnterprise =
    input.atendimentosMediosMes >= LIMIAR_ENTERPRISE || planoProposto.atendimentos >= LIMIAR_ENTERPRISE;

  if (isEnterprise && receitaMensal !== null && receitaMensal > 0) {
    const receita = receitaMensal;
    const deducoes = receita * 0.1;
    const custoAtendimentos = input.atendimentosMediosMes * 1.0;
    const custoSLA = 1500;
    const margemPct = (receita - deducoes - custoAtendimentos - custoSLA) / receita;

    observacoes.push(
      `Cliente Enterprise (3.000+): margem bruta estimada de ${(margemPct * 100).toFixed(1)}% ` +
        `(receita ${fmtBRL(receita)} − 10% deduções ${fmtBRL(deducoes)} − atendimentos ${fmtBRL(
          custoAtendimentos
        )} − SLA KAM+ ${fmtBRL(custoSLA)}).`
    );

    if (margemPct < 0.4) {
      const receitaMin = receitaMinimaEnterprise(input.atendimentosMediosMes);
      const descontoMaxPct = Math.max(0, (1 - receitaMin / planoProposto.valorMensalCheio) * 100);
      foraDaPolitica.push(`margem bruta de ${(margemPct * 100).toFixed(1)}% abaixo do mínimo de 40% exigido para Enterprise`);
      observacoes.push(
        `Para fechar 40% de margem com ${input.atendimentosMediosMes.toLocaleString("pt-BR")} atendimentos/mês, a receita mensal mínima é ${fmtBRL(
          receitaMin
        )} — no ${planoProposto.nome} isso equivale a um desconto máximo de ${descontoMaxPct.toFixed(1)}%.`
      );
    }
  }

  const resumoBase = `Migração/renovação para plano anual precisa de aprovação N2-3 Sales / N2 AM / KAM (regra 2)`;
  const resumo = foraDaPolitica.length
    ? `${resumoBase}, e a proposta como está viola a política padrão (${foraDaPolitica.join(
        "; "
      )}). Ajuste a proposta antes de escalar, ou escale já sinalizando a exceção.`
    : `${resumoBase}. Escale para um dos aprovadores listados com o resumo desta simulação.`;

  return {
    liberado: false,
    regra: REGRAS.r2.titulo,
    regraCodigo: REGRAS.r2.codigo,
    alcada: CONTATOS.poolN2.slice(),
    resumo,
    observacoes: observacoes.length ? observacoes : undefined,
  };
}

// ---------- 3. Up-sell ----------
export type Funcao = "am" | "kam";

/** As três abordagens da regra 3.b.ii para tratar excedentes num up-sell */
export type TratamentoExcedentes = "cobranca_normal" | "bonus_incentivo" | "isencao_mes";

export type InputUpsell = {
  funcao: Funcao;
  tipoContratoAtual: "anual_novo" | "anual_antigo";
  tratamentoExcedentes: TratamentoExcedentes;
  /** Meses de excedentes acumulados a tratar (relevante para contrato anual antigo) */
  mesesExcedentes?: number;
  assinaNovaFidelidade: boolean;
  /** Condição da abordagem "bônus como incentivo" (3.b.ii.2) */
  clienteJaTeveBonus?: boolean;
  /** Condições da abordagem "isenção do mês" (3.b.ii.3) */
  primeiroEstouro?: boolean;
  clienteAtritado?: boolean;
};

export function avaliarUpsell(input: InputUpsell): Veredito {
  // Abordagem 1: cobrança normal dos excedentes = up-sell simples (regra 3.a) — liberado.
  if (input.tratamentoExcedentes === "cobranca_normal") {
    return {
      liberado: true,
      regra: REGRAS.r3a.titulo,
      regraCodigo: REGRAS.r3a.codigo,
      resumo:
        "Up-sell anual → anual com cobrança normal dos excedentes está liberado. Assinar novo contrato é opcional — mas sem nova fidelidade não há bônus de assinatura nem renovação do desconto permanente.",
    };
  }

  // A partir daqui há benefício sobre excedentes (bônus ou isenção).

  // Contrato anual antigo com 2+ meses de excedentes acumulados: alçada Ju/Di → TLs (regra 3.c.ii.2).
  if (input.tipoContratoAtual === "anual_antigo" && (input.mesesExcedentes ?? 1) >= 2) {
    return {
      liberado: false,
      regra: REGRAS.r3c2.titulo,
      regraCodigo: REGRAS.r3c2.codigo,
      alcada: [CONTATOS.amSenior, CONTATOS.di, CONTATOS.tls],
      resumo:
        "Isenção de 2 ou mais meses de excedentes em contrato anual antigo precisa de alçada de Ju/Di (e, na sequência, dos Team Leads).",
      observacoes: [
        "Sugestão da política: enquadrar o cliente no plano superior vendido como desconto ('te dei o desconto, então para o preço não aumentar você precisa fazer o up-sell').",
        "Alternativa: cobrar normalmente os excedentes do mês, mas segurar os acumulados para dar tempo à negociação de up-sell.",
        "Dependendo do volume, considerar isenção dos excedentes com redução do desconto do novo contrato.",
      ],
    };
  }

  // Contrapartida obrigatória: up-sell com assinatura de nova fidelidade.
  if (!input.assinaNovaFidelidade) {
    return {
      liberado: false,
      regra: REGRAS.r3b.titulo,
      regraCodigo: REGRAS.r3b.codigo,
      alcada: [CONTATOS.amSenior, CONTATOS.kam],
      resumo:
        "Bônus/isenção de excedentes exige contrapartida de up-sell com assinatura de nova fidelidade. Sem nova fidelidade, não está liberado — negocie a fidelidade ou escale a exceção.",
    };
  }

  // Abordagem 2: bônus como incentivo — só se o cliente nunca teve bônus (3.b.ii.2).
  if (input.tratamentoExcedentes === "bonus_incentivo") {
    if (input.clienteJaTeveBonus) {
      return {
        liberado: false,
        regra: REGRAS.r3b.titulo,
        regraCodigo: REGRAS.r3b.codigo,
        alcada: [CONTATOS.amSenior, CONTATOS.kam],
        resumo:
          "A abordagem de dar bônus para isentar excedentes só vale para cliente que ainda não teve bônus. Como este cliente já teve, use outra abordagem (cobrança normal, ou isenção do mês se for primeiro estouro de cliente atritado) ou escale a exceção.",
      };
    }
    const regra = input.tipoContratoAtual === "anual_novo" ? REGRAS.r3b : REGRAS.r3c1;
    return {
      liberado: true,
      regra: regra.titulo,
      regraCodigo: regra.codigo,
      resumo:
        "Liberado para AM/KAM: cliente sem bônus anterior pode receber o bônus como incentivo de utilização, isentando os excedentes, com up-sell e nova fidelidade como contrapartida.",
    };
  }

  // Abordagem 3: isenção dos excedentes do mês — apenas primeiro estouro de cliente atritado (3.b.ii.3).
  if (!input.primeiroEstouro || !input.clienteAtritado) {
    return {
      liberado: false,
      regra: REGRAS.r3b.titulo,
      regraCodigo: REGRAS.r3b.codigo,
      alcada: [CONTATOS.amSenior, CONTATOS.kam],
      resumo:
        "A isenção dos excedentes do mês só se aplica ao primeiro estouro de cliente atritado. Fora dessas condições, não está liberada — considere a cobrança normal, o bônus de incentivo (se o cliente nunca teve bônus) ou escale a exceção.",
    };
  }

  const regra = input.tipoContratoAtual === "anual_novo" ? REGRAS.r3b : REGRAS.r3c1;
  return {
    liberado: true,
    regra: regra.titulo,
    regraCodigo: regra.codigo,
    resumo:
      "Liberado para AM/KAM: primeiro estouro de cliente atritado, com contrapartida de up-sell e nova fidelidade — pode isentar os excedentes do mês.",
  };
}

// ---------- 4. Down-sell ----------
export type InputDownsell = {
  de: "mensal" | "anual";
  para: "mensal" | "anual";
  antiChurn?: boolean;
  /** Regra 4.c: em anual → anual não deveria haver bônus de assinatura */
  dariaBonusAssinatura?: boolean;
};

export function avaliarDownsell(input: InputDownsell): Veredito {
  if (input.de === "mensal" && input.para === "mensal") {
    return { liberado: true, regra: REGRAS.r4a.titulo, regraCodigo: REGRAS.r4a.codigo, resumo: "Down-sell mensal → mensal está liberado." };
  }
  if (input.de === "mensal" && input.para === "anual") {
    return {
      liberado: true,
      regra: REGRAS.r4b.titulo,
      regraCodigo: REGRAS.r4b.codigo,
      resumo: "Down-sell mensal → anual está liberado. Requer assinatura de novo contrato pela fidelidade.",
    };
  }
  if (input.de === "anual" && input.para === "anual") {
    if (input.dariaBonusAssinatura) {
      return {
        liberado: false,
        regra: REGRAS.r4c.titulo,
        regraCodigo: REGRAS.r4c.codigo,
        alcada: [CONTATOS.amSenior, CONTATOS.kam],
        resumo:
          "Down-sell anual → anual não deveria incluir bônus de assinatura (regra 4.c). Retire o bônus da proposta — aí você mesmo pode oferecer — ou escale para validar a exceção.",
      };
    }
    return {
      liberado: true,
      regra: REGRAS.r4c.titulo,
      regraCodigo: REGRAS.r4c.codigo,
      resumo: "Down-sell anual → anual está liberado mediante assinatura de nova fidelidade, sem bônus de assinatura.",
    };
  }
  // anual → mensal
  if (input.antiChurn) {
    return {
      liberado: false,
      regra: REGRAS.r4d.titulo,
      regraCodigo: REGRAS.r4d.codigo,
      alcada: [CONTATOS.amSenior, CONTATOS.kam],
      resumo: "Down-sell anual → mensal só é feito em caráter de anti-churn, com alçada N3 AM (Ju) ou KAM (Adilson). Escale antes de prometer ao cliente.",
    };
  }
  return {
    liberado: false,
    bloqueadoTotal: true,
    regra: REGRAS.r4d.titulo,
    regraCodigo: REGRAS.r4d.codigo,
    resumo:
      "Não fazemos down-sell de anual para mensal fora de casos de anti-churn. Não há alçada que libere essa operação nessas condições — não ofereça ao cliente.",
  };
}

// ---------- 5. Isenção de cobrança ----------
export type InputIsencao = {
  motivo: "tecnico" | "financeiro";
  adimplente: boolean;
  impacto: "atual" | "futura";
};

export function avaliarIsencao(input: InputIsencao): Veredito {
  if (input.motivo === "financeiro") {
    return {
      liberado: false,
      bloqueadoTotal: true,
      regra: REGRAS.r5b.titulo,
      regraCodigo: REGRAS.r5b.codigo,
      resumo:
        "Isenção de cobrança não deve ser usada por motivos financeiros do cliente, concorrência ou pricing. Considere renegociar condições comerciais (regra 2) em vez de isentar a cobrança.",
    };
  }

  if (!input.adimplente || input.impacto === "atual") {
    return {
      liberado: false,
      regra: REGRAS.r5c.titulo,
      regraCodigo: REGRAS.r5c.codigo,
      alcada: [CONTATOS.amSenior, CONTATOS.kam],
      resumo: "Cliente inadimplente ou com impacto na fatura atual: escale para N3 AM (Ju) ou KAM (Adilson).",
    };
  }

  return {
    liberado: true,
    regra: REGRAS.r5d.titulo,
    regraCodigo: REGRAS.r5d.codigo,
    resumo: "Cliente adimplente com impacto apenas em fatura futura: isenção por motivo técnico está liberada.",
  };
}
