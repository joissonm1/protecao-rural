"use client";
import { useRef } from "react";
import { Camera, CircleCheck, Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import {
  DOC_TYPES,
  KYC_LABEL,
  RELATIONS,
  expectedKyc,
  type Ownership,
  type OwnershipErrors,
} from "@/lib/kyc/ownership";
import { cn } from "@/lib/utils";

/**
 * C2 · «A terra é sua?» (KYC simulado, decisão 202). O agricultor indica a relação com a terra, o documento e o
 * titular, junta uma fotografia (que fica no aparelho) e declara que é verdade. A API recusa a terra de outra pessoa.
 */
export function OwnershipSection({
  value: o,
  onChange,
  errors,
  accountName,
}: {
  value: Ownership;
  onChange: (o: Ownership) => void;
  errors: OwnershipErrors;
  accountName: string;
}) {
  const file = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<Ownership>) => onChange({ ...o, ...patch });
  const kyc = expectedKyc(o, accountName);
  const docs = o.relation === "ARRENDATARIO" ? DOC_TYPES.filter((d) => d.value === "CONTRATO_ARRENDAMENTO" || d.value === "TITULO_CONCESSAO") : DOC_TYPES;

  return (
    <section aria-label="A terra é sua?" className="flex flex-col gap-4 rounded-card bg-surface-muted p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-section font-bold">
          <ShieldCheck className="size-5 text-primary" aria-hidden /> A terra é sua?
        </h2>
        <Badge tone="gray">Verificação simulada</Badge>
      </div>
      <p className="text-sm text-text-2">
        Pedimos o documento da terra para ninguém poder registar a lavra de outra pessoa. Se a mesma terra ou o mesmo documento já estiverem registados por outra pessoa, a lavra não é guardada.
      </p>

      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 text-sm font-semibold">Que relação tem com a terra?</legend>
        {RELATIONS.map((r) => (
          <label
            key={r.value}
            className={cn(
              "flex min-h-12 cursor-pointer flex-col justify-center rounded-control bg-surface px-4 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
              o.relation === r.value ? "border-2 border-primary" : "border border-border",
            )}
          >
            <input
              type="radio"
              name="relacao-terra"
              className="sr-only"
              checked={o.relation === r.value}
              onChange={() =>
                set({
                  relation: r.value,
                  docType: r.value === "ARRENDATARIO" ? "CONTRATO_ARRENDAMENTO" : o.docType === "CONTRATO_ARRENDAMENTO" ? "TITULO_CONCESSAO" : o.docType,
                  holderName: r.value === "DONO" ? accountName : o.relation === "DONO" ? "" : o.holderName,
                })
              }
            />
            <span className="font-semibold">{r.label}</span>
            <span className="text-small text-text-2">{r.hint}</span>
          </label>
        ))}
      </fieldset>

      <Field id="doc-tipo" label="Documento da terra">
        <Select value={o.docType} onChange={(e) => set({ docType: e.target.value as Ownership["docType"] })}>
          {docs.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="doc-numero" label="Número do documento" error={errors.docNumber}>
        <Input value={o.docNumber} onChange={(e) => set({ docNumber: e.target.value })} autoComplete="off" />
      </Field>
      <Field
        id="doc-titular"
        label={o.relation === "DONO" ? "Nome no documento" : "Nome do dono da terra"}
        error={errors.holderName}
      >
        <Input value={o.holderName} onChange={(e) => set({ holderName: e.target.value })} autoComplete="off" />
      </Field>
      {o.relation !== "DONO" ? (
        <Field id="doc-bi-dono" label="BI do dono da terra" error={errors.holderDocument}>
          <Input
            value={o.holderDocument ?? ""}
            onChange={(e) => set({ holderDocument: e.target.value.toUpperCase() })}
            placeholder="006123456LA041"
            autoComplete="off"
          />
        </Field>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <input
          ref={file}
          id="doc-foto"
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => set({ photoAttached: (e.target.files?.length ?? 0) > 0 })}
        />
        <label
          htmlFor="doc-foto"
          className={cn(
            "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control border bg-surface px-4 font-semibold",
            o.photoAttached ? "border-primary text-primary" : errors.photo ? "border-error text-error" : "border-border text-text",
          )}
        >
          {o.photoAttached ? <CircleCheck className="size-5" aria-hidden /> : <Camera className="size-5" aria-hidden />}
          {o.photoAttached ? "Fotografia escolhida" : "Fotografar o documento"}
        </label>
        <span className={cn("text-small", errors.photo ? "text-error" : "text-text-2")}>
          {errors.photo ?? "Simulado: a fotografia fica no seu aparelho e não é enviada."}
        </span>
      </div>

      <label className="flex min-h-12 cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-1 size-5 accent-[var(--color-primary)]"
          checked={o.declaration}
          onChange={(e) => set({ declaration: e.target.checked })}
          aria-invalid={!!errors.declaration || undefined}
        />
        <span>
          Declaro que a informação é verdadeira e que posso segurar esta lavra. Registar a terra de outra pessoa cancela a apólice.
          {errors.declaration ? <span className="block text-error">{errors.declaration}</span> : null}
        </span>
      </label>

      <div aria-live="polite" className="flex items-start gap-2 rounded-control bg-surface p-3 text-sm">
        {kyc.status === "VERIFICADA" ? (
          <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
        ) : (
          <Clock className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
        )}
        <span>
          <strong>{KYC_LABEL[kyc.status]}</strong> ao guardar. {kyc.reason}
        </span>
      </div>
    </section>
  );
}
