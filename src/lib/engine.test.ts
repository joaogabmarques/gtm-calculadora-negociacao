import { describe, expect, it } from "vitest";
import {
  avaliarDownsell,
  avaliarIsencao,
  avaliarMensalDesconto,
  avaliarMigracaoAnual,
  avaliarUpsell,
  receitaMinimaEnterprise,
} from "./engine";

describe("Regra 1 — desconto em plano mensal", () => {
  it("sempre escala para N3", () => {
    const v = avaliarMensalDesconto();
    expect(v.liberado).toBe(false);
    expect(v.bloqueadoTotal).toBeFalsy();
    expect(v.alcada?.join(" ")).toContain("Paulão");
  });
});

describe("Regra 2 — migração anual", () => {
  it("escala para o pool N2 mesmo dentro da faixa padrão (usuário é sempre N1)", () => {
    const v = avaliarMigracaoAnual({ planoPropostoId: "avancado", descontoPct: 15, bonusMeses: 1, atendimentosMediosMes: 450 });
    expect(v.liberado).toBe(false);
    expect(v.alcada).toContain("Liniker");
    expect(v.resumo).not.toContain("viola");
  });

  it("aponta violação quando desconto passa de 25%", () => {
    const v = avaliarMigracaoAnual({ planoPropostoId: "elite", descontoPct: 30, bonusMeses: 0, atendimentosMediosMes: 900 });
    expect(v.resumo).toContain("viola");
  });

  it("aponta violação quando bônus passa de 2 meses", () => {
    const v = avaliarMigracaoAnual({ planoPropostoId: "elite", descontoPct: 15, bonusMeses: 3, atendimentosMediosMes: 900 });
    expect(v.resumo).toContain("viola");
  });

  it("NÃO aplica exceção de margem Enterprise para plano Enterprise 1,5k com poucos atendimentos (gatilho é 3.000+)", () => {
    const v = avaliarMigracaoAnual({ planoPropostoId: "ent1500", descontoPct: 15, bonusMeses: 0, atendimentosMediosMes: 1400 });
    const texto = (v.observacoes ?? []).join(" ");
    expect(texto).not.toContain("margem bruta");
  });

  it("aplica exceção de margem para 3.000+ atendimentos e reprova margem abaixo de 40%", () => {
    // ent3000 com 15%: receita 8.415; margem = (8415*0,9 - 3000 - 1500)/8415 ≈ 0,365 → < 40%
    const v = avaliarMigracaoAnual({ planoPropostoId: "ent3000", descontoPct: 15, bonusMeses: 0, atendimentosMediosMes: 3000 });
    expect(v.resumo).toContain("viola");
    const texto = (v.observacoes ?? []).join(" ");
    expect(texto).toContain("margem bruta");
    expect(texto).toContain("desconto máximo");
  });

  it("aprova margem quando fica acima de 40%", () => {
    // ent4000 com 15%: receita 10.200; margem = (9180 - 3200 - 1500)/10200 ≈ 0,439 → ok
    const v = avaliarMigracaoAnual({ planoPropostoId: "ent4000", descontoPct: 15, bonusMeses: 0, atendimentosMediosMes: 3200 });
    expect(v.resumo).not.toContain("viola");
  });

  it("fórmula da receita mínima fecha 40% de margem exata", () => {
    const atend = 3000;
    const r = receitaMinimaEnterprise(atend); // 2*(3000+1500) = 9000
    expect(r).toBe(9000);
    const margem = (r * 0.9 - atend - 1500) / r;
    expect(margem).toBeCloseTo(0.4, 10);
  });

  it("sinaliza combinação 'Consultar' da tabela", () => {
    const v = avaliarMigracaoAnual({ planoPropostoId: "ent6000", descontoPct: 15, bonusMeses: 0, atendimentosMediosMes: 5800 });
    expect((v.observacoes ?? []).join(" ")).toContain("Consultar");
  });
});

describe("Regra 3 — up-sell", () => {
  const base = {
    funcao: "am" as const,
    tipoContratoAtual: "anual_novo" as const,
    assinaNovaFidelidade: true,
  };

  it("cobrança normal de excedentes é liberada (3.a)", () => {
    const v = avaliarUpsell({ ...base, tratamentoExcedentes: "cobranca_normal" });
    expect(v.liberado).toBe(true);
    expect(v.regraCodigo).toBe("3.a");
  });

  it("benefício sem nova fidelidade não é liberado", () => {
    const v = avaliarUpsell({ ...base, assinaNovaFidelidade: false, tratamentoExcedentes: "bonus_incentivo", clienteJaTeveBonus: false });
    expect(v.liberado).toBe(false);
  });

  it("bônus de incentivo liberado apenas se cliente nunca teve bônus (3.b.ii.2)", () => {
    const ok = avaliarUpsell({ ...base, tratamentoExcedentes: "bonus_incentivo", clienteJaTeveBonus: false });
    expect(ok.liberado).toBe(true);
    const nok = avaliarUpsell({ ...base, tratamentoExcedentes: "bonus_incentivo", clienteJaTeveBonus: true });
    expect(nok.liberado).toBe(false);
  });

  it("isenção do mês exige primeiro estouro + cliente atritado (3.b.ii.3)", () => {
    const ok = avaliarUpsell({ ...base, tratamentoExcedentes: "isencao_mes", primeiroEstouro: true, clienteAtritado: true });
    expect(ok.liberado).toBe(true);
    const nok = avaliarUpsell({ ...base, tratamentoExcedentes: "isencao_mes", primeiroEstouro: false, clienteAtritado: true });
    expect(nok.liberado).toBe(false);
  });

  it("anual antigo com 1 mês de excedente segue as regras do anual novo (3.c.ii.1)", () => {
    const v = avaliarUpsell({
      ...base,
      tipoContratoAtual: "anual_antigo",
      mesesExcedentes: 1,
      tratamentoExcedentes: "bonus_incentivo",
      clienteJaTeveBonus: false,
    });
    expect(v.liberado).toBe(true);
    expect(v.regraCodigo).toBe("3.c.ii.1");
  });

  it("anual antigo com 2+ meses de excedentes escala para Ju/Di (3.c.ii.2)", () => {
    const v = avaliarUpsell({
      ...base,
      tipoContratoAtual: "anual_antigo",
      mesesExcedentes: 2,
      tratamentoExcedentes: "isencao_mes",
      primeiroEstouro: true,
      clienteAtritado: true,
    });
    expect(v.liberado).toBe(false);
    expect(v.alcada?.join(" ")).toContain("Di");
  });
});

describe("Regra 4 — down-sell", () => {
  it("mensal → mensal liberado", () => {
    expect(avaliarDownsell({ de: "mensal", para: "mensal" }).liberado).toBe(true);
  });
  it("mensal → anual liberado", () => {
    expect(avaliarDownsell({ de: "mensal", para: "anual" }).liberado).toBe(true);
  });
  it("anual → anual liberado sem bônus de assinatura", () => {
    expect(avaliarDownsell({ de: "anual", para: "anual", dariaBonusAssinatura: false }).liberado).toBe(true);
  });
  it("anual → anual com bônus de assinatura não é liberado (4.c)", () => {
    const v = avaliarDownsell({ de: "anual", para: "anual", dariaBonusAssinatura: true });
    expect(v.liberado).toBe(false);
    expect(v.bloqueadoTotal).toBeFalsy();
  });
  it("anual → mensal sem anti-churn é bloqueado sem alçada", () => {
    const v = avaliarDownsell({ de: "anual", para: "mensal", antiChurn: false });
    expect(v.liberado).toBe(false);
    expect(v.bloqueadoTotal).toBe(true);
  });
  it("anual → mensal com anti-churn escala para Ju/Adilson", () => {
    const v = avaliarDownsell({ de: "anual", para: "mensal", antiChurn: true });
    expect(v.liberado).toBe(false);
    expect(v.bloqueadoTotal).toBeFalsy();
    expect(v.alcada?.join(" ")).toContain("Adilson");
  });
});

describe("Regra 5 — isenção de cobrança", () => {
  it("motivo financeiro é bloqueado sem alçada (5.b)", () => {
    const v = avaliarIsencao({ motivo: "financeiro", adimplente: true, impacto: "futura" });
    expect(v.bloqueadoTotal).toBe(true);
  });
  it("técnico + inadimplente escala (5.c)", () => {
    const v = avaliarIsencao({ motivo: "tecnico", adimplente: false, impacto: "futura" });
    expect(v.liberado).toBe(false);
    expect(v.alcada?.length).toBeGreaterThan(0);
  });
  it("técnico + fatura atual escala (5.c)", () => {
    const v = avaliarIsencao({ motivo: "tecnico", adimplente: true, impacto: "atual" });
    expect(v.liberado).toBe(false);
  });
  it("técnico + adimplente + fatura futura é liberado (5.d)", () => {
    const v = avaliarIsencao({ motivo: "tecnico", adimplente: true, impacto: "futura" });
    expect(v.liberado).toBe(true);
  });
});
