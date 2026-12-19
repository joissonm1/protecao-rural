"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Clock, FlaskConical } from "lucide-react";
import { useFarms, useRequestOtp, useVerifyOtp } from "@/lib/api";
import { Button } from "@/components/ui/button-custom";
import { cn } from "@/lib/utils";
import { CLIENT_DEMO, ErrorDetails, SmsInbox, apiError, errorMessage, formatPhone } from "../shared";
import { safeNext } from "./safe-next";

const LEN = 6;

/** Depois do código certo: `next` seguro, senão /lavra sem lavra, senão /cliente. */
function AfterLogin({ next }: { next: string | null }) {
  const router = useRouter();
  const farms = useFarms();
  useEffect(() => {
    if (next) router.replace(next);
    else if (farms.data) router.replace(farms.data.length ? "/cliente" : "/lavra");
    else if (farms.isError) router.replace("/cliente");
  }, [farms.data, farms.isError, next, router]);
  return (
    <p role="status" className="text-base text-text-2">
      A entrar…
    </p>
  );
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** C1b: 6 caixas (colar, avançar, apagar para trás), contagem para reenviar, tentativas e bloqueio (RN-01). */
export function OtpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const phone = params.get("telefone") ?? "";
  const requestId = params.get("pedido") ?? "";
  const next = safeNext(params.get("next"));
  const verify = useVerifyOtp();
  const requestOtp = useRequestOtp();
  const [code, setCode] = useState<string[]>(Array(LEN).fill(""));
  const [left, setLeft] = useState(() => Number(params.get("reenvio") ?? 60));
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!phone || !requestId) router.replace("/cliente/entrar");
  }, [phone, requestId, router]);

  useEffect(() => {
    setLeft(Number(params.get("reenvio") ?? 60));
  }, [params]);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const err = apiError(error);
  const blocked = err?.code === "OTP_BLOQUEADO";
  const expired = err?.code === "CODIGO_EXPIRADO" || err?.code === "PEDIDO_DESCONHECIDO";

  const submit = (digitsArr = code) => {
    const value = digitsArr.join("");
    if (value.length !== LEN || verify.isPending || blocked) return;
    setError(null);
    verify.mutate(
      { requestId, code: value },
      {
        onSuccess: () => setDone(true),
        onError: (e) => {
          setError(e);
          setCode(Array(LEN).fill(""));
          refs.current[0]?.focus();
        },
      },
    );
  };

  const setAt = (i: number, raw: string) => {
    const only = raw.replace(/\D/g, "");
    if (only.length > 1) {
      // Colar o código todo (ou parte) a partir desta caixa.
      const nextCode = [...code];
      only.slice(0, LEN - i).split("").forEach((d, k) => (nextCode[i + k] = d));
      setCode(nextCode);
      const last = Math.min(i + only.length, LEN - 1);
      refs.current[last]?.focus();
      if (nextCode.every(Boolean)) submit(nextCode);
      return;
    }
    const nextCode = [...code];
    nextCode[i] = only;
    setCode(nextCode);
    if (only && i < LEN - 1) refs.current[i + 1]?.focus();
    if (only && nextCode.every(Boolean)) submit(nextCode);
  };

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      e.preventDefault();
      const nextCode = [...code];
      nextCode[i - 1] = "";
      setCode(nextCode);
      refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < LEN - 1) refs.current[i + 1]?.focus();
    else if (e.key === "Enter") submit();
  };

  const resend = () => {
    setError(null);
    requestOtp.mutate(
      { phone },
      {
        onSuccess: (r) => {
          const q = new URLSearchParams(params);
          q.set("pedido", r.requestId);
          q.set("reenvio", String(r.resendInSec));
          q.set("tentativas", String(r.attemptsLeft));
          setCode(Array(LEN).fill(""));
          router.replace(`/cliente/codigo?${q}`);
          refs.current[0]?.focus();
        },
        onError: setError,
      },
    );
  };

  if (!phone || !requestId) return null;

  return (
    <div className="flex flex-1 flex-col gap-8 lg:flex-row lg:items-start">
      <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-6">
        <div className="-mt-4 flex min-h-[60px] items-center gap-1.5">
          <Link href="/cliente/entrar" aria-label="Voltar" className="-ml-2 flex size-12 items-center justify-center rounded-control text-primary hover:bg-primary-tint">
            <ArrowLeft className="size-6" aria-hidden />
          </Link>
          <h1 className="flex-1 text-[18px] font-bold">Confirmar telefone</h1>
        </div>
        {done ? (
          <AfterLogin next={next} />
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <h2 className="text-h2 font-extrabold">Escreva o código</h2>
              <p className="text-base leading-normal text-text-2">
                Enviámos um código de 6 números para <strong className="text-text tabular">+244 {formatPhone(phone)}</strong>.
              </p>
            </div>
            <fieldset className="m-0 border-0 p-0" aria-describedby={error ? "otp-err" : undefined}>
              <legend className="mb-1.5 text-sm font-semibold">Código de 6 números</legend>
              <div className="flex gap-2" onPaste={(e) => {
                const t = e.clipboardData.getData("text").replace(/\D/g, "");
                if (t.length > 1) {
                  e.preventDefault();
                  setAt(0, t);
                }
              }}>
                {code.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      refs.current[i] = el;
                    }}
                    aria-label={`Algarismo ${i + 1}`}
                    inputMode="numeric"
                    autoComplete={i === 0 ? "one-time-code" : "off"}
                    maxLength={LEN}
                    value={d}
                    disabled={blocked || verify.isPending}
                    aria-invalid={Boolean(error) && !expired}
                    onChange={(e) => setAt(i, e.target.value)}
                    onKeyDown={(e) => onKey(i, e)}
                    onFocus={(e) => e.target.select()}
                    className={cn(
                      "h-14 w-12 rounded-control border border-text-3 bg-surface text-center text-[22px] font-bold tabular",
                      "aria-[invalid=true]:border-2 aria-[invalid=true]:border-error disabled:bg-disabled-bg",
                    )}
                  />
                ))}
              </div>
            </fieldset>
            <div aria-live="assertive" id="otp-err">
              {error ? (
                <div className="flex flex-col gap-1 text-small text-error">
                  <p className="text-base">{errorMessage(error)}</p>
                  <ErrorDetails error={error} className="text-text-2" />
                </div>
              ) : null}
            </div>
            <div aria-live="polite">
              {left > 0 && !expired ? (
                <p className="flex items-center gap-1.5 text-sm text-text-2 tabular">
                  <Clock className="size-4" aria-hidden />
                  Pode pedir outro código daqui a {mmss(left)}
                </p>
              ) : (
                <Button variant="tertiary" onClick={resend} disabled={requestOtp.isPending} className="-ml-3">
                  {requestOtp.isPending ? "A enviar…" : "Pedir outro código"}
                </Button>
              )}
            </div>
            {CLIENT_DEMO ? (
              <div className="flex items-center gap-3 rounded-card border border-border bg-warning-bg px-4 py-3.5">
                <FlaskConical className="size-5 shrink-0 text-warning" aria-hidden />
                <p className="text-sm text-warning-fg">
                  <strong>Demonstração:</strong> o código aparece na caixa de SMS simulada.
                </p>
              </div>
            ) : null}
            <div className="mt-auto">
              <Button className="w-full" onClick={() => submit()} disabled={verify.isPending || blocked || code.some((c) => !c)}>
                {verify.isPending ? "A confirmar…" : "Confirmar"}
              </Button>
            </div>
          </>
        )}
      </div>
      {CLIENT_DEMO ? (
        <div className="mx-auto w-full max-w-[440px] lg:sticky lg:top-6 lg:max-w-[380px]">
          <SmsInbox phone={phone} />
        </div>
      ) : null}
    </div>
  );
}
