"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, type LucideIcon } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiRequestError, useLogin } from "@/lib/api";
import { DEMO_MODE } from "@/lib/demo-mode";
import { homeFor } from "@/stores/session";
import type { Role } from "@/types";

/** Só aceita `next` dentro da área que o perfil pode abrir (o Gestor também abre /operador). */
function safeNext(next: string | null, role: Role) {
  if (!next?.startsWith("/") || next.startsWith("//")) return homeFor(role);
  const ok = role === "G" ? next.startsWith("/gestor") || next.startsWith("/operador") : next.startsWith("/operador");
  return ok ? next : homeFor(role);
}

/** G1 Entrar: login comum do Gestor e do Operador, com redirecção por perfil (decisão 5). */
export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const login = useLogin();
  const [email, setEmail] = useState(DEMO_MODE ? "marta.ngola@nossa.demo" : "");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate(
      { email: email.trim(), password },
      { onSuccess: ({ user }) => router.replace(safeNext(params.get("next"), user.role)) },
    );
  };

  const err = login.error instanceof ApiRequestError ? login.error : null;
  const message = err ? err.body.message : login.error ? "Não foi possível entrar. Verifique a ligação e tente de novo." : null;
  const locked = err?.body.code === "LOGIN_BLOQUEADO";

  return (
    <div className="flex w-full flex-col">
      <form onSubmit={submit} className="flex flex-col gap-[18px]" aria-describedby="login-help">
        <div>
          <h2 className="text-h2 font-bold text-white">Entrar</h2>
          <p className="mt-1.5 text-primary-tint">Gestor ou Operador da NOSSA</p>
        </div>

        <Field id="em" label="Email" labelClassName="sr-only">
          <IconInput
            icon={Mail}
            placeholder="Email"
            type="email"
            autoComplete="username"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-invalid={Boolean(err && !locked)}
          />
        </Field>
        <Field id="pw" label="Palavra-passe" labelClassName="sr-only">
          <PasswordInput
            show={show}
            onToggle={() => setShow((v) => !v)}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(err && !locked)}
          />
        </Field>

        {message ? (
          <Alert tone="err" className="px-3 py-2.5">
            {message}
          </Alert>
        ) : null}

        <Button type="submit" className="w-full bg-surface text-primary hover:bg-primary-tint hover:text-primary" disabled={login.isPending || !email || !password}>
          {login.isPending ? "A entrar…" : "Entrar"}
        </Button>

        <p id="login-help" className="flex items-center gap-1.5 text-small text-primary-tint">
          <Lock className="size-4 shrink-0" aria-hidden /> Sessão expira após 30 minutos sem actividade.
        </p>
        <p className="text-small text-primary-tint">
          Entra no Painel (Gestor) ou na Fila de excepções (Operador), conforme o perfil.
        </p>
        {DEMO_MODE ? (
          <div className="flex flex-col gap-0.5 text-small text-primary-tint">
            <p>Demonstração (dados fictícios), palavra-passe «demo»:</p>
            <p>
              Gestor: <span className="font-semibold text-white">marta.ngola@nossa.demo</span>
            </p>
            <p>
              Operador: <span className="font-semibold text-white">paulo.kiala@nossa.demo</span>
            </p>
          </div>
        ) : null}
      </form>
    </div>
  );
}

/** Campo com o ícone e o texto de ajuda dentro da caixa; o rótulo fica só para leitores de ecrã. */
const IconInput = ({
  icon: Icon,
  className,
  children,
  ...props
}: { icon: LucideIcon; children?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="relative">
    <Icon className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-text-2" aria-hidden />
    <Input className={`pl-11 placeholder:text-text-2 ${className ?? ""}`} {...props} />
    {children}
  </div>
);

/** Palavra-passe com botão de mostrar/esconder (alvo de 40 px). */
const PasswordInput = ({
  show,
  onToggle,
  ...props
}: { show: boolean; onToggle: () => void } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <IconInput
    icon={Lock}
    placeholder="Palavra-passe"
    type={show ? "text" : "password"}
    autoComplete="current-password"
    required
    className="pr-12"
    {...props}
  >
    <button
      type="button"
      onClick={onToggle}
      aria-label={show ? "Esconder a palavra-passe" : "Mostrar a palavra-passe"}
      aria-pressed={show}
      className="absolute top-1 right-1 flex size-10 cursor-pointer items-center justify-center rounded-control text-text-2 hover:bg-primary-tint hover:text-primary"
    >
      {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
    </button>
  </IconInput>
);
