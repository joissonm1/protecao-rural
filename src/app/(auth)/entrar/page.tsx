"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ApiRequestError, useLogin } from "@/lib/api";
import { homeFor } from "@/stores/session";

/**
 * G1 — versão MÍNIMA para testar o AppShell (fase base).
 * TODO(FE-G-02): bloqueio após 5 tentativas (15 min), estados de carregamento e erro do DS.
 */
function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const login = useLogin();
  const [email, setEmail] = useState("marta.ngola@nossa.demo");
  const [password, setPassword] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate(
      { email, password },
      {
        onSuccess: ({ user }) => {
          const home = homeFor(user.role);
          router.replace(next?.startsWith(home) ? next : home);
        },
      },
    );
  };

  const error = login.error instanceof ApiRequestError ? login.error.body.message : login.error ? "Erro ao entrar." : null;

  return (
    <Card className="flex w-full max-w-[420px] flex-col gap-[18px] p-8">
      <form onSubmit={submit} className="flex flex-col gap-[18px]">
        <div>
          <h2 className="text-h2 font-extrabold">Entrar</h2>
          <p className="mt-1.5 text-text-2">Gestor ou Operador da NOSSA</p>
        </div>
        <Field id="em" label="Email">
          <Input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field id="pw" label="Palavra-passe">
          <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        {error ? <Alert tone="err">{error}</Alert> : null}
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? "A entrar…" : "Entrar"}
        </Button>
        <p className="flex items-center gap-1.5 text-small text-text-2">
          <Clock className="size-4" aria-hidden /> Sessão expira após 30 minutos sem actividade.
        </p>
        <p className="text-small text-text-2">
          Entra no Painel (Gestor) ou na Fila de excepções (Operador), conforme o perfil.
        </p>
      </form>
    </Card>
  );
}

export default function EntrarPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
