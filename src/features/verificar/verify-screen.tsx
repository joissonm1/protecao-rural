"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CircleCheck, CircleX, FileCheck2, FileUp, FlaskConical, RotateCcw, ShieldCheck } from "lucide-react";
import { RuralBrand } from "@/components/shared/rural-brand";
import { LegalLinks } from "@/features/landing/legal-links";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useVerifyReceipt } from "@/lib/api";
import { formatDayMonth, formatKz, formatMm, formatNumber } from "@/lib/format";
import { parseReceipt, readReceipt, receiptText, takeHandedOffReceipt, type ReceiptView } from "@/lib/receipt";
import { cn } from "@/lib/utils";
import type { ReceiptCheck, VerificationReceipt } from "@/types";

/** Quanto a demonstração acrescenta ao valor do recibo para mostrar que a alteração é apanhada. */
const TAMPER_KZ = 1000;

type Result = { check: ReceiptCheck; view: ReceiptView; simulated: boolean; tampered: boolean };

/**
 * /verificar · Recibo verificável (RN-96). Página pública, sem sessão: qualquer pessoa (agricultor,
 * cooperativa, auditor, júri) carrega o recibo de um pagamento e o servidor refaz o selo (SHA-256) e a conta
 * (`POST /public/verify-receipt`). O ecrã não calcula nada: mostra a resposta e o que o recibo diz.
 * Texto para o público em geral: sem «limiar», «indicador», «sinistro» nem «evento» (RN-89).
 */
export function VerifyScreen() {
  const verify = useVerifyReceipt();
  const [text, setText] = useState("");
  const [original, setOriginal] = useState<string | null>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // Chegou pelo QR do certificado da apólice (decisão 166): ?apolice=NS-PAR-…
  const [fromPolicy, setFromPolicy] = useState<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("apolice");
    if (id && /^[A-Z0-9-]{6,40}$/.test(id)) setFromPolicy(id);
  }, []);
  const resultRef = useRef<HTMLDivElement>(null);

  function run(raw: string, tampered = false) {
    setInputError(null);
    setResult(null);
    const parsed = parseReceipt(raw);
    if ("error" in parsed) {
      setInputError(parsed.error);
      return;
    }
    const receipt = parsed.receipt;
    verify.mutate(receipt, {
      onSuccess: (check) => {
        setResult({ check, view: readReceipt(receipt), simulated: isSimulated(receipt), tampered });
        requestAnimationFrame(() => resultRef.current?.focus());
      },
    });
  }

  function load(raw: string, from: string) {
    setText(raw);
    setOriginal(raw);
    setOrigin(from);
    run(raw);
  }

  /* Vindo do G5 ou do C7 («Verificar recibo»): o recibo chega pela sessão do separador e é verificado logo. */
  useEffect(() => {
    const t = takeHandedOffReceipt();
    if (!t) return;
    const parsed = parseReceipt(t);
    const n = "receipt" in parsed ? readReceipt(parsed.receipt).policyNumber : undefined;
    load(t, n ? `Recibo da apólice ${n}` : "Recibo recebido");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onFile(f: File | undefined) {
    if (!f) return;
    if (f.size > 512 * 1024) {
      setInputError("O ficheiro é demasiado grande para ser um recibo.");
      return;
    }
    load(await f.text(), `Ficheiro ${f.name}`);
    if (fileRef.current) fileRef.current.value = "";
  }

  /** Demonstração: muda o valor a pagar no recibo e verifica de novo. O servidor tem de o apanhar. */
  function tamper() {
    const parsed = parseReceipt(text);
    if ("error" in parsed) return;
    const r: VerificationReceipt = { ...parsed.receipt };
    const v = Number(r.indemnityKz);
    r.indemnityKz = String((Number.isFinite(v) ? v : 0) + TAMPER_KZ);
    const t = receiptText(r);
    setText(t);
    run(t, true);
  }

  const canTamper = result && result.check.hashValid && result.check.mathValid && !result.tampered;

  return (
    <div className="min-h-screen bg-bg text-text">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2">
        Saltar para o conteúdo
      </a>
      <header className="bg-primary-deep">
        <div className="mx-auto flex w-full max-w-[1040px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link href="/" aria-label="NOSSA · Protecção Rural, página inicial">
            <RuralBrand />
          </Link>
          <Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-control px-3 text-small font-semibold text-white ring-1 ring-white/30 hover:bg-white/10 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> Voltar ao site
          </Link>
        </div>
      </header>

      <main id="conteudo" className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-4 py-10 sm:px-8 sm:py-14">
        <div>
          <p className="text-small font-semibold uppercase tracking-[.1em] text-text-2">Recibo verificável</p>
          <h1 className="mt-3 font-display text-[30px] font-extrabold leading-tight text-primary sm:text-[40px]">Confirme um pagamento do seguro</h1>
          <p className="mt-4 text-base leading-relaxed">
            Cada pagamento vem com um recibo. Nesta página, qualquer pessoa pode confirmar duas coisas: que o recibo não foi alterado
            depois de emitido e que a conta está certa. Não precisa de conta. O recibo não tem nome nem telefone.
          </p>
        </div>

        {fromPolicy ? (
          <div className="flex gap-3 rounded-card bg-info-bg p-4 text-info-fg" role="note">
            <FileCheck2 className="mt-0.5 size-5 shrink-0" aria-hidden />
            <p className="m-0 text-body">
              Veio do certificado da apólice <strong className="tabular">{fromPolicy}</strong>. Esta página confirma os pagamentos: quando esta
              apólice pagar, o recibo que chega com o pagamento pode ser conferido aqui.
            </p>
          </div>
        ) : null}

        <ol className="grid gap-3 sm:grid-cols-3" aria-label="Como funciona">
          {[
            ["1", "Carregue o recibo", "O ficheiro .json que recebeu, ou o seu conteúdo colado."],
            ["2", "O servidor refaz tudo", "Confere o selo digital e volta a fazer a conta com a chuva e as regras do recibo."],
            ["3", "Veja o resultado", "Se alguém mudou um número, a diferença aparece aqui."],
          ].map(([n, t, d]) => (
            <li key={n} className="flex gap-3 rounded-[24px] bg-surface-muted p-4">
              <span aria-hidden className="tabular flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-tint font-bold text-primary">
                {n}
              </span>
              <span className="flex flex-col gap-1">
                <strong className="text-sm">{t}</strong>
                <span className="text-small leading-normal text-text-2">{d}</span>
              </span>
            </li>
          ))}
        </ol>

        <Card className="flex flex-col gap-4 p-[22px]" aria-labelledby="recibo-h">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="recibo-h" className="text-section font-bold">
              O recibo
            </h2>
            {origin ? <Badge tone="neu">{origin}</Badge> : null}
          </div>

          <div>
            <input ref={fileRef} id="recibo-ficheiro" type="file" accept="application/json,.json" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
            <Button asChild variant="secondary">
              <label htmlFor="recibo-ficheiro" className="cursor-pointer">
                <FileUp aria-hidden /> Escolher ficheiro do recibo
              </label>
            </Button>
          </div>

          <Field id="recibo-texto" label="Ou cole aqui o conteúdo do recibo" error={inputError ?? undefined}>
            <Textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setInputError(null);
              }}
              spellCheck={false}
              placeholder='{ "policyNumber": "NS-PAR-…", "indemnityKz": "…", "receiptHash": "…" }'
              className="min-h-40 font-mono text-small"
            />
          </Field>

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => run(text)} disabled={verify.isPending}>
              <ShieldCheck aria-hidden /> {verify.isPending ? "A verificar…" : "Verificar recibo"}
            </Button>
            {original && text !== original ? (
              <Button
                type="button"
                variant="tertiary"
                onClick={() => {
                  setText(original);
                  run(original);
                }}
              >
                <RotateCcw aria-hidden /> Repor o recibo original
              </Button>
            ) : null}
          </div>
        </Card>

        <div ref={resultRef} tabIndex={-1} aria-live="polite" className="flex flex-col gap-6 outline-none">
          {verify.isPending ? <div className="h-32 animate-pulse rounded-card bg-surface motion-reduce:animate-none" aria-label="A verificar" /> : null}
          {verify.isError ? <Alert tone="err">{verify.error.message || "Não foi possível verificar o recibo. Tente de novo."}</Alert> : null}
          {result ? <Verdict r={result} /> : null}
          {canTamper ? (
            <Card className="flex flex-col gap-3 border-dashed p-[22px]" aria-labelledby="teste-h">
              <h2 id="teste-h" className="flex items-center gap-2 text-section font-bold">
                <FlaskConical className="size-5 text-primary" aria-hidden /> Experimente alterar o recibo
              </h2>
              <p className="text-sm leading-normal text-text-2">
                Para ver a protecção a funcionar, acrescente {formatKz(TAMPER_KZ)} ao valor do recibo e verifique de novo. O servidor tem de
                detectar a alteração. O recibo original não muda.
              </p>
              <div>
                <Button type="button" variant="secondary" onClick={tamper}>
                  Alterar o valor e verificar
                </Button>
              </div>
            </Card>
          ) : null}
          {result ? <ReceiptDetails v={result.view} /> : null}
        </div>

        <div className="mt-4 rounded-card border border-warning/40 bg-warning-bg p-4 text-sm leading-relaxed text-warning-fg">
          <strong>Protótipo.</strong> Este site é um protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é um site oficial da NOSSA Seguros e
          não faz pagamentos reais.
        </div>
        <LegalLinks tone="light" className="text-small" />
      </main>
    </div>
  );
}

/** Recibos da repetição de épocas (modo demonstração) levam a etiqueta SIMULADO (regra 11). */
function isSimulated(r: VerificationReceipt) {
  const o = (r.observationsSummary ?? {}) as Record<string, unknown>;
  const obs = Array.isArray(r.observations) ? (r.observations as Record<string, unknown>[]) : [];
  return String(o.datasetVersion ?? "").startsWith("replay") || String(o.sourceCode ?? "") === "REPLAY_SOURCE" || obs.some((x) => x?.qualityFlag === "SIMULATED");
}

function Verdict({ r }: { r: Result }) {
  const { check, view } = r;
  const ok = check.hashValid && check.mathValid;
  const stated = view.indemnityKz;
  return (
    <Card className={cn("flex flex-col gap-4 border-2 p-[22px]", ok ? "border-success" : "border-error")} aria-labelledby="veredicto-h">
      <div className="flex flex-wrap items-center gap-2">
        {r.tampered ? <Badge tone="gray">Recibo alterado por si, para teste</Badge> : null}
      </div>
      <h2 id="veredicto-h" className={cn("flex items-center gap-2.5 font-display text-[24px] font-extrabold leading-tight", ok ? "text-success" : "text-error")}>
        {ok ? <CircleCheck className="size-7 shrink-0" aria-hidden /> : <CircleX className="size-7 shrink-0" aria-hidden />}
        {ok ? "Recibo autêntico" : "O recibo não confere"}
      </h2>
      <p className="text-base leading-relaxed">
        {ok
          ? `O recibo não foi alterado e a conta está certa: ${formatKz(check.recomputedIndemnityKz)}.`
          : "Alguma coisa neste recibo foi mudada depois de emitido. Não o use como prova de pagamento."}
      </p>
      <ul className="flex flex-col gap-2.5">
        <CheckRow
          ok={check.hashValid}
          label="Selo digital"
          okText="Confere. O conteúdo é igual ao que foi emitido."
          badText="Não confere. O conteúdo foi alterado depois de emitido."
        />
        <CheckRow
          ok={check.mathValid}
          label="Conta"
          okText={`Certa. Refeita pelo servidor: ${formatKz(check.recomputedIndemnityKz)}.`}
          badText={`Errada. Pelas regras do produto, o valor certo é ${formatKz(check.recomputedIndemnityKz)}${stated !== undefined ? `; o recibo diz ${formatKz(stated)}` : ""
            } (diferença de ${formatKz(Math.abs(check.discrepancyKz))}).`}
        />
      </ul>
    </Card>
  );
}

function CheckRow({ ok, label, okText, badText }: { ok: boolean; label: string; okText: string; badText: string }) {
  return (
    <li className="flex items-start gap-3 rounded-control bg-bg px-3.5 py-3">
      {ok ? <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden /> : <CircleX className="mt-0.5 size-5 shrink-0 text-error" aria-hidden />}
      <p className="text-sm leading-normal">
        <strong>{label}:</strong> {ok ? okText : badText}
      </p>
    </li>
  );
}

const PHASE: Record<string, string> = {
  ADVANCE: "Adiantamento garantido (a meio da época)",
  FINAL_SETTLEMENT: "Pagamento final (fim da época)",
  MANUAL_CLAIM: "Decisão manual",
};

/** O que o recibo diz, em duas camadas: frase simples em cima, «Ver cálculo» com fontes, regras e selos. */
function ReceiptDetails({ v }: { v: ReceiptView }) {
  const rows: [string, React.ReactNode][] = [];
  const add = (k: string, val: React.ReactNode | undefined | false) => {
    if (val !== undefined && val !== false && val !== "") rows.push([k, val]);
  };
  add("Apólice", v.policyNumber);
  add("Produto", v.productCode ? `${v.productCode}${v.productVersion ? ` · versão ${v.productVersion}` : ""}` : undefined);
  add("Tipo de pagamento", v.phase ? (PHASE[v.phase] ?? v.phase) : undefined);
  add(
    "Período",
    v.periodLabel || v.startMonthDay
      ? `${v.periodLabel ?? ""}${v.startMonthDay && v.endMonthDay ? ` · ${formatDayMonth(v.startMonthDay)} a ${formatDayMonth(v.endMonthDay)}` : ""}`
      : undefined,
  );
  add("Capital seguro", v.capitalKz !== undefined && formatKz(v.capitalKz));
  add(
    "Chuva medida",
    v.rainMm !== undefined && `${formatMm(v.rainMm)}${v.validDays !== undefined && v.totalDays !== undefined ? ` · ${v.validDays} de ${v.totalDays} leituras válidas` : ""}`,
  );
  add("Limite para começar a pagar", v.triggerMm !== undefined && formatMm(v.triggerMm));
  add("Chuva com pagamento de 100%", v.exitMm !== undefined && formatMm(v.exitMm));
  add("Percentagem do capital", v.indemnityPct !== undefined && `${formatNumber(v.indemnityPct, 2)} %`);
  add("Valor total", v.indemnityKz !== undefined && formatKz(v.indemnityKz));
  add("Já adiantado", v.alreadyPaidKz ? formatKz(v.alreadyPaidKz) : undefined);
  add("A pagar com este recibo", v.netPayableKz !== undefined && formatKz(v.netPayableKz));

  return (
    <Card className="flex flex-col gap-4 p-[22px]" aria-labelledby="diz-h">
      <h2 id="diz-h" className="text-section font-bold">
        O que diz o recibo
      </h2>
      <dl className="grid gap-x-6 gap-y-2.5 sm:grid-cols-[minmax(180px,auto)_1fr]">
        {rows.map(([k, val]) => (
          <div key={k} className="contents">
            <dt className="text-small text-text-2">{k}</dt>
            <dd className="tabular text-sm font-semibold">{val}</dd>
          </div>
        ))}
      </dl>
      <details className="group rounded-control border border-border">
        <summary className="flex min-h-12 cursor-pointer items-center px-4 text-sm font-semibold text-primary">Ver cálculo</summary>
        <dl className="grid gap-x-6 gap-y-2.5 border-t border-border px-4 py-4 text-small sm:grid-cols-[minmax(180px,auto)_1fr]">
          {v.sourceCode ? (
            <>
              <dt className="text-text-2">Fonte da chuva</dt>
              <dd>
                {v.sourceCode}
                {v.datasetVersion ? ` · ${v.datasetVersion}` : ""}
              </dd>
            </>
          ) : null}
          {v.rawFileSha256 ? (
            <>
              <dt className="text-text-2">Ficheiro de dados (SHA-256)</dt>
              <dd className="break-all font-mono">{v.rawFileSha256}</dd>
            </>
          ) : null}
          {v.rules.length ? (
            <>
              <dt className="text-text-2">Regras aplicadas</dt>
              <dd className="flex flex-wrap gap-1.5">
                {v.rules.map((r) => (
                  <Badge key={r} tone="gray" size="sm">
                    {r}
                  </Badge>
                ))}
              </dd>
            </>
          ) : null}
          {v.receiptHash ? (
            <>
              <dt className="text-text-2">Selo do recibo (SHA-256)</dt>
              <dd className="break-all font-mono">{v.receiptHash}</dd>
            </>
          ) : null}
          {v.receiptVersion ? (
            <>
              <dt className="text-text-2">Versão do recibo</dt>
              <dd>{v.receiptVersion}</dd>
            </>
          ) : null}
        </dl>
        <p className="border-t border-border px-4 py-3 text-small leading-normal text-text-2">
          O selo é calculado sobre todos os campos do recibo, por ordem. Mudar um só número muda o selo. A conta é refeita no servidor
          com a mesma fórmula que decidiu o pagamento; esta página não calcula nada.
        </p>
      </details>
    </Card>
  );
}
