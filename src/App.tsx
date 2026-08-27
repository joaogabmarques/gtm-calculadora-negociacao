import { useState } from "react";
import { SituacaoSelector } from "./components/SituacaoSelector";
import { FormMigracaoAnual } from "./components/FormMigracaoAnual";
import { FormUpsell } from "./components/FormUpsell";
import { FormDownsell } from "./components/FormDownsell";
import { FormIsencao } from "./components/FormIsencao";
import { ResultCard, type Resposta } from "./components/ResultCard";
import { GhostButton } from "./components/FormPrimitives";
import { encerrarSessao, LoginGate, obterSessao, type Sessao } from "./components/LoginGate";
import {
  avaliarDownsell,
  avaliarIsencao,
  avaliarMensalDesconto,
  avaliarMigracaoAnual,
  avaliarUpsell,
  type Situacao,
  type Veredito,
} from "./lib/engine";
import { ULTIMA_ATUALIZACAO_POLITICA } from "./data/policy";

function App() {
  const [sessao, setSessao] = useState<Sessao | null>(() => obterSessao());
  const [situacao, setSituacao] = useState<Situacao | null>(null);
  const [veredito, setVeredito] = useState<Veredito | null>(null);
  const [respostas, setRespostas] = useState<Resposta[]>([]);

  if (!sessao) {
    return <LoginGate onLogin={setSessao} />;
  }

  function reset() {
    setSituacao(null);
    setVeredito(null);
    setRespostas([]);
  }

  function voltarParaFormulario() {
    setVeredito(null);
  }

  function sair() {
    encerrarSessao();
    setSessao(null);
    reset();
  }

  function avaliar(v: Veredito, r: Resposta[]) {
    setRespostas(r);
    setVeredito(v);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b" style={{ borderColor: "var(--border-default)", background: "var(--bg-elevated)" }}>
        <div className="mx-auto max-w-3xl px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/logo-lastro.png" alt="Lastro" className="h-7" />
            <div className="hidden sm:block h-8 w-px" style={{ background: "var(--border-default)" }} />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--color-brand-primary)" }}>
                Account Management
              </p>
              <h1 className="text-base font-bold leading-tight" style={{ fontFamily: "var(--font-display)", color: "var(--text-strong)" }}>
                Calculadora de Negociação Comercial
              </h1>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs" style={{ color: "var(--text-weak)" }}>
              {sessao.email}
            </p>
            <button onClick={sair} className="text-xs font-medium underline" style={{ color: "var(--color-brand-primary)" }}>
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <div
          className="rounded-2xl border p-6 sm:p-8"
          style={{ background: "var(--bg-elevated)", borderColor: "var(--border-default)", borderRadius: "var(--radius-xl)" }}
        >
          {!situacao && <SituacaoSelector onSelect={setSituacao} />}

          {situacao && !veredito && (
            <div className="space-y-5">
              {situacao === "mensal_desconto" && (
                <div className="space-y-5">
                  <p className="text-sm" style={{ color: "var(--text-medium)" }}>
                    Não há dados adicionais a informar: a política não permite desconto em plano mensal em nenhuma
                    condição, então essa situação sempre resulta em escalonamento.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() =>
                        avaliar(avaliarMensalDesconto(), [{ label: "Situação", valor: "Desconto em plano mensal" }])
                      }
                      className="rounded-md px-5 py-2.5 text-sm font-semibold"
                      style={{ background: "var(--color-brand-primary)", color: "#fff", borderRadius: "var(--radius-md)" }}
                    >
                      Avaliar
                    </button>
                    <GhostButton onClick={reset}>Voltar</GhostButton>
                  </div>
                </div>
              )}

              {situacao === "migracao_anual" && (
                <FormMigracaoAnual onSubmit={(v, r) => avaliar(avaliarMigracaoAnual(v), r)} onBack={reset} />
              )}

              {situacao === "upsell" && <FormUpsell onSubmit={(v, r) => avaliar(avaliarUpsell(v), r)} onBack={reset} />}

              {situacao === "downsell" && <FormDownsell onSubmit={(v, r) => avaliar(avaliarDownsell(v), r)} onBack={reset} />}

              {situacao === "isencao" && <FormIsencao onSubmit={(v, r) => avaliar(avaliarIsencao(v), r)} onBack={reset} />}
            </div>
          )}

          {veredito && (
            <div className="space-y-4">
              <button onClick={voltarParaFormulario} className="text-sm font-medium" style={{ color: "var(--color-brand-primary)" }}>
                ← Ajustar respostas
              </button>
              <ResultCard veredito={veredito} respostas={respostas} onReset={reset} />
            </div>
          )}
        </div>

        <p className="text-center text-xs mt-6" style={{ color: "var(--text-weak)" }}>
          Baseado na política de negociação comercial (última atualização: {ULTIMA_ATUALIZACAO_POLITICA}). Em caso de
          dúvida, confirme com o time de RevOps/Comercial.
        </p>
      </main>
    </div>
  );
}

export default App;
