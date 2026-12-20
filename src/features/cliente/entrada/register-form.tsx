"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRegister, useRequestOtp } from "@/lib/api";
import { useSession } from "@/stores/session";
import { BrandMark } from "@/components/shared/brand";
import { BackHome } from "@/components/shared/back-home";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ErrorAlert, apiError, digits, normalizePhone } from "../shared";
import { safeNext } from "./safe-next";

type Mode = "registo" | "entrar";

/** C1: criar conta (nome, telefone, documento) ou entrar com o telefone. Ambos pedem o código por SMS. */
export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const mode: Mode = params.get("modo") === "entrar" ? "entrar" : "registo";
  const next = safeNext(params.get("next"));
  const register = useRegister();
  const requestOtp = useRequestOtp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [doc, setDoc] = useState("");
  /** Consentimento informado (Lei n.º 22/11, art. sobre consentimento): obrigatório só para criar conta. */
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [error, setError] = useState<unknown>(null);

  // Já com sessão de cliente: vai para o início.
  useEffect(() => {
    const s = useSession.getState();
    if (s.token && s.user?.role === "C" && s.touch()) router.replace(next ?? "/cliente");
  }, [router, next]);

  const busy = register.isPending || requestOtp.isPending;
  const tel = digits(phone);

  const sendCode = () =>
    requestOtp.mutate(
      { phone: tel },
      {
        onSuccess: (r) => {
          const q = new URLSearchParams({ telefone: tel, pedido: r.requestId, reenvio: String(r.resendInSec), tentativas: String(r.attemptsLeft) });
          if (next) q.set("next", next);
          router.push(`/cliente/codigo?${q}`);
        },
        onError: setError,
      },
    );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === "entrar") return sendCode();
    if (!consent) {
      setConsentError(true);
      document.getElementById("consentimento")?.focus();
      return;
    }
    register.mutate(
      { name, phone: tel, documentId: doc },
      {
        onSuccess: sendCode,
        // Telefone já registado (RN-01): segue para a entrada com código.
        onError: (err) => (apiError(err)?.code === "TELEFONE_JA_REGISTADO" ? sendCode() : setError(err)),
      },
    );
  };

  const msg = apiError(error)?.message.toLowerCase() ?? "";
  const bad = { name: msg.includes("nome"), phone: msg.includes("telefone") || msg.includes("número"), doc: msg.includes("documento") };
  const switchTo = (m: Mode) => {
    const q = new URLSearchParams(params);
    if (m === "entrar") q.set("modo", "entrar");
    else q.delete("modo");
    return `/cliente/entrar${q.size ? `?${q}` : ""}`;
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <BrandMark />
        <BackHome className="-mr-2" />
      </div>
      <div className="mt-2 flex flex-col gap-2">
        <h1 className="text-[28px] leading-[1.2] font-extrabold">Proteja a colheita da sua lavra</h1>
        <p className="text-base leading-normal text-text-2">
          {mode === "registo"
            ? "Crie a sua conta com o número de telefone. Vai receber um código por SMS."
            : "Escreva o número de telefone da sua conta. Vai receber um código por SMS."}
        </p>
      </div>
      <form id="c1" onSubmit={submit} noValidate className="flex flex-col gap-[18px]">
        {mode === "registo" ? (
          <Field id="nome" label="Nome completo">
            <Input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={bad.name} required />
          </Field>
        ) : null}
        <div className="flex flex-col">
          <label htmlFor="tel" className="mb-1.5 text-sm font-semibold">
            Número de telefone
          </label>
          <div className="flex gap-2">
            <span aria-hidden className="flex h-12 w-[84px] items-center justify-center rounded-control border border-text-3 bg-bg font-semibold">
              +244
            </span>
            <Input
              id="tel"
              inputMode="tel"
              autoComplete="tel-national"
              className="tabular"
              value={phone}
              onChange={(e) => setPhone(normalizePhone(e.target.value))}
              aria-invalid={bad.phone}
              aria-describedby="tel-help"
              required
            />
          </div>
          <p id="tel-help" className="sr-only">
            Indicativo +244. Escreva os 9 algarismos.
          </p>
        </div>
        {mode === "registo" ? (
          <Field id="doc" label="N.º do documento de identificação" help="Na demonstração use um número fictício.">
            <Input value={doc} onChange={(e) => setDoc(e.target.value)} aria-invalid={bad.doc} required />
          </Field>
        ) : null}
        {mode === "registo" ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="consentimento" className="flex min-h-12 cursor-pointer items-start gap-3 text-sm leading-normal">
              <input
                id="consentimento"
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  if (e.target.checked) setConsentError(false);
                }}
                aria-invalid={consentError}
                aria-describedby={consentError ? "consentimento-erro" : undefined}
                className="mt-0.5 size-6 shrink-0 accent-primary"
              />
              <span>
                Li a{" "}
                <Link href="/privacidade" target="_blank" className="font-semibold underline underline-offset-2">
                  Política de Privacidade
                </Link>{" "}
                e aceito que os meus dados (nome, telefone e documento) sejam usados só para simular, aderir e receber o seguro.
              </span>
            </label>
            {consentError ? (
              <p id="consentimento-erro" className="text-sm text-error">
                Para criar a conta, marque esta caixa. Pode retirar o consentimento depois, pedindo a eliminação da conta.
              </p>
            ) : null}
          </div>
        ) : null}
      </form>
      <div aria-live="assertive">
        <ErrorAlert error={error} />
      </div>
      <Alert tone="info" className="text-sm">
        Pedimos só o necessário: nome, telefone e documento. Nesta demonstração use dados fictícios.
      </Alert>
      <div className="mt-auto flex flex-col gap-3">
        <Button type="submit" form="c1" disabled={busy} className="w-full">
          {busy ? "A enviar…" : "Receber código por SMS"}
        </Button>
        {mode === "registo" ? (
          <Button asChild variant="tertiary" className="w-full">
            <Link href={switchTo("entrar")} replace>
              Já tenho conta? Entrar
            </Link>
          </Button>
        ) : (
          <Button asChild variant="tertiary" className="w-full">
            <Link href={switchTo("registo")} replace>
              Criar conta nova
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
