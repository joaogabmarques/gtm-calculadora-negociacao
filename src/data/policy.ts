// Fonte: "Políticas de negociação comercial" — Gustavo Ortiz, última atualização Jul 22, 2026.
// Este arquivo guarda só os textos e contatos de alçada. A lógica de decisão está em src/lib/engine.ts.
// Combinado com o usuário: mudanças de política futuras serão alinhadas em conversa antes de editar aqui.

export const CONTATOS = {
  n3Sales: "Paulão (N3 Sales)",
  amSenior: "Ju (AM)",
  kam: "Adilson (KAM)",
  poolN2: ["Liniker", "Amanda", "Raquel", "Bárbara", "Zoca"],
  di: "Di",
  tls: "Team Leads (TLs)",
} as const;

export const REGRAS = {
  r1: {
    codigo: "1",
    titulo: "Planos mensais — desconto",
    texto: "Não damos desconto para plano mensal.",
  },
  r2: {
    codigo: "2",
    titulo: "Migração para plano anual",
    texto: "15–25% de desconto + até 2 meses de bônus. Exceção Enterprise (3.000+): mínimo 40% de margem bruta.",
  },
  r3a: {
    codigo: "3.a",
    titulo: "Up-sell — Anual → Anual (sem isenção de excedentes)",
    texto: "Liberado. Sem nova fidelidade não há bônus de assinatura nem renovação do desconto permanente.",
  },
  r3b: {
    codigo: "3.b",
    titulo: "Up-sell — Novo anual → Anual com isenção de excedentes",
    texto: "Liberado para AM/KAM mediante up-sell com assinatura de nova fidelidade.",
  },
  r3c1: {
    codigo: "3.c.ii.1",
    titulo: "Up-sell — Antigo anual → isenção de até 1 mês de excedentes",
    texto: "Liberado para AM/KAM, mesmas condições do anual novo.",
  },
  r3c2: {
    codigo: "3.c.ii.2",
    titulo: "Up-sell — Antigo anual → isenção de 2+ meses de excedentes",
    texto: "Alçada de Ju/Di, posteriormente indo para os TLs.",
  },
  r4a: { codigo: "4.a", titulo: "Down-sell — Mensal → Mensal", texto: "Liberado." },
  r4b: { codigo: "4.b", titulo: "Down-sell — Mensal → Anual", texto: "Liberado, demanda assinatura de novo contrato pela fidelidade." },
  r4c: { codigo: "4.c", titulo: "Down-sell — Anual → Anual", texto: "Liberado mediante assinatura de nova fidelidade. Não deveria haver bônus de assinatura." },
  r4d: {
    codigo: "4.d",
    titulo: "Down-sell — Anual → Mensal",
    texto: "Não fazemos. Exceção de anti-churn com alçada N3 AM (Ju)/KAM (Adilson).",
  },
  r5a: { codigo: "5.a", titulo: "Isenção de cobrança — motivo técnico", texto: "Usar para problemas técnicos/integração/experiência/erros Lastro." },
  r5b: { codigo: "5.b", titulo: "Isenção de cobrança — motivo financeiro", texto: "Não deveria ser usado por motivos financeiros do cliente, concorrência, pricing etc." },
  r5c: { codigo: "5.c", titulo: "Isenção de cobrança — inadimplente ou fatura atual", texto: "Alçada N3 AM (Ju)/KAM (Adilson)." },
  r5d: { codigo: "5.d", titulo: "Isenção de cobrança — adimplente e fatura futura", texto: "Liberado." },
} as const;

export const ULTIMA_ATUALIZACAO_POLITICA = "22/07/2026";
