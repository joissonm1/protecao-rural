"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiRequestError, useLogin } from "@/lib/api";
import { homeFor } from "@/stores/session";
import type { Role } from "@/types";

const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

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
    <Card className="flex w-full max-w-[420px] flex-col p-8">
      <form onSubmit={submit} className="flex flex-col gap-[18px]" aria-describedby="login-help">
        <div>
          <h2 className="text-h2 font-extrabold">Entrar</h2>
          <p className="mt-1.5 text-text-2">Gestor ou Operador da NOSSA</p>
        </div>

        <Field id="em" label="Email">
          <Input
            type="email"
            autoComplete="username"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-invalid={Boolean(err && !locked)}
          />
        </Field>
        <Field id="pw" label="Palavra-passe">
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            aria-invalid={Boolean(err && !locked)}
          />
        </Field>

        {message ? (
          <Alert tone="err" className="px-3 py-2.5">
            {message}
          </Alert>
        ) : null}

        <Button type="submit" className="w-full" disabled={login.isPending || !email || !password}>
          {login.isPending ? "A entrar…" : "Entrar"}
        </Button>

        <p id="login-help" className="flex items-center gap-1.5 text-small text-text-2">
          <Lock className="size-4 shrink-0" aria-hidden /> Sessão expira após 30 minutos sem actividade.
        </p>
        <p className="text-small text-text-2">
          Entra no Painel (Gestor) ou na Fila de excepções (Operador), conforme o perfil.
        </p>
      </form>
    </Card>
  );
}
