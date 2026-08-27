import { useState } from "react";
import { getPlano, PLANOS } from "../data/pricing";
import { Field, GhostButton, NumberInput, PrimaryButton } from "./FormPrimitives";
import type { InputMigracaoAnual } from "../lib/engine";
import type { Resposta } from "./ResultCard";

function fmtBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function FormMigracaoAnual({
  onSubmit,
  onBack,
}: {
  onSubmit: (v: InputMigracaoAnual, respostas: Resposta[]) => void;
  onBack: () => void;
}) {
  const [planoPropostoId, setPlanoPropostoId] = useState("");
  const [descontoPct, setDescontoPct] = useState<number | "">(15);
  const [bonusMeses, setBonusMeses] = useState<number | "">(0);
  const [atendimentos, setAtendimentos] = useState<number | "">("");

  const plano = planoPropostoId ? getPlano(planoPropostoId) : undefined;
  const podeEnviar = plano !== undefined && descontoPct !== "" && bonusMeses !== "" && atendimentos !== "";

  // Preview de preço: usa a tabela quando o % é um degrau tabelado com valor; senão estima do preço cheio.
  let preview: string | null = null;
  if (plano && descontoPct !== "") {
    const pct = Number(descontoPct);
    const celula = pct === 15 || pct === 20 || pct === 25 ? plano.descontosAnuais[pct] : undefined;
    if (celula?.valorMensal != null) {
      preview = `${fmtBRL(celula.valorMensal)}/mês · ${fmtBRL(celula.valorMensal * 12)}/ano (valor tabelado)`;
    } else if (celula?.consultar) {
      preview = `Combinação marcada como "Consultar" na tabela — estimativa: ${fmtBRL(
        plano.valorMensalCheio * (1 - pct / 100)
      )}/mês`;
    } else if (pct > 0 && pct < 100) {
      preview = `${fmtBRL(plano.valorMensalCheio * (1 - pct / 100))}/mês (estimado — ${pct}% não é degrau tabelado)`;
    }
  }

  return (
    <div className="space-y-5">
      <Field label="Plano anual proposto">
        <select
          value={planoPropostoId}
          onChange={(e) => setPlanoPropostoId(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm outline-none"
          style={{
            borderColor: "var(--border-default)",
            borderRadius: "var(--radius-md)",
            background: "var(--bg-elevated)",
            color: "var(--text-strong)",
          }}
        >
          <option value="" disabled>
            Selecione o plano
          </option>
          {PLANOS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome} — até {p.atendimentos.toLocaleString("pt-BR")} atend./mês ({fmtBRL(p.valorMensalCheio)} cheio)
            </option>
          ))}
        </select>
      </Field>

      <Field label="Média de atendimentos/mês do cliente" hint="Usado para identificar Enterprise (3.000+) e calcular a margem bruta.">
        <NumberInput value={atendimentos} onChange={setAtendimentos} min={0} placeholder="Ex.: 3200" />
      </Field>

      <Field label="Desconto proposto" hint="Faixa padrão da política: 15% a 25%. Degraus tabelados: 15 / 20 / 25.">
        <div className="flex items-center gap-2">
          <div className="w-28">
            <NumberInput value={descontoPct} onChange={setDescontoPct} min={0} max={100} suffix="%" />
          </div>
          {[15, 20, 25].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setDescontoPct(p)}
              className="rounded-full px-3 py-1 text-xs font-medium border"
              style={{
                borderColor: descontoPct === p ? "var(--color-brand-primary)" : "var(--border-default)",
                color: descontoPct === p ? "var(--color-brand-primary)" : "var(--text-medium)",
                background: "var(--bg-elevated)",
              }}
            >
              {p}%
            </button>
          ))}
        </div>
      </Field>

      {preview && (
        <p
          className="text-sm rounded-lg px-4 py-3"
          style={{ background: "var(--color-brand-subtle-bg)", color: "var(--color-brand-primary)" }}
        >
          {preview}
        </p>
      )}

      <Field label="Bônus proposto (meses)" hint="Máximo padrão da política: 2 meses.">
        <div className="w-28">
          <NumberInput value={bonusMeses} onChange={setBonusMeses} min={0} max={12} />
        </div>
      </Field>

      <div className="flex gap-3 pt-2">
        <PrimaryButton
          disabled={!podeEnviar}
          onClick={() =>
            onSubmit(
              {
                planoPropostoId,
                descontoPct: Number(descontoPct),
                bonusMeses: Number(bonusMeses),
                atendimentosMediosMes: Number(atendimentos),
              },
              [
                { label: "Situação", valor: "Migração/renovação anual" },
                { label: "Plano proposto", valor: plano?.nome ?? planoPropostoId },
                { label: "Média de atendimentos/mês", valor: Number(atendimentos).toLocaleString("pt-BR") },
                { label: "Desconto proposto", valor: `${descontoPct}%` },
                { label: "Bônus proposto", valor: `${bonusMeses} ${Number(bonusMeses) === 1 ? "mês" : "meses"}` },
              ]
            )
          }
        >
          Avaliar
        </PrimaryButton>
        <GhostButton onClick={onBack}>Voltar</GhostButton>
      </div>
    </div>
  );
}
