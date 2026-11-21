import type { Metadata } from "next";
import { CONTACT, LegalDoc } from "@/features/landing/legal-doc";

export const metadata: Metadata = {
  title: "Acessibilidade",
  description: "Compromisso de acessibilidade do Protecção Rural (WCAG 2.1 nível AA), limitações conhecidas e contacto.",
};

/** Declaração de acessibilidade (decisão 117). */
export default function AcessibilidadePage() {
  return (
    <LegalDoc
      title="Acessibilidade"
      intro={
        <p>
          Queremos que qualquer pessoa consiga usar o Protecção Rural, também com leitor de ecrã, só com o teclado, num telemóvel simples ou com
          pouca visão. O objectivo é o nível AA das WCAG 2.1.
        </p>
      }
      sections={[
        {
          id: "feito",
          title: "O que já fazemos",
          body: (
            <ul>
              <li>Contraste de texto de pelo menos 4,5:1 e de elementos gráficos de pelo menos 3:1.</li>
              <li>Navegação completa com o teclado, foco sempre visível e ligação «Saltar para o conteúdo».</li>
              <li>Botões, ligações e etiquetas de formulário reais; erros com ícone e uma frase que diz como corrigir.</li>
              <li>Estados com ícone e palavra, nunca só com cor.</li>
              <li>Áreas de toque de pelo menos 48 px no telemóvel.</li>
              <li>Imagens com texto alternativo; gráficos com descrição em texto.</li>
              <li>Animações curtas, que se desligam se o sistema pedir menos movimento.</li>
              <li>Funciona de 320 px de largura até ao computador, sem deslocação horizontal.</li>
              <li>Para quem não tem smartphone: menu USSD e avisos por SMS.</li>
            </ul>
          ),
        },
        {
          id: "limites",
          title: "Limitações conhecidas",
          body: (
            <ul>
              <li>O mapa da lavra é difícil de usar com leitor de ecrã; como alternativa, as coordenadas e o município aparecem em texto.</li>
              <li>Alguns gráficos do portal da seguradora têm a tabela de dados só no detalhe.</li>
            </ul>
          ),
        },
        {
          id: "contacto",
          title: "Encontrou uma barreira?",
          body: <p>Diga-nos através de {CONTACT}, com a página e o que aconteceu.</p>,
        },
      ]}
    />
  );
}
