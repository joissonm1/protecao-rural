"use client";
import { useState } from "react";
import type * as React from "react";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button-custom";
import { Input } from "@/components/ui/input";
import { formatPhone, isValidPhone } from "./ussd-model";

/** Escolha do telefone simulado: a Dona Ndapandula do seed ou outro número de 9 algarismos. */
export function PhonePicker({
  phone,
  seedPhone,
  onChange,
}: {
  phone: string;
  seedPhone: string;
  onChange: (p: string) => void;
}) {
  const [draft, setDraft] = useState(phone === seedPhone ? "" : phone);
  const [error, setError] = useState<string>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = draft.replace(/\D/g, "");
    if (!isValidPhone(p)) {
      setError("Escreva os 9 algarismos depois de +244 (ex.: 923456789).");
      return;
    }
    setError(undefined);
    onChange(p);
  };

  const isSeed = phone === seedPhone;

  return (
    <section aria-labelledby="phone-title" className="flex flex-col gap-3 rounded-card border border-border bg-surface p-[18px]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="phone-title" className="text-base font-bold">
          Telefone
        </h2>
        <span className="text-small text-text-2">
          A usar: <strong className="tabular text-text">{formatPhone(phone)}</strong>
          {isSeed ? " · Dona Ndapandula" : null}
        </span>
      </div>
      <Button
        type="button"
        variant={isSeed ? "primary" : "secondary"}
        aria-pressed={isSeed}
        onClick={() => {
          setError(undefined);
          onChange(seedPhone);
        }}
        className="flex-wrap justify-start gap-x-1.5 gap-y-0 py-2 text-left whitespace-normal"
      >
        Dona Ndapandula ·<span className="tabular">{formatPhone(seedPhone)}</span>
      </Button>
      <form onSubmit={submit} noValidate className="flex flex-wrap items-end gap-2">
        <Field id="ussd-phone" label="Outro número (+244)" error={error} className="min-w-0 flex-1 basis-48">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value.replace(/[^\d\s]/g, "").slice(0, 11))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="9XX XXX XXX"
            className="tabular"
          />
        </Field>
        <Button type="submit" variant="secondary">
          Usar número
        </Button>
      </form>
      <p className="text-caption text-text-2">Mudar de número termina a sessão USSD em curso. Um número novo ainda não tem conta.</p>
    </section>
  );
}
