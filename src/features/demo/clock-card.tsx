"use client";
import { useState } from "react";
import { Clock } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useSetDemoClock } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { currentSeason, seasonStartYear } from "@/lib/season";

/** Datas da campanha corrente: início da subscrição e o dia a seguir ao fim da janela. */
const START_YEAR = seasonStartYear(currentSeason());
const DEMO_START_DATE = `${START_YEAR}-10-01T09:30:00Z`;
const DEMO_EVAL_DATE = `${START_YEAR + 1}-04-01T09:30:00Z`;
import { useDemoClockStore } from "@/stores/demo-clock";
import { parseDayMonthYear } from "./parse-date";

/** G9 · Relógio do sistema. A data vem do store Zustand (o mesmo da DemoBand) e é actualizada pela resposta da API. */
export function ClockCard() {
  const { simulated, real } = useDemoClockStore();
  const setClock = useSetDemoClock();
  const [text, setText] = useState(formatDate(DEMO_START_DATE));
  const [error, setError] = useState<string>();

  const fix = () => {
    const date = parseDayMonthYear(text);
    if (!date) return setError("Use o formato DD/MM/AAAA (ex.: 01/10/2018).");
    setError(undefined);
    setClock.mutate({ date });
  };
  const goEval = () => setClock.mutate({ date: DEMO_EVAL_DATE.slice(0, 10) });

  return (
    <Card className="flex flex-[1_1_320px] flex-col gap-3.5 p-[22px]" aria-label="Relógio">
      <h2 className="flex items-center gap-2 text-section font-bold">
        <Clock className="size-5 text-primary" aria-hidden /> Relógio do sistema
      </h2>
      <p className="tabular font-display text-[34px] font-extrabold text-primary" aria-live="polite">
        {formatDate(simulated)}
      </p>
      <p className="text-small text-text-2">Data da demonstração · real: {formatDate(real)}</p>
      <Field id="dt" label="Fixar data" error={error}>
        <div className="flex gap-2">
          <Input
            className="tabular"
            value={text}
            inputMode="numeric"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fix()}
          />
          <Button variant="secondary" onClick={fix} disabled={setClock.isPending}>
            Fixar
          </Button>
        </div>
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => setClock.mutate({ advance: "DECADA" })} disabled={setClock.isPending}>
          +1 década
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setClock.mutate({ advance: "MES" })} disabled={setClock.isPending}>
          +1 mês
        </Button>
        <Button variant="secondary" size="sm" onClick={goEval} disabled={setClock.isPending}>
          Ir para {formatDate(DEMO_EVAL_DATE).slice(0, 5)}
        </Button>
      </div>
      {setClock.isError ? <Alert tone="err">Não foi possível mudar o relógio.</Alert> : null}
    </Card>
  );
}
