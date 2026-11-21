import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT, LegalDoc, RESPONSIBLE } from "@/features/landing/legal-doc";

export const metadata: Metadata = {
  title: "Termos e condições",
  description: "Condições de utilização do protótipo Protecção Rural e regras gerais do seguro paramétrico demonstrado.",
};

/** Termos e condições (decisão 117). Regras do produto: doc 02 do backend (RN-xx). */
export default function TermosPage() {
  return (
    <LegalDoc
      title="Termos e condições"
      intro={
        <p>
          Ao usar este site, a app ou o simulador USSD aceita estes termos. Se não concordar, não use o serviço. Os termos de uma apólice real
          seriam os que aceitar no momento da adesão, com a versão do texto registada.
        </p>
      }
      sections={[
        {
          id: "natureza",
          title: "O que é este serviço",
          body: (
            <>
              <p>
                O Protecção Rural é um protótipo criado por {RESPONSIBLE}. Serve para demonstrar um seguro agrícola paramétrico: o pagamento
                depende da chuva medida na zona da lavra, e não de uma vistoria.
              </p>
              <p>
                <strong>Não é uma oferta de seguro.</strong> Não é um site da NOSSA Seguros, não emite apólices válidas, não cobra prémios e não
                paga indemnizações reais. Os valores, séries de chuva e apólices mostrados são de demonstração.
              </p>
            </>
          ),
        },
        {
          id: "como-funciona",
          title: "Como funcionaria o seguro",
          body: (
            <ul>
              <li>Cada apólice cobre uma cultura, uma região e uma campanha agrícola.</li>
              <li>A adesão só é possível na janela de subscrição, que fecha antes de começar a medir a chuva, para ser justo com todos.</li>
              <li>
                A chuva é medida pela fonte combinada (estação do INAMET ou satélite corrigido) e confirmada por uma fonte independente. Se as
                fontes não concordarem ou faltarem dados, o caso é analisado por uma pessoa.
              </li>
              <li>O valor a receber sai de uma tabela conhecida antes de aderir, conforme a chuva medida. Valores em kwanzas inteiros.</li>
              <li>
                Se já for certo, a meio da época, que vai receber, pode ser pago um adiantamento; o restante é pago no fim, até 10 dias depois do
                fim da janela.
              </li>
            </ul>
          ),
        },
        {
          id: "risco-de-base",
          title: "Limitação importante: risco de base",
          body: (
            <p>
              O seguro olha para a chuva da zona, não para a sua lavra. Pode chover de forma diferente na sua lavra e o relevo também conta. Por
              isso pode perder a colheita e não receber, ou receber sem ter perdido. Se perder a colheita e não receber, pode reclamar e o caso é
              analisado.
            </p>
          ),
        },
        {
          id: "exclusoes",
          title: "O que não está coberto (produto piloto)",
          body: <p>Pragas, doenças, cheias, roubo, gado, lavras fora da região coberta e adesões fora da janela de subscrição.</p>,
        },
        {
          id: "uso",
          title: "Uso aceitável",
          body: (
            <ul>
              <li>Use apenas dados fictícios nesta demonstração.</li>
              <li>Não tente aceder a contas ou dados de outras pessoas nem contornar a segurança.</li>
              <li>Não use o serviço para fins ilegais ou para enganar terceiros.</li>
            </ul>
          ),
        },
        {
          id: "propriedade",
          title: "Marcas, imagens e conteúdos",
          body: (
            <>
              <p>
                O nome e o símbolo da NOSSA Seguros pertencem à NOSSA Seguros e aparecem apenas porque o hackathon é organizado por ela. Os nomes
                do INAMET, GGPEN, ITEL e das fontes de dados identificam a origem dos dados e não implicam parceria comercial.
              </p>
              <p>
                As fotografias de agricultores são imagens ilustrativas criadas para o protótipo e não retratam pessoas reais. Os mapas são ©
                colaboradores do OpenStreetMap (licença ODbL). Os dados de chuva CHIRPS são da UCSB Climate Hazards Center e os do ERA5-Land do
                Copernicus Climate Change Service, com as respectivas licenças. Os dados do INAMET são cedidos só para este desafio.
              </p>
            </>
          ),
        },
        {
          id: "responsabilidade",
          title: "Responsabilidade",
          body: (
            <p>
              Por ser um protótipo, o serviço é fornecido tal como está, sem garantia de disponibilidade. Nenhuma decisão financeira deve ser
              tomada com base nos valores aqui mostrados.
            </p>
          ),
        },
        {
          id: "dados",
          title: "Dados pessoais",
          body: (
            <p>
              O tratamento de dados segue a{" "}
              <Link href="/privacidade" className="underline underline-offset-4">
                Política de Privacidade
              </Link>
              .
            </p>
          ),
        },
        {
          id: "lei",
          title: "Lei aplicável e contacto",
          body: (
            <p>
              Aplica-se a lei da República de Angola. Dúvidas ou pedidos: através de {CONTACT}.
            </p>
          ),
        },
      ]}
    />
  );
}
