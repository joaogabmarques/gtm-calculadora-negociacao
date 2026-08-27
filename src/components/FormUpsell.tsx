import { useState } from "react";
import { Field, GhostButton, NumberInput, PrimaryButton, RadioPills } from "./FormPrimitives";
import type { Funcao, InputUpsell, TratamentoExcedentes } from "../lib/engine";
import type { Resposta } from "./ResultCard";

const LABEL_TRATAMENTO: Record<TratamentoExcedentes, string> = {
  cobranca_normal: "Cobrar normalmente",
  bonus_incentivo: "Dar bônus como incentivo",
  isencao_mes: "Isentar excedentes do mês",
};

export function FormUpsell({
  onSubmit,
  onBack,
}: {
  onSubmit: (v: InputUpsell, respostas: Resposta[]) => void;
  onBack: () => void;
}) {
  const [funcao, setFuncao] = useState<Funcao>("am");
  const [tipoContratoAtual, setTipoContratoAtual] = useState<"anual_novo" | "anual_antigo">("anual_novo");
  const [tratamento, setTratamento] = useState<TratamentoExcedentes>("cobranca_normal");
  const [mesesExcedentes, setMesesExcedentes] = useState<number | "">(1);
  const [assinaNovaFidelidade, setAssinaNovaFidelidade] = useState<"sim" | "nao">("sim");
  const [clienteJaTeveBonus, setClienteJaTeveBonus] = useState<"sim" | "nao">("nao");
  const [primeiroEstouro, setPrimeiroEstouro] = useState<"sim" | "nao">("sim");
  const [clienteAtritado, setClienteAtritado] = useState<"sim" | "nao">("sim");

  const envolveBeneficio = tratamento !== "cobranca_normal";
  const podeEnviar = !envolveBeneficio || tipoContratoAtual !== "anual_antigo" || mesesExcedentes !== "";

  return (
    <div className="space-y-5">
      <Field label="Sua função">
        <RadioPills
          value={funcao}
          onChange={setFuncao}
          options={[
            { value: "am", label: "AM" },
            { value: "kam", label: "KAM" },
          ]}
        />
      </Field>

      <Field label="Tipo de contrato anual atual do cliente">
        <RadioPills
          value={tipoContratoAtual}
          onChange={setTipoContratoAtual}
          options={[
            { value: "anual_novo", label: "Anual novo" },
            { value: "anual_antigo", label: "Anual antigo" },
          ]}
        />
      </Field>

      <Field label="Como pretende tratar os excedentes?" hint="As três abordagens previstas na política (regra 3.b.ii).">
        <RadioPills
          value={tratamento}
          onChange={setTratamento}
          options={[
            { value: "cobranca_normal", label: "Cobrar normalmente" },
            { value: "bonus_incentivo", label: "Dar bônus como incentivo" },
            { value: "isencao_mes", label: "Isentar excedentes do mês" },
          ]}
        />
      </Field>

      {envolveBeneficio && (
        <>
          {tipoContratoAtual === "anual_antigo" && (
            <Field label="Quantos meses de excedentes acumulados o cliente quer tratar?">
              <div className="w-28">
                <NumberInput value={mesesExcedentes} onChange={setMesesExcedentes} min={1} max={24} />
              </div>
            </Field>
          )}

          <Field label="Vai assinar nova fidelidade como contrapartida do up-sell?">
            <RadioPills
              value={assinaNovaFidelidade}
              onChange={setAssinaNovaFidelidade}
              options={[
                { value: "sim", label: "Sim" },
                { value: "nao", label: "Não" },
              ]}
            />
          </Field>

          {tratamento === "bonus_incentivo" && (
            <Field label="O cliente já recebeu bônus alguma vez?">
              <RadioPills
                value={clienteJaTeveBonus}
                onChange={setClienteJaTeveBonus}
                options={[
                  { value: "nao", label: "Não, nunca teve" },
                  { value: "sim", label: "Sim, já teve" },
                ]}
              />
            </Field>
          )}

          {tratamento === "isencao_mes" && (
            <>
              <Field label="É o primeiro estouro (excedente) desse cliente?">
                <RadioPills
                  value={primeiroEstouro}
                  onChange={setPrimeiroEstouro}
                  options={[
                    { value: "sim", label: "Sim" },
                    { value: "nao", label: "Não" },
                  ]}
                />
              </Field>
              <Field label="O cliente está atritado (insatisfeito/risco de conflito)?">
                <RadioPills
                  value={clienteAtritado}
                  onChange={setClienteAtritado}
                  options={[
                    { value: "sim", label: "Sim" },
                    { value: "nao", label: "Não" },
                  ]}
                />
              </Field>
            </>
          )}
        </>
      )}

      <div className="flex gap-3 pt-2">
        <PrimaryButton
          disabled={!podeEnviar}
          onClick={() => {
            const respostas: Resposta[] = [
              { label: "Situação", valor: "Up-sell" },
              { label: "Sua função", valor: funcao.toUpperCase() },
              { label: "Contrato atual", valor: tipoContratoAtual === "anual_novo" ? "Anual novo" : "Anual antigo" },
              { label: "Tratamento dos excedentes", valor: LABEL_TRATAMENTO[tratamento] },
            ];
            if (envolveBeneficio) {
              if (tipoContratoAtual === "anual_antigo") {
                respostas.push({ label: "Meses de excedentes acumulados", valor: String(mesesExcedentes) });
              }
              respostas.push({ label: "Nova fidelidade como contrapartida", valor: assinaNovaFidelidade === "sim" ? "Sim" : "Não" });
              if (tratamento === "bonus_incentivo") {
                respostas.push({ label: "Cliente já teve bônus", valor: clienteJaTeveBonus === "sim" ? "Sim" : "Não" });
              }
              if (tratamento === "isencao_mes") {
                respostas.push({ label: "Primeiro estouro", valor: primeiroEstouro === "sim" ? "Sim" : "Não" });
                respostas.push({ label: "Cliente atritado", valor: clienteAtritado === "sim" ? "Sim" : "Não" });
              }
            }
            onSubmit(
              {
                funcao,
                tipoContratoAtual,
                tratamentoExcedentes: tratamento,
                mesesExcedentes: mesesExcedentes === "" ? undefined : Number(mesesExcedentes),
                assinaNovaFidelidade: assinaNovaFidelidade === "sim",
                clienteJaTeveBonus: clienteJaTeveBonus === "sim",
                primeiroEstouro: primeiroEstouro === "sim",
                clienteAtritado: clienteAtritado === "sim",
              },
              respostas
            );
          }}
        >
          Avaliar
        </PrimaryButton>
        <GhostButton onClick={onBack}>Voltar</GhostButton>
      </div>
    </div>
  );
}
