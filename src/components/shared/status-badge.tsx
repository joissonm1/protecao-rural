import {
  Archive,
  Ban,
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock,
  FileQuestion,
  GitCompareArrows,
  Hourglass,
  Lock,
  MessageSquareWarning,
  Pencil,
  Scale,
  Send,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import type {
  ClaimStatus,
  ExceptionReason,
  PaymentStatus,
  PolicyStatus,
  ProductVersionStatus,
  SourceStatus,
} from "@/types";

type Tone = NonNullable<BadgeProps["tone"]>;
type Entry = { label: string; tone: Tone; icon: LucideIcon };

/** Rótulos e tons tirados das telas. Regra do DS: o estado leva sempre ícone e palavra. */
const STATUS = {
  policy: {
    ACTIVA: { label: "Activa", tone: "ok", icon: CircleCheck },
    PENDENTE_PAGAMENTO: { label: "Pendente pagamento", tone: "warn", icon: Hourglass },
    EM_ANALISE: { label: "Em análise", tone: "info", icon: Clock },
    ENCERRADA: { label: "Encerrada", tone: "gray", icon: Lock },
    CANCELADA: { label: "Cancelada", tone: "gray", icon: Lock },
  } satisfies Record<PolicyStatus, Entry>,
  claim: {
    APROVADO: { label: "Aprovado", tone: "ok", icon: CircleCheck },
    EM_ANALISE: { label: "Em análise", tone: "info", icon: Clock },
    DADOS_INSUFICIENTES: { label: "Dados insuf.", tone: "warn", icon: FileQuestion },
    DUPLICADO_REJEITADO: { label: "Duplicado rejeitado", tone: "gray", icon: Ban },
    SEM_PAGAMENTO: { label: "Sem pagamento", tone: "gray", icon: CircleDashed },
  } satisfies Record<ClaimStatus, Entry>,
  payment: {
    CONFIRMADO: { label: "Confirmado", tone: "ok", icon: CircleCheck },
    ENVIADO: { label: "Enviado", tone: "info", icon: Send },
    PENDENTE: { label: "Pendente", tone: "gray", icon: Hourglass },
    FALHADO: { label: "Falhado", tone: "err", icon: CircleX },
  } satisfies Record<PaymentStatus, Entry>,
  source: {
    EM_DIA: { label: "Em dia", tone: "ok", icon: CircleCheck },
    ATRASADO: { label: "Atrasado", tone: "warn", icon: Clock },
    INDISPONIVEL: { label: "Indisponível", tone: "err", icon: CircleX },
    A_PEDIR_ACESSO: { label: "A pedir acesso", tone: "gray", icon: Hourglass },
  } satisfies Record<SourceStatus, Entry>,
  version: {
    RASCUNHO: { label: "Rascunho", tone: "warn", icon: Pencil },
    PUBLICADA: { label: "Em vigor", tone: "ok", icon: CircleCheck },
    SUBSTITUIDA: { label: "Arquivada", tone: "gray", icon: Archive },
    ARQUIVADA: { label: "Arquivada", tone: "gray", icon: Archive },
  } satisfies Record<ProductVersionStatus, Entry>,
  exception: {
    CONFLITO_FONTES: { label: "Conflito de fontes", tone: "info", icon: GitCompareArrows },
    DADOS_INSUFICIENTES: { label: "Dados insuficientes", tone: "warn", icon: FileQuestion },
    FONTE_INDISPONIVEL: { label: "Fonte indisponível", tone: "warn", icon: CircleX },
    RECLAMACAO: { label: "Reclamação", tone: "neu", icon: MessageSquareWarning },
    LIMITE_CARTEIRA: { label: "Limite de carteira", tone: "err", icon: Lock },
    SEGUNDA_OPINIAO: { label: "Segunda opinião", tone: "neu", icon: Sparkles },
    RISCO_DE_BASE: { label: "Risco de base", tone: "warn", icon: Scale },
  } satisfies Record<ExceptionReason, Entry>,
};

type Kind = keyof typeof STATUS;
type StatusOf<K extends Kind> = keyof (typeof STATUS)[K];

export function StatusBadge<K extends Kind>({
  kind,
  status,
  size,
  className,
}: {
  kind: K;
  status: StatusOf<K>;
  size?: BadgeProps["size"];
  className?: string;
}) {
  const e = (STATUS[kind] as Record<string, Entry>)[status as string];
  const Icon = e.icon;
  return (
    <Badge tone={e.tone} size={size} className={className}>
      <Icon aria-hidden />
      {e.label}
    </Badge>
  );
}

export const statusLabel = <K extends Kind>(kind: K, status: StatusOf<K>) =>
  (STATUS[kind] as Record<string, Entry>)[status as string].label;
