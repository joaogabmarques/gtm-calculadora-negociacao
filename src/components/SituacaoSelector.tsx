import type { Situacao } from "../lib/engine";

const OPCOES: { id: Situacao; titulo: string; descricao: string }[] = [
  { id: "mensal_desconto", titulo: "Desconto em plano mensal", descricao: "Cliente no mensal pedindo desconto sem migrar para anual." },
  { id: "migracao_anual", titulo: "Migração / renovação anual", descricao: "Migrar para anual ou renovar com desconto e bônus." },
  { id: "upsell", titulo: "Up-sell", descricao: "Trocar para plano maior, com ou sem isenção de excedentes." },
  { id: "downsell", titulo: "Down-sell", descricao: "Trocar para plano menor ou de anual para mensal." },
  { id: "isencao", titulo: "Isenção de cobrança", descricao: "Isentar ou retificar valores de uma fatura." },
];

export function SituacaoSelector({ onSelect }: { onSelect: (s: Situacao) => void }) {
  return (
    <div>
      <h2 className="text-base font-semibold mb-4" style={{ fontFamily: "var(--font-display)", color: "var(--text-strong)" }}>
        Qual é a situação?
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {OPCOES.map((op) => (
          <button
            key={op.id}
            onClick={() => onSelect(op.id)}
            className="text-left rounded-xl border p-4 transition hover:shadow-md"
            style={{ borderColor: "var(--border-default)", background: "var(--bg-elevated)", borderRadius: "var(--radius-lg)" }}
          >
            <p className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--text-strong)" }}>
              {op.titulo}
            </p>
            <p className="text-sm mt-1" style={{ color: "var(--text-medium)" }}>
              {op.descricao}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
