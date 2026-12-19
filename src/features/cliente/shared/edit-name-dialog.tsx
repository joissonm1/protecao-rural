"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button-custom";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiRequestError, useUpdateProfile } from "@/lib/api";
import { firstName, initials } from "./format";

/** Corrigir o nome (decisão 138). O botão é o avatar e o nome no cabeçalho. */
export function EditNameDialog({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string>();
  const save = useUpdateProfile();

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setValue(name);
      setError(undefined);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = value.trim().replace(/\s+/g, " ");
    if (clean.length < 2) return setError("Escreva o seu nome completo.");
    try {
      await save.mutateAsync({ name: clean });
      setOpen(false);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.body.message : "Não foi possível guardar. Tente de novo.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <button type="button" className="flex min-h-12 items-center gap-2.5 rounded-control px-1 hover:bg-primary-tint">
          <span aria-hidden className="flex size-[34px] items-center justify-center rounded-full bg-secondary text-small font-bold text-white">
            {initials(name)}
          </span>
          <span className="hidden font-semibold sm:inline">{firstName(name)}</span>
          <span className="sr-only">O seu nome: {name}. Corrigir</span>
        </button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <DialogTitle>O seu nome</DialogTitle>
          <DialogDescription>É o nome que aparece na sua apólice. Corrija-o se estiver mal escrito.</DialogDescription>
          <Field id="nome" label="Nome completo" error={error}>
            <Input value={value} onChange={(e) => setValue(e.target.value)} autoComplete="name" maxLength={80} autoFocus />
          </Field>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "A guardar…" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
