import type { ComponentType } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Ban,
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock,
  FileQuestion,
  Hourglass,
  Lock,
  MessageSquareText,
  Send,
  type LucideProps,
} from "lucide-react-native";
import type { ClaimStatus, Complaint, PaymentStatus, PolicyStatus } from "@shared/types";
import { colors, fonts, radius } from "@/theme";

export type BadgeTone = "ok" | "warn" | "err" | "info" | "neu" | "gray";

const tones: Record<BadgeTone, { bg: string; fg: string }> = {
  ok: { bg: colors.successBg, fg: colors.success },
  warn: { bg: colors.warningBg, fg: colors.warning },
  err: { bg: colors.errorBg, fg: colors.error },
  info: { bg: colors.infoBg, fg: colors.info },
  neu: { bg: colors.primaryTint, fg: colors.primary },
  gray: { bg: colors.neutralBg, fg: colors.text2 },
};

type Icon = ComponentType<LucideProps>;

export function Badge({ label, tone = "gray", icon: IconCmp }: { label: string; tone?: BadgeTone; icon?: Icon }) {
  const t = tones[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]} accessible accessibilityLabel={label}>
      {IconCmp ? <IconCmp size={14} color={t.fg} strokeWidth={2} /> : null}
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

type Entry = { label: string; tone: BadgeTone; icon: Icon };

/** Rótulos do cliente. Mesma lógica da web (src/components/shared/status-badge.tsx): ícone + palavra. */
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
    DADOS_INSUFICIENTES: { label: "Dados em confirmação", tone: "warn", icon: FileQuestion },
    DUPLICADO_REJEITADO: { label: "Duplicado rejeitado", tone: "gray", icon: Ban },
    SEM_PAGAMENTO: { label: "Sem pagamento", tone: "gray", icon: CircleDashed },
  } satisfies Record<ClaimStatus, Entry>,
  payment: {
    CONFIRMADO: { label: "Confirmado", tone: "ok", icon: CircleCheck },
    ENVIADO: { label: "Enviado", tone: "info", icon: Send },
    PENDENTE: { label: "Pendente", tone: "gray", icon: Hourglass },
    FALHADO: { label: "Falhado", tone: "err", icon: CircleX },
  } satisfies Record<PaymentStatus, Entry>,
  complaint: {
    EM_ANALISE: { label: "Em análise", tone: "info", icon: Clock },
    RESPONDIDA: { label: "Respondida", tone: "ok", icon: MessageSquareText },
  } satisfies Record<Complaint["status"], Entry>,
};

type Kind = keyof typeof STATUS;

export function StatusBadge<K extends Kind>({ kind, status }: { kind: K; status: keyof (typeof STATUS)[K] }) {
  const e = STATUS[kind][status] as Entry;
  return <Badge label={e.label} tone={e.tone} icon={e.icon} />;
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    minHeight: 26,
    paddingHorizontal: 10,
    borderRadius: radius.chip,
  },
  text: { fontFamily: fonts.bodySemibold, fontSize: 13, lineHeight: 18 },
});
