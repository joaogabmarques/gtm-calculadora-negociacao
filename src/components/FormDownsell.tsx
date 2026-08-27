import { useState } from "react";
import { Field, GhostButton, PrimaryButton, RadioPills } from "./FormPrimitives";
import type { InputDownsell } from "../lib/engine";
import type { Resposta } from "./ResultCard";

export function FormDownsell({
  onSubmit,
  onBack,
}: {
  onSubmit: (v: InputDownsell, respostas: Resposta[]) => void;
  onBack: () => void;
}) {
  const [de, setDe] = useState<"mensal" | "anual">("anual");
  const [para, setPara] = useState<"mensal" | "anual">("mensal");
  const [antiChurn, setAntiChurn] = useState<"sim" | "nao">("nao");
  const [dariaBonus, setDariaBonus] = useState<"sim" | "nao">("nao");

  const precisaAntiChurn = de === "anual" && para === "mensal";
  const anualParaAnual = de === "anual" && para === "anual";

  return (
    <div className="space-y-5">
      <Field label="De qual plano">
        <RadioPills
          value={de}
          onChange={setDe}
          options={[
            { value: "mensal", label: "Mensal" },
            { value: "anual", label: "Anual" },
          ]}
        />
      </Field>

      <Field label="Para qual plano">
        <RadioPills
          value={para}
          onChange={setPara}
          options={[
            { value: "mensal", label: "Mensal" },
            { value: "anual", label: "Anual" },
          ]}
        />
      </Field>

      {anualParaAnual && (
        <Field label="A proposta inclui bônus de assinatura?">
          <RadioPills
            value={dariaBonus}
            onChange={setDariaBonus}
            options={[
              { value: "nao", label: "Não" },
              { value: "sim", label: "Sim" },
            ]}
          />
        </Field>
      )}

      {precisaAntiChurn && (
        <Field label="É um caso de anti-churn (risco real de cancelamento)?">
          <RadioPills
            value={antiChurn}
            onChange={setAntiChurn}
            options={[
              { value: "nao", label: "Não" },
              { value: "sim", label: "Sim" },
            ]}
          />
        </Field>
      )}

      <div className="flex gap-3 pt-2">
        <PrimaryButton
          onClick={() => {
            const respostas: Resposta[] = [
              { label: "Situação", valor: "Down-sell" },
              { label: "De", valor: de === "mensal" ? "Mensal" : "Anual" },
              { label: "Para", valor: para === "mensal" ? "Mensal" : "Anual" },
            ];
            if (anualParaAnual) respostas.push({ label: "Inclui bônus de assinatura", valor: dariaBonus === "sim" ? "Sim" : "Não" });
            if (precisaAntiChurn) respostas.push({ label: "Caso de anti-churn", valor: antiChurn === "sim" ? "Sim" : "Não" });
            onSubmit({ de, para, antiChurn: antiChurn === "sim", dariaBonusAssinatura: dariaBonus === "sim" }, respostas);
          }}
        >
          Avaliar
        </PrimaryButton>
        <GhostButton onClick={onBack}>Voltar</GhostButton>
      </div>
    </div>
  );
}
