import { useState } from "react";
import { Field, GhostButton, PrimaryButton, RadioPills } from "./FormPrimitives";
import type { InputIsencao } from "../lib/engine";
import type { Resposta } from "./ResultCard";

export function FormIsencao({
  onSubmit,
  onBack,
}: {
  onSubmit: (v: InputIsencao, respostas: Resposta[]) => void;
  onBack: () => void;
}) {
  const [motivo, setMotivo] = useState<"tecnico" | "financeiro">("tecnico");
  const [adimplente, setAdimplente] = useState<"sim" | "nao">("sim");
  const [impacto, setImpacto] = useState<"atual" | "futura">("futura");

  return (
    <div className="space-y-5">
      <Field label="Motivo da isenção/retificação">
        <RadioPills
          value={motivo}
          onChange={setMotivo}
          options={[
            { value: "tecnico", label: "Técnico / integração / erro Lastro" },
            { value: "financeiro", label: "Financeiro / concorrência / pricing" },
          ]}
        />
      </Field>

      {motivo === "tecnico" && (
        <>
          <Field label="Cliente está adimplente?">
            <RadioPills
              value={adimplente}
              onChange={setAdimplente}
              options={[
                { value: "sim", label: "Sim" },
                { value: "nao", label: "Não" },
              ]}
            />
          </Field>

          <Field label="O impacto é na fatura...">
            <RadioPills
              value={impacto}
              onChange={setImpacto}
              options={[
                { value: "futura", label: "Futura" },
                { value: "atual", label: "Atual" },
              ]}
            />
          </Field>
        </>
      )}

      <div className="flex gap-3 pt-2">
        <PrimaryButton
          onClick={() => {
            const respostas: Resposta[] = [
              { label: "Situação", valor: "Isenção de cobrança" },
              {
                label: "Motivo",
                valor: motivo === "tecnico" ? "Técnico / integração / erro Lastro" : "Financeiro / concorrência / pricing",
              },
            ];
            if (motivo === "tecnico") {
              respostas.push({ label: "Cliente adimplente", valor: adimplente === "sim" ? "Sim" : "Não" });
              respostas.push({ label: "Impacto na fatura", valor: impacto === "atual" ? "Atual" : "Futura" });
            }
            onSubmit({ motivo, adimplente: adimplente === "sim", impacto }, respostas);
          }}
        >
          Avaliar
        </PrimaryButton>
        <GhostButton onClick={onBack}>Voltar</GhostButton>
      </div>
    </div>
  );
}
