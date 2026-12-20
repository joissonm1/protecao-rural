"use client";
import type * as React from "react";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { PayoutCurve } from "@/components/domain/payout-curve";
import { payoutFormula } from "@/components/domain/payout";
import {
  ApiRequestError,
  useCreateDraft,
  usePublishVersion,
  useSaveDraft,
} from "@/lib/api";
import type { Product, ProductVersion } from "@/types";
import { ImpactCard } from "./impact-card";
import {
  TIER_SEVERITIES,
  formTiers,
  parseForm,
  parseNumber,
  toForm,
  type FormValues,
} from "./product-form-model";
import { SEVERITY_LABEL } from "@/components/domain/severity";
import { UnitInput } from "./unit-input";
import { VersionsCard } from "./versions-card";


type Notice = { tone: "ok" | "err"; text: React.ReactNode } | undefined;

/** Zonas climáticas do INAMET (slide 5 do workshop de 14/11). */
const ZONE = {
  R1: "Noroeste",
  R2: "Nordeste",
  R3: "Centro-Oeste",
  R4: "Centro-Leste",
  R5: "Sudoeste",
  R6: "Centro-Sul",
  R7: "Sudeste",
} as const;

const errorText = (e: unknown) =>
  e instanceof ApiRequestError
    ? `${e.body.message}${e.body.rule ? ` (${e.body.rule})` : ""}`
    : "Não foi possível concluir. Tente de novo.";

/**
 * Formulário do G3. Edita o rascunho (ou mostra a versão em vigor, só de leitura, se não houver rascunho).
 * A fórmula, a curva e o impacto saem dos valores que estão nos campos.
 */
export function ProductEditor({
  product,
  version,
  notice,
  onNotice,
}: {
  product: Product;
  version: ProductVersion;
  notice: Notice;
  onNotice: (n: Notice) => void;
}) {
  const isDraft = version.status === "RASCUNHO";
  const saved = toForm(version.params);
  const [values, setValues] = useState<FormValues>(saved);
  const save = useSaveDraft(product.id);
  const publish = usePublishVersion(product.id);
  const createDraft = useCreateDraft(product.id);

  const { params, errors } = parseForm(values);
  const dirty = (Object.keys(saved) as (keyof FormValues)[]).some(
    (k) => saved[k] !== values[k],
  );
  const busy = save.isPending || publish.isPending || createDraft.isPending;

  const field = (k: keyof FormValues) => ({
    value: values[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues((v) => ({ ...v, [k]: e.target.value })),
  });
  const err = (k: keyof FormValues) => errors[k];

  const t = parseNumber(values.triggerMm);
  const e = parseNumber(values.exitMm);
  const steps = parseNumber(values.curveSteps);
  const excess = values.direction === "EXCESSO";
  const pctMode = values.limitMode === "PCT";
  const tiers = formTiers(values);
  const curveOk =
    t > 0 &&
    e >= 0 &&
    (excess ? e > t : e < t) &&
    (values.curve === "LINEAR" || !errors.curveSteps);

  const onSave = async () => {
    if (!params) return;
    onNotice(undefined);
    try {
      await save.mutateAsync({ v: version.version, params });
      onNotice({ tone: "ok", text: `Rascunho ${version.version} guardado.` });
    } catch (x) {
      onNotice({ tone: "err", text: errorText(x) });
    }
  };

  const onPublish = async () => {
    if (!params) return;
    onNotice(undefined);
    try {
      if (dirty) await save.mutateAsync({ v: version.version, params });
      await publish.mutateAsync(version.version);
      onNotice({
        tone: "ok",
        text: `${version.version} publicada. As apólices emitidas mantêm a versão com que foram vendidas (RN-23).`,
      });
    } catch (x) {
      onNotice({ tone: "err", text: errorText(x) });
    }
  };

  const onCreateDraft = async () => {
    onNotice(undefined);
    try {
      const d = await createDraft.mutateAsync(version.params);
      onNotice({
        tone: "ok",
        text: `Rascunho ${d.version} criado a partir da ${version.version}.`,
      });
    } catch (x) {
      onNotice({ tone: "err", text: errorText(x) });
    }
  };

  return (
    <>
      {isDraft ? (
        <Alert tone="info">
          Está a editar o <strong>rascunho {version.version}</strong>. As
          apólices emitidas mantêm a versão com que foram vendidas (RN-23). Nada
          muda para os clientes até publicar.
        </Alert>
      ) : (
        <Alert tone="info">
          Não há rascunho: a <strong>{version.version}</strong> está em vigor.
          Crie um rascunho para alterar os parâmetros. As apólices emitidas
          mantêm a versão com que foram vendidas (RN-23).
        </Alert>
      )}
      {notice ? <Alert tone={notice.tone}>{notice.text}</Alert> : null}

      <div className="flex flex-wrap items-start gap-4">
        <form
          className="flex min-w-0 flex-[2_1_600px] flex-col gap-4"
          noValidate
          onSubmit={(ev) => {
            ev.preventDefault();
            if (isDraft) void onSave();
          }}
        >
          <fieldset disabled={!isDraft} className="contents">
            <Card className="flex flex-col gap-4 p-[22px]">
              <h2 className="text-section font-bold">
                Esquema do produto · 8 parâmetros do INAMET
              </h2>
              <p className="text-small text-text-2">
                Uma apólice cobre uma cultura, uma região e uma campanha
                (RN-09). Mudar estes campos cria outro produto por configuração,
                sem código novo (RN-86, RN-87).
              </p>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                <Field
                  id="regionName"
                  label="1. Região"
                  error={err("regionName")}
                >
                  <Input {...field("regionName")} />
                </Field>
                <Field
                  id="climateZoneCode"
                  label="Zona climática INAMET"
                  help="de Sousa Afonso et al., 2025"
                >
                  <Select {...field("climateZoneCode")}>
                    {(["R1", "R2", "R3", "R4", "R5", "R6", "R7"] as const).map(
                      (z) => (
                        <option key={z} value={z}>
                          {z} · {ZONE[z]}
                        </option>
                      ),
                    )}
                  </Select>
                </Field>
                <Field id="crop" label="2. Cultura" error={err("crop")}>
                  <Input {...field("crop")} />
                </Field>
                <Field
                  id="agriculturalCalendar"
                  label="3. Calendário agrícola"
                  error={err("agriculturalCalendar")}
                >
                  <Input
                    placeholder="Out–Mai"
                    {...field("agriculturalCalendar")}
                  />
                </Field>
                <Field
                  id="cycleDurationDays"
                  label="4. Duração do ciclo"
                  error={err("cycleDurationDays")}
                >
                  <UnitInput
                    unit="dias"
                    inputMode="numeric"
                    {...field("cycleDurationDays")}
                  />
                </Field>
                <Field
                  id="phenologicalPhases"
                  label="5. Fases fenológicas"
                  help="Separadas por vírgulas"
                  error={err("phenologicalPhases")}
                >
                  <Input {...field("phenologicalPhases")} />
                </Field>
                <Field
                  id="climateRisk"
                  label="6. Risco climático"
                  error={err("climateRisk")}
                >
                  <Input {...field("climateRisk")} />
                </Field>
                <Field
                  id="relevantIndex"
                  label="7. Índice relevante"
                  error={err("relevantIndex")}
                >
                  <Input {...field("relevantIndex")} />
                </Field>
                <Field
                  id="mostSensitivePhase"
                  label="8. Fase mais sensível"
                  error={err("mostSensitivePhase")}
                >
                  <Input {...field("mostSensitivePhase")} />
                </Field>
                <Field
                  id="direction"
                  label="Direcção do risco"
                  help="A cultura define o risco (D-005)"
                >
                  <Select {...field("direction")}>
                    <option value="SECA">Seca ↓ · paga abaixo de T</option>
                    <option value="EXCESSO">Excesso ↑ · paga acima de T</option>
                  </Select>
                </Field>
                <Field
                  id="settlementModel"
                  label="Modelo de liquidação"
                  help="No piloto só o paramétrico automático"
                >
                  <Select {...field("settlementModel")}>
                    <option value="PARAMETRIC_AUTOMATIC">
                      Paramétrico automático
                    </option>
                    <option value="HYBRID_REMOTE_SENSING" disabled>
                      Híbrido com satélite (plano de evolução)
                    </option>
                    <option value="TRADITIONAL_INDEMNITY" disabled>
                      Indemnização tradicional (plano de evolução)
                    </option>
                  </Select>
                </Field>
                <Field
                  id="earlyPayout"
                  label="Adiantamento garantido"
                  help="Paga a parte já certa a meio da época (RN-95)"
                >
                  <Select {...field("earlyPayout")}>
                    <option value="SIM">Ligado</option>
                    <option value="NAO">Desligado</option>
                  </Select>
                </Field>
              </div>
            </Card>

            <Card className="flex flex-col gap-4 p-[22px]">
              <h2 className="text-section font-bold">Cobertura e indicador</h2>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                <Field
                  id="windowStart"
                  label="Início da janela"
                  error={err("windowStart")}
                >
                  <Input
                    inputMode="numeric"
                    placeholder="DD/MM"
                    className="tabular"
                    {...field("windowStart")}
                  />
                </Field>
                <Field
                  id="windowEnd"
                  label="Fim da janela"
                  error={err("windowEnd")}
                >
                  <Input
                    inputMode="numeric"
                    placeholder="DD/MM"
                    className="tabular"
                    {...field("windowEnd")}
                  />
                </Field>
                <Field
                  id="primarySource"
                  label="Fonte que decide"
                  help="Fonte combinada nacional (RN-35)"
                  error={err("primarySource")}
                >
                  <Input {...field("primarySource")} />
                </Field>
                <Field
                  id="confirmationSource"
                  label="Fonte de confirmação"
                  error={err("confirmationSource")}
                >
                  <Input {...field("confirmationSource")} />
                </Field>
              </div>
            </Card>

            <Card className="flex flex-col gap-4 p-[22px]">
              <h2 className="text-section font-bold">
                Limiares e indemnização
              </h2>
              <Field
                id="limitMode"
                label="Como se definem os limiares"
                help="Anexo A.5: em % da normal, cada lavra usa a normal da sua estação de referência"
              >
                <Select {...field("limitMode")}>
                  <option value="PCT">Em % da chuva normal da estação (Anexo A.5)</option>
                  <option value="MM">Em mm, iguais para toda a região</option>
                </Select>
              </Field>
              {pctMode ? (
                <>
                  <table className="w-full border-collapse text-sm tabular">
                    <caption className="pb-2 text-left text-small text-text-2">
                      Escalões: {excess ? "chuva acima do limite" : "chuva abaixo do limite"} paga a percentagem do capital. Os limites são
                      estritos: chover exactamente o limite ainda não paga.
                    </caption>
                    <thead>
                      <tr className="text-left text-caption text-text-2 uppercase">
                        <th scope="col" className="border-b border-border px-2 py-2">Nível</th>
                        <th scope="col" className="border-b border-border px-2 py-2">Limite (% da normal)</th>
                        <th scope="col" className="border-b border-border px-2 py-2">Paga (% do capital)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {([1, 2, 3] as const).map((i) => (
                        <tr key={i}>
                          <th scope="row" className="border-b border-border-subtle px-2 py-2 text-left font-semibold">
                            {SEVERITY_LABEL[TIER_SEVERITIES[i - 1]]}
                          </th>
                          <td className="border-b border-border-subtle px-2 py-2">
                            <Field id={`tier${i}Limit`} label={`Limite do nível ${i}`} labelClassName="sr-only" error={err(`tier${i}Limit`)}>
                              <UnitInput unit="%" inputMode="decimal" {...field(`tier${i}Limit`)} />
                            </Field>
                          </td>
                          <td className="border-b border-border-subtle px-2 py-2">
                            <Field id={`tier${i}Pay`} label={`Pagamento do nível ${i}`} labelClassName="sr-only" error={err(`tier${i}Pay`)}>
                              <UnitInput unit="%" inputMode="decimal" {...field(`tier${i}Pay`)} />
                            </Field>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="tabular rounded-control bg-bg px-4 py-3.5 text-sm">
                    I = chuva da janela ÷ normal da estação × 100.{" "}
                    {tiers
                      .filter((t) => t.limitPct > 0 && t.payoutPct > 0)
                      .map((t) => `I ${excess ? ">" : "<"} ${String(t.limitPct).replace(".", ",")}% → ${String(t.payoutPct).replace(".", ",")}%`)
                      .join(" · ")}
                  </p>
                </>
              ) : (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                <Field
                  id="triggerMm"
                  label="Limiar de activação (T)"
                  help={
                    excess
                      ? "Acima disto começa a pagar"
                      : "Abaixo disto começa a pagar"
                  }
                  error={err("triggerMm")}
                >
                  <UnitInput
                    unit="mm"
                    inputMode="decimal"
                    {...field("triggerMm")}
                  />
                </Field>
                <Field
                  id="exitMm"
                  label="Limiar de saída (E)"
                  help={
                    excess ? "Acima disto paga 100%" : "Abaixo disto paga 100%"
                  }
                  error={err("exitMm")}
                >
                  <UnitInput
                    unit="mm"
                    inputMode="decimal"
                    {...field("exitMm")}
                  />
                </Field>
                <Field id="curve" label="Curva">
                  <Select {...field("curve")}>
                    <option value="LINEAR">Linear entre T e E</option>
                    <option value="ESCALOES">Escalões</option>
                  </Select>
                </Field>
                {values.curve === "ESCALOES" ? (
                  <Field
                    id="curveSteps"
                    label="Número de escalões"
                    help="Parâmetro da versão · curva ilustrativa"
                    error={err("curveSteps")}
                  >
                    <Input inputMode="numeric" {...field("curveSteps")} />
                  </Field>
                ) : null}
              </div>
              )}
              {pctMode ? null : curveOk ? (
                <>
                  <p className="tabular rounded-control bg-bg px-4 py-3.5 text-sm">
                    {payoutFormula(t, e, values.curve, steps)}
                  </p>
                  <div>
                    <p className="mb-1.5 text-sm font-semibold">
                      Pré-visualização da curva
                    </p>
                    <PayoutCurve
                      triggerMm={t}
                      exitMm={e}
                      curve={values.curve}
                      steps={steps}
                    />
                  </div>
                </>
              ) : (
                <p className="rounded-control bg-bg px-4 py-3.5 text-sm text-text-2">
                  Corrija T e E para ver a fórmula e a curva.
                </p>
              )}
            </Card>

            <Card className="flex flex-col gap-4 p-[22px]">
              <h2 className="text-section font-bold">Preço e subscrição</h2>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
                <Field
                  id="capitalMin"
                  label="Capital mínimo"
                  error={err("capitalMin")}
                >
                  <UnitInput
                    unit="Kz"
                    inputMode="numeric"
                    {...field("capitalMin")}
                  />
                </Field>
                <Field
                  id="capitalMax"
                  label="Capital máximo"
                  help="Pendente: limites da NOSSA"
                  error={err("capitalMax")}
                >
                  <UnitInput
                    unit="Kz"
                    inputMode="numeric"
                    {...field("capitalMax")}
                  />
                </Field>
                <Field
                  id="ratePct"
                  label="Taxa comercial"
                  help="Backtest 1981–2024 + carregamento"
                  error={err("ratePct")}
                >
                  <UnitInput
                    unit="%"
                    inputMode="decimal"
                    {...field("ratePct")}
                  />
                </Field>
                <Field
                  id="subsidyPct"
                  label="Subsídio do patrocinador"
                  error={err("subsidyPct")}
                >
                  <UnitInput
                    unit="%"
                    inputMode="decimal"
                    {...field("subsidyPct")}
                  />
                </Field>
                <Field
                  id="subscriptionOpen"
                  label="Abertura da subscrição"
                  error={err("subscriptionOpen")}
                >
                  <Input
                    inputMode="numeric"
                    placeholder="DD/MM"
                    className="tabular"
                    {...field("subscriptionOpen")}
                  />
                </Field>
                <Field
                  id="subscriptionClose"
                  label="Fecho da subscrição"
                  error={err("subscriptionClose")}
                >
                  <Input
                    inputMode="numeric"
                    placeholder="DD/MM"
                    className="tabular"
                    {...field("subscriptionClose")}
                  />
                </Field>
              </div>
              <Field
                id="maxRatePct"
                label="Taxa máxima"
                error={err("maxRatePct")}
              >
                <UnitInput
                  unit="%"
                  inputMode="decimal"
                  {...field("maxRatePct")}
                />
              </Field>
            </Card>
          </fieldset>

          <div className="flex flex-wrap justify-end gap-2.5">
            {isDraft ? (
              <>
                <Button
                  type="button"
                  variant="tertiary"
                  disabled={!dirty || busy}
                  onClick={() => setValues(saved)}
                >
                  Descartar alterações
                </Button>
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={!dirty || !params || busy}
                >
                  Guardar rascunho
                </Button>
                <Button
                  type="button"
                  disabled={!params || busy}
                  onClick={onPublish}
                >
                  Publicar {version.version}
                </Button>
              </>
            ) : (
              <Button type="button" disabled={busy} onClick={onCreateDraft}>
                Criar rascunho
              </Button>
            )}
          </div>
        </form>

        <aside
          className="flex min-w-0 flex-[1_1_300px] flex-col gap-4"
          aria-label="Versões e impacto"
        >
          <VersionsCard versions={product.versions} />
          <ImpactCard
            backtest={product.backtest}
            triggerMm={pctMode ? 0 : t}
            capital={parseNumber(values.capitalMax)}
            ratePct={parseNumber(values.ratePct)}
          />
        </aside>
      </div>
    </>
  );
}
