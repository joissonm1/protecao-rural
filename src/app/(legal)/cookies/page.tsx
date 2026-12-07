import type { Metadata } from "next";
import { LegalDoc } from "@/features/landing/legal-doc";

export const metadata: Metadata = {
  title: "Cookies e armazenamento",
  description: "O site usa só armazenamento estritamente necessário. Sem cookies de publicidade nem de análise.",
};

const ROWS = [
  { name: "pr_role", kind: "Cookie", what: "Perfil da sessão (agricultor, gestor ou operador) para mostrar só as páginas certas.", time: "30 minutos sem actividade, ou até sair" },
  { name: "pr-session", kind: "Armazenamento de sessão", what: "Sessão iniciada (código de acesso temporário).", time: "Até fechar o separador" },
  { name: "pr-verify-receipt", kind: "Armazenamento de sessão", what: "Leva o recibo de um pagamento até à página Verificar um recibo. Apagado logo que a página o lê.", time: "Segundos (até abrir a página)" },
  { name: "pr-read-notices", kind: "Armazenamento local", what: "Avisos que já leu, para não voltarem a aparecer como novos. Só os números dos avisos.", time: "Até limpar os dados do site" },
  { name: "pr-cookie-notice", kind: "Armazenamento local", what: "Lembra que já leu o aviso de cookies.", time: "Até limpar os dados do site" },
  { name: "pr_sidebar_collapsed", kind: "Armazenamento local", what: "Preferência do menu lateral do portal.", time: "Até limpar os dados do site" },
];

/** Cookies (decisão 117). Só armazenamento estritamente necessário: não precisa de consentimento prévio, mas é informado. */
export default function CookiesPage() {
  return (
    <LegalDoc
      title="Cookies e armazenamento"
      intro={
        <p>
          Usamos apenas o armazenamento estritamente necessário para o site funcionar. Não usamos cookies de publicidade, de análise
          (estatísticas) nem de redes sociais, e não há scripts de rastreio de terceiros.
        </p>
      }
      sections={[
        {
          id: "lista",
          title: "O que guardamos no seu navegador",
          body: (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <caption className="sr-only">Cookies e armazenamento usados</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-3 font-semibold">Nome</th>
                    <th scope="col" className="py-2 pr-3 font-semibold">Tipo</th>
                    <th scope="col" className="py-2 pr-3 font-semibold">Para quê</th>
                    <th scope="col" className="py-2 font-semibold">Duração</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r.name} className="border-b border-border align-top">
                      <td className="py-2.5 pr-3 font-mono text-[13px]">{r.name}</td>
                      <td className="py-2.5 pr-3">{r.kind}</td>
                      <td className="py-2.5 pr-3">{r.what}</td>
                      <td className="py-2.5">{r.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ),
        },
        {
          id: "terceiros",
          title: "Serviços de terceiros",
          body: (
            <p>
              O mapa da lavra carrega imagens do OpenStreetMap. Esse pedido não grava cookies nossos, mas o servidor do OpenStreetMap vê o
              endereço IP, como em qualquer pedido na Internet.
            </p>
          ),
        },
        {
          id: "controlo",
          title: "Como controlar",
          body: (
            <p>
              Pode apagar estes dados nas definições do navegador. Se apagar o cookie de sessão, tem de entrar de novo. O site continua a funcionar
              sem o aviso de cookies guardado: só volta a mostrá-lo.
            </p>
          ),
        },
      ]}
    />
  );
}
