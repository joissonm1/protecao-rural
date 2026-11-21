import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT, LegalDoc, RESPONSIBLE } from "@/features/landing/legal-doc";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Que dados pessoais o protótipo Protecção Rural recolhe, para quê, durante quanto tempo e como exercer os seus direitos.",
};

/** Política de Privacidade (decisão 117). Lei n.º 22/11, de 17 de Junho (Protecção de Dados Pessoais, Angola). */
export default function PrivacidadePage() {
  return (
    <LegalDoc
      title="Política de Privacidade"
      intro={
        <>
          <p>
            Esta política explica que dados pessoais o Protecção Rural trata, para quê e que direitos tem. Segue a Lei n.º 22/11, de 17 de
            Junho, da Protecção de Dados Pessoais da República de Angola. A autoridade de controlo é a Agência de Protecção de Dados (APD).
          </p>
          <p>Resumo: pedimos só o necessário para o seguro, não vendemos dados, não usamos publicidade nem ferramentas de rastreio.</p>
        </>
      }
      sections={[
        {
          id: "responsavel",
          title: "Quem é o responsável",
          body: (
            <p>
              O responsável por este protótipo é {RESPONSIBLE}. Não é a NOSSA Seguros. Para qualquer pedido sobre os seus dados, contacte
              através de {CONTACT}.
            </p>
          ),
        },
        {
          id: "dados",
          title: "Que dados recolhemos (só os necessários)",
          body: (
            <>
              <p>Agricultor (app, web e USSD):</p>
              <ul>
                <li>Nome, número de telefone e número do documento de identificação (para criar a conta e emitir a apólice).</li>
                <li>Localização, área e cultura da lavra (para saber se a zona está coberta e medir a chuva no sítio certo).</li>
                <li>Capital escolhido, apólices, pagamentos e reclamações (para gerir o seguro).</li>
              </ul>
              <p>Equipa da seguradora (portal): email profissional, perfil (gestor ou operador) e registo das decisões tomadas.</p>
              <p>
                Não pedimos dados sensíveis (saúde, religião, etnia, opiniões políticas), não pedimos fotografias e não recolhemos a localização
                do telemóvel em segundo plano.
              </p>
            </>
          ),
        },
        {
          id: "finalidades",
          title: "Para que usamos os dados e com que fundamento",
          body: (
            <ul>
              <li>Simular, aderir, emitir a apólice e pagar a indemnização: execução do contrato de seguro que pede.</li>
              <li>Enviar SMS e avisos sobre a apólice e os pagamentos: execução do contrato.</li>
              <li>Registo de auditoria das decisões: obrigação legal e defesa de direitos.</li>
              <li>Criar a conta: o seu consentimento, que pode retirar a qualquer momento.</li>
            </ul>
          ),
        },
        {
          id: "prototipo",
          title: "O que acontece nesta demonstração",
          body: (
            <>
              <p>
                Nesta versão de demonstração não há servidor com os seus dados: o que escrever fica na memória do navegador (ou da app) e a sessão
                apaga-se quando fecha o separador. Use apenas dados fictícios.
              </p>
              <p>
                O mapa da lavra usa imagens do OpenStreetMap. Para as mostrar, o navegador pede-as aos servidores do OpenStreetMap, que vêem o
                endereço IP, como em qualquer site. Consulte a{" "}
                <a href="https://osmfoundation.org/wiki/Privacy_Policy" className="underline underline-offset-4">
                  política de privacidade da OpenStreetMap Foundation
                </a>
                .
              </p>
            </>
          ),
        },
        {
          id: "partilha",
          title: "Com quem partilhamos",
          body: (
            <>
              <p>Num serviço real, os dados só seriam partilhados com quem é preciso para o seguro funcionar:</p>
              <ul>
                <li>A seguradora que assume o risco.</li>
                <li>O patrocinador, só com números agregados (quantos agricultores e quanto foi pago), nunca com o seu nome.</li>
                <li>A operadora de carteira móvel ou o banco, só para fazer o pagamento.</li>
              </ul>
              <p>Não vendemos dados e não os usamos para publicidade.</p>
            </>
          ),
        },
        {
          id: "prazo",
          title: "Durante quanto tempo guardamos",
          body: (
            <p>
              Nesta demonstração, até fechar o separador. Num serviço real, durante a apólice e depois apenas pelo prazo que a lei dos seguros
              exige para registos e auditoria. A seguir, os dados são apagados ou tornados anónimos.
            </p>
          ),
        },
        {
          id: "direitos",
          title: "Os seus direitos",
          body: (
            <>
              <p>Pode pedir, sem custos:</p>
              <ul>
                <li>Acesso aos seus dados e cópia.</li>
                <li>Correcção de dados errados.</li>
                <li>Eliminação da conta e dos dados que não tenhamos de guardar por lei.</li>
                <li>Oposição ou limitação de um tratamento.</li>
                <li>Retirar o consentimento, sem afectar o que já foi feito antes.</li>
              </ul>
              <p>
                Faça o pedido através de {CONTACT}. Se não ficar satisfeito, pode apresentar queixa à Agência de Protecção de Dados (APD).
              </p>
            </>
          ),
        },
        {
          id: "seguranca",
          title: "Segurança",
          body: (
            <p>
              Ligações cifradas (HTTPS), palavras-passe guardadas com função de hash própria (argon2), acesso por perfil (agricultor, gestor e
              operador) e registo de auditoria que não pode ser alterado sem se notar. Nenhuma credencial está no código-fonte.
            </p>
          ),
        },
        {
          id: "menores",
          title: "Menores",
          body: <p>O serviço destina-se a maiores de 18 anos. Não recolhemos dados de menores de forma consciente.</p>,
        },
        {
          id: "cookies",
          title: "Cookies e armazenamento",
          body: (
            <p>
              Usamos só armazenamento estritamente necessário (sessão e preferências). Não há cookies de publicidade nem de análise. Detalhe em{" "}
              <Link href="/cookies" className="underline underline-offset-4">
                Cookies
              </Link>
              .
            </p>
          ),
        },
        {
          id: "alteracoes",
          title: "Alterações a esta política",
          body: <p>Se a política mudar, actualizamos a data no topo desta página. Mudanças importantes são avisadas no site e na app.</p>,
        },
      ]}
    />
  );
}
