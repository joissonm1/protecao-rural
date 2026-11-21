import type { Metadata } from "next";
import { CONTACT, LegalDoc } from "@/features/landing/legal-doc";

export const metadata: Metadata = {
  title: "Política de reembolso",
  description: "Quando o prémio do seguro paramétrico seria devolvido e quando não, segundo as regras do produto piloto.",
};

/** Política de reembolso (decisão 117). Regras RN-05, RN-21, RN-24 e RN-71 do doc 02 do backend. */
export default function ReembolsoPage() {
  return (
    <LegalDoc
      title="Política de reembolso"
      intro={
        <p>
          Nesta demonstração não há pagamentos reais: nada é cobrado, por isso não há nada a reembolsar. Abaixo estão as regras que o produto
          piloto seguiria num serviço real.
        </p>
      }
      sections={[
        {
          id: "falhado",
          title: "Pagamento do prémio que falhou",
          body: <p>Se o pagamento da sua parte do prémio falhar, nada é descontado e a apólice não é emitida. Pode tentar de novo.</p>,
        },
        {
          id: "duplicado",
          title: "Pagamento em duplicado",
          body: (
            <p>
              Só pode haver uma apólice por lavra, produto e campanha. Se, por erro, for cobrado duas vezes, o valor a mais é devolvido por inteiro
              para o mesmo meio de pagamento.
            </p>
          ),
        },
        {
          id: "antes",
          title: "Desistir antes de a cobertura começar",
          body: (
            <p>
              Enquanto a cobertura não começa (no piloto, antes de 1 de Dezembro), pode pedir a anulação da apólice e a devolução da parte do
              prémio que pagou. A parte paga pelo patrocinador volta ao patrocinador.
            </p>
          ),
        },
        {
          id: "depois",
          title: "Depois de a cobertura começar",
          body: (
            <p>
              Depois do início da cobertura não há anulação com devolução do prémio. Isto evita que alguém desista só porque já viu que vai chover
              bem, o que encareceria o seguro para todos.
            </p>
          ),
        },
        {
          id: "sem-pagamento",
          title: "Se a chuva não activar o pagamento",
          body: (
            <p>
              O prémio paga a protecção durante a época, por isso não é devolvido quando a chuva fica do lado em que não há pagamento. Se achar
              que perdeu a colheita e o seguro devia ter pago, pode reclamar e o caso é analisado por uma pessoa.
            </p>
          ),
        },
        {
          id: "pedido",
          title: "Como pedir",
          body: <p>Através de {CONTACT}, com o número da apólice. A resposta é dada por escrito.</p>,
        },
      ]}
    />
  );
}
