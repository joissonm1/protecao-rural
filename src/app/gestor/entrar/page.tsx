import { redirect } from "next/navigation";

// Decisão 5: o login é comum em /entrar (o middleware também redirecciona).
export default function GestorEntrar() {
  redirect("/entrar");
}
