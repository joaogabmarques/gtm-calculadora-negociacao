import { useState } from "react";
import type { Veredito } from "../lib/engine";

export type Resposta = { label: string; valor: string };

function StatusBadge({ v }: { v: Veredito }) {
  if (v.liberado) {
    return (
      <span
        className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold"
        style={{ background: "var(--status-success-bg)", color: "var(--status-success)" }}
      >
        <span className="h-2 w-2 rounded-full" style={{ background: "var(--status-success)" }} />
        Você pode oferecer isso
      </span>
    );
  }
  if (v.bloqueadoTotal) {
    return (
      <span
        className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold"
        style={{ background: "var(--status-danger-bg)", color: "var(--status-danger)" }}
      >
        <span className="h-2 w-2 rounded-full" style={{ background: "var(--status-danger)" }} />
        Não pode oferecer — sem alçada que libere
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold"
      style={{ background: "var(--status-warning-bg)", color: "var(--status-warning)" }}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: "var(--status-warning)" }} />
      Não pode oferecer — escale
    </span>
  );
}

export function ResultCard({
  veredito,
  respostas,
  onReset,
}: {
  veredito: Veredito;
  respostas: Resposta[];
  onReset: () => void;
}) {
  const [copiado, setCopiado] = useState(false);

  const resumoParaCopiar = [
    "Simulação — Calculadora de Negociação Comercial",
    "",
    "O que foi informado:",
    ...respostas.map((r) => `- ${r.label}: ${r.valor}`),
    "",
    `Veredito: ${veredito.liberado ? "Pode oferecer" : veredito.bloqueadoTotal ? "Não pode oferecer (sem alçada que libere)" : "Não pode oferecer — escalar"}`,
    `Regra aplicada: ${veredito.regraCodigo} — ${veredito.regra}`,
    veredito.alcada?.length ? `Escalar para: ${veredito.alcada.join(", ")}` : undefined,
    `Motivo: ${veredito.resumo}`,
    veredito.observacoes?.length ? `Observações: ${veredito.observacoes.join(" | ")}` : undefined,
  ]
    .filter((l): l is string => l !== undefined)
    .join("\n");

  async function copiar() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(resumoParaCopiar);
      } else {
        // Fallback para contexto sem Clipboard API (ex.: http interno)
        const ta = document.createElement("textarea");
        ta.value = resumoParaCopiar;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // silencioso — ambiente pode não ter permissão de clipboard
    }
  }

  return (
    <div
      className="rounded-2xl border p-6 sm:p-8 space-y-5"
      style={{ background: "var(--bg-elevated)", borderColor: "var(--border-default)", borderRadius: "var(--radius-xl)" }}
    >
      <StatusBadge v={veredito} />

      {respostas.length > 0 && (
        <div
          className="rounded-lg border px-4 py-3"
          style={{ borderColor: "var(--border-default)", background: "var(--bg-surface)", borderRadius: "var(--radius-md)" }}
        >
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "var(--text-weak)" }}>
            O que você informou
          </p>
          <dl className="space-y-1.5">
            {respostas.map((r) => (
              <div key={r.label} className="flex justify-between gap-4 text-sm">
                <dt style={{ color: "var(--text-medium)" }}>{r.label}</dt>
                <dd className="font-medium text-right" style={{ color: "var(--text-strong)" }}>
                  {r.valor}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-weak)" }}>
          Regra {veredito.regraCodigo}
        </p>
        <h3 className="mt-1 text-lg font-semibold" style={{ fontFamily: "var(--font-display)", color: "var(--text-strong)" }}>
          {veredito.regra}
        </h3>
      </div>

      <p className="text-base leading-relaxed" style={{ color: "var(--text-medium)" }}>
        {veredito.resumo}
      </p>

      {veredito.alcada && veredito.alcada.length > 0 && (
        <div className="rounded-lg p-4" style={{ background: "var(--color-brand-subtle-bg)" }}>
          <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "var(--color-brand-primary)" }}>
            Escalar para
          </p>
          <p className="text-sm font-medium" style={{ color: "var(--text-strong)" }}>
            {veredito.alcada.join(" · ")}
          </p>
        </div>
      )}

      {veredito.observacoes && veredito.observacoes.length > 0 && (
        <ul className="space-y-2">
          {veredito.observacoes.map((obs, i) => (
            <li key={i} className="text-sm flex gap-2" style={{ color: "var(--text-medium)" }}>
              <span aria-hidden style={{ color: "var(--color-brand-primary)" }}>
                •
              </span>
              <span>{obs}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          onClick={copiar}
          className="rounded-md px-4 py-2 text-sm font-semibold transition"
          style={{
            background: copiado ? "var(--status-success)" : "var(--color-brand-primary)",
            color: "#fff",
            borderRadius: "var(--radius-md)",
          }}
        >
          {copiado ? "Copiado ✓" : "Copiar resumo para escalar"}
        </button>
        <button
          onClick={onReset}
          className="rounded-md px-4 py-2 text-sm font-semibold border transition"
          style={{ borderColor: "var(--border-default)", color: "var(--text-strong)", borderRadius: "var(--radius-md)" }}
        >
          Nova simulação
        </button>
      </div>
    </div>
  );
}
