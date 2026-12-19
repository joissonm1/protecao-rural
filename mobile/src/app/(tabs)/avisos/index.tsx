import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import {
  LayoutAnimation,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import {
  Bell,
  ChevronDown,
  ClipboardCheck,
  CloudRain,
  Hourglass,
  type LucideProps,
  MessageSquareWarning,
  Satellite,
  ShieldCheck,
  Wallet,
} from "@/components/icons";
import type {
  ClientClaim,
  ClientPolicy,
  NotificationKind,
  PaymentStatus,
} from "@shared/types";
import { SEASON } from "@shared/mocks/constants";
import {
  API_MOCKING,
  useClaims,
  useMarkNotificationsRead,
  useNotifications,
  usePolicies,
} from "@/api";
import {
  ApiErrorAlert,
  Badge,
  Button,
  EmptyState,
  Reveal,
  ScreenHeader,
  SeeMore,
  SeeMoreRow,
  Skeleton,
  StatusBadge,
} from "@/components/ui";
import { ArtNoNotices } from "@/components/art";
import { PlainExplanation } from "@/components/domain/PlainExplanation";
import { formatDateTimeWat, formatDateWat, seasonLabel } from "@/lib/dates";
import { formatKzNumber } from "@/lib/money";
import {
  colors,
  fonts,
  radius,
  contentColumn,
  useReducedMotion,
} from "@/theme";
import {
  advanceText,
  resultNone,
  resultRain,
} from "@shared/lib/copy/direction";

const ICONS: Record<NotificationKind, ComponentType<LucideProps>> = {
  APOLICE_EMITIDA: ShieldCheck,
  MONITORIZACAO: Satellite,
  ALERTA_CHUVA: CloudRain,
  RESULTADO: ClipboardCheck,
  PAGAMENTO: Wallet,
  DADOS_EM_CONFIRMACAO: Hourglass,
  RECLAMACAO: MessageSquareWarning,
};

/**
 * C7 · Avisos e indemnização. Textos de C7-Avisos.dc.html; mensagens vêm da API.
 * Decisões 141, 144 e 146: mensagens numa lista única (não um cartão cada), cada uma fechada com o título e a
 * data; abre-se ao tocar. A mais recente por ler vem aberta. Só as 4 mais recentes à vista, o resto num botão.
 * O pagamento em destaque, com a referência e a data em «Ver mais».
 */
const VISIBLE = 4;
export default function Avisos() {
  const notes = useNotifications();
  const policies = usePolicies();
  const policy = policies.data?.[0];
  const claims = useClaims(
    policy?.status === "ACTIVA" || policy?.status === "ENCERRADA"
      ? policy.id
      : undefined,
  );
  const markRead = useMarkNotificationsRead();
  // Avisos por ler quando o agricultor abriu o ecrã: guardam o ponto "não lida" durante esta visita, mesmo
  // depois de a API os marcar como lidos. Marcar ao ENTRAR (e não ao sair) garante que fica registado
  // também quando a sessão termina a seguir (antes, sair da conta a partir daqui deixava tudo por ler).
  const [seenUnread, setSeenUnread] = useState<Set<string> | null>(null);
  const focused = useRef(false);
  const [focusTick, setFocusTick] = useState(0);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      setFocusTick((t) => t + 1);
      return () => {
        focused.current = false;
        setSeenUnread(null);
      };
    }, []),
  );
  const unreadIds = (notes.data ?? []).filter((n) => !n.read).map((n) => n.id);
  const unreadKey = unreadIds.join(",");
  useEffect(() => {
    if (!focused.current || !unreadKey || notes.isPlaceholderData) return;
    const ids = unreadKey.split(",");
    setSeenUnread((prev) => new Set([...(prev ?? []), ...ids]));
    markRead.mutate({ ids });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unreadKey, notes.isPlaceholderData, focusTick]);
  const isUnread = (id: string, read: boolean) =>
    !read || Boolean(seenUnread?.has(id));

  const list = [...(notes.data ?? [])].sort((a, b) => b.at.localeCompare(a.at));
  const claim = claims.data?.[0];
  const reduced = useReducedMotion();
  // A mais recente por ler vem aberta; `toggled` guarda o que a pessoa abriu ou fechou à mão.
  const autoOpen = list.find((n) => isUnread(n.id, n.read))?.id;
  const [toggled, setOpen] = useState<Set<string>>(new Set());
  const open = { has: (id: string) => toggled.has(id) !== (id === autoOpen) };
  const [showAll, setShowAll] = useState(false);
  const animate = () => {
    if (!reduced)
      LayoutAnimation.configureNext(
        LayoutAnimation.create(220, "easeInEaseOut", "opacity"),
      );
  };
  const toggle = (id: string) => {
    animate();
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const shown = showAll ? list : list.slice(0, VISIBLE);

  return (
    <View style={styles.root}>
      <ScreenHeader title="Avisos" />
      <ScrollView
        contentContainerStyle={[styles.body, contentColumn]}
        refreshControl={
          <RefreshControl
            refreshing={notes.isRefetching}
            onRefresh={() => {
              void notes.refetch();
              void claims.refetch();
            }}
          />
        }
      >
        {policy && claim ? (
          <Reveal index={0}>
            <ClaimCard policy={policy} claim={claim} />
          </Reveal>
        ) : null}

        <Text style={styles.caps} accessibilityRole="header">
          Mensagens
        </Text>
        {notes.isLoading ? (
          <Skeleton height={200} rounded={radius.card} />
        ) : notes.error && !notes.data ? (
          <ApiErrorAlert error={notes.error} />
        ) : list.length === 0 ? (
          <View style={styles.empty}>
            <EmptyState
              icon={Bell}
              art={<ArtNoNotices width={200} />}
              title="Ainda não há avisos"
              text="As mensagens sobre a sua apólice, a chuva e os pagamentos aparecem aqui."
            />
          </View>
        ) : (
          <Reveal index={1}>
            <View accessibilityRole="list" style={styles.list}>
              {shown.map((n, i) => {
                const Icon = ICONS[n.kind] ?? Bell;
                const isOpen = open.has(n.id);
                const unread = isUnread(n.id, n.read);
                return (
                  <Pressable
                    key={n.id}
                    onPress={() => toggle(n.id)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: isOpen }}
                    accessibilityLabel={`${unread ? "Não lida. " : ""}${n.title}. ${formatDateTimeWat(n.at)}${isOpen ? `. ${n.text}` : ""}`}
                    style={({ pressed }) => [
                      styles.note,
                      pressed && { backgroundColor: colors.surfaceMuted },
                    ]}
                  >
                    {i > 0 ? <View style={styles.noteLine} /> : null}
                    <View
                      style={[styles.noteIcon, unread && styles.noteIconUnread]}
                    >
                      <Icon
                        size={20}
                        color={unread ? colors.primary : colors.sand}
                        weight={unread ? "fill" : "duotone"}
                      />
                    </View>
                    <View style={styles.flex}>
                      <View style={styles.noteHead}>
                        <Text
                          style={[
                            styles.noteTitle,
                            !unread && { fontFamily: fonts.bodySemibold },
                          ]}
                          numberOfLines={isOpen ? undefined : 1}
                        >
                          {n.title}
                        </Text>
                        <View style={isOpen ? styles.chevOpen : undefined}>
                          <ChevronDown size={18} color={colors.text2} />
                        </View>
                      </View>
                      <Text style={styles.noteAt}>
                        {formatDateTimeWat(n.at)}
                      </Text>
                      {isOpen ? (
                        <Text style={styles.noteText}>{n.text}</Text>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
              {list.length > VISIBLE ? (
                <Pressable
                  onPress={() => {
                    animate();
                    setShowAll((v) => !v);
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.more,
                    pressed && { backgroundColor: colors.surfaceMuted },
                  ]}
                >
                  <Text style={styles.moreText}>
                    {showAll
                      ? "Mostrar menos"
                      : `Ver mais antigos (${list.length - VISIBLE})`}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </Reveal>
        )}

        <View style={styles.links}>
          <Button
            variant="secondary"
            label="Pagamentos"
            onPress={() => router.push("/avisos/pagamentos")}
          />
          <Button
            variant="secondary"
            label="Fazer uma reclamação"
            onPress={() => router.push("/avisos/reclamacao")}
          />
        </View>
        {API_MOCKING ? (
          <Text style={styles.footnote}>
            Exemplo de demonstração: época {SEASON} repetida.
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const STEPS: { status: PaymentStatus; label: string }[] = [
  { status: "PENDENTE", label: "Pendente" },
  { status: "ENVIADO", label: "Enviado" },
  { status: "CONFIRMADO", label: "Confirmado" },
];

/** Cartão "Indemnização" (C7): valor, chuva, estado do pagamento com referência. Só depois da avaliação. */
function ClaimCard({
  policy,
  claim,
}: {
  policy: ClientPolicy;
  claim: ClientClaim;
}) {
  const pays = claim.status === "APROVADO" && claim.amount;
  const reached = claim.payment
    ? STEPS.findIndex((s) => s.status === claim.payment!.status)
    : -1;
  return (
    <View style={styles.claim} accessibilityLabel="Indemnização">
      <View style={styles.claimHead}>
        <Text style={styles.caps}>
          {claim.phase === "ADVANCE" ? "Adiantamento" : "Indemnização"}{" "}
          {seasonLabel(policy.windowStart)}
        </Text>
        {claim.payment ? (
          <StatusBadge kind="payment" status={claim.payment.status} />
        ) : (
          <StatusBadge kind="claim" status={claim.status} />
        )}
      </View>
      {pays ? (
        <>
          <View style={styles.amountRow}>
            <Text style={styles.amount}>{formatKzNumber(claim.amount!)}</Text>
            <Text style={styles.amountUnit}>Kz</Text>
          </View>
          {claim.explanation ? (
            <PlainExplanation
              explanation={claim.explanation}
              title={null}
              bare
            />
          ) : (
            <Text style={styles.text}>
              {claim.phase === "ADVANCE"
                ? advanceText(
                    policy.direction,
                    Math.round(claim.rainMm ?? 0),
                    policy.triggerMm,
                  )
                : `${resultRain(policy.direction, Math.round(claim.rainMm ?? 0), policy.triggerMm)}.`}
              {claim.phase !== "ADVANCE" && claim.alreadyPaidAdvance
                ? ` Já recebeu ${formatKzNumber(claim.alreadyPaidAdvance)} Kz de adiantamento; este é o restante.`
                : ""}
            </Text>
          )}
        </>
      ) : claim.explanation ? (
        <PlainExplanation explanation={claim.explanation} title={null} bare />
      ) : claim.status === "SEM_PAGAMENTO" ? (
        <Text style={styles.text}>
          {resultNone(
            policy.direction,
            Math.round(claim.rainMm ?? 0),
            policy.triggerMm,
          )}
        </Text>
      ) : (
        <Text style={styles.text}>
          O resultado da sua zona está em análise. Avisamos por SMS.
        </Text>
      )}
      {claim.payment ? (
        <>
          <View style={styles.steps} accessibilityLabel="Estado do pagamento">
            {claim.payment.status === "FALHADO" ? (
              <StatusBadge kind="payment" status="FALHADO" />
            ) : (
              STEPS.map((s, i) => (
                <View key={s.status} style={styles.stepItem}>
                  {i > 0 ? <Text style={styles.arrow}>→</Text> : null}
                  <Badge label={s.label} tone={i <= reached ? "ok" : "gray"} />
                </View>
              ))
            )}
          </View>
          <SeeMore>
            <SeeMoreRow k="Carteira" v="Unitel Money" />
            {claim.payment.reference ? (
              <SeeMoreRow k="Referência" v={claim.payment.reference} />
            ) : null}
            {claim.payment.at ? (
              <SeeMoreRow k="Data" v={formatDateWat(claim.payment.at)} />
            ) : null}
          </SeeMore>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 14, paddingBottom: 32 },
  caps: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.text2,
  },
  empty: { minHeight: 320 },
  list: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  note: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 72,
  },
  noteLine: {
    position: "absolute",
    top: 0,
    left: 70,
    right: 0,
    height: 1,
    backgroundColor: "rgba(20,48,87,0.1)",
  },
  noteIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  /** Por ler: disco ouro (ícone + peso do título dizem o estado, não só a cor). */
  noteIconUnread: { backgroundColor: colors.accent },
  flex: { flex: 1 },
  noteHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  noteTitle: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  chevOpen: { transform: [{ rotate: "180deg" }] },
  noteText: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
    marginTop: 8,
  },
  noteAt: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.text2,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  more: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(20,48,87,0.1)",
  },
  moreText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  links: { gap: 10, marginTop: 6 },
  footnote: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.text2,
    textAlign: "center",
  },
  claim: {
    gap: 12,
    padding: 20,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  claimHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  amountRow: { flexDirection: "row", alignItems: "baseline", gap: 6 },
  amount: {
    fontFamily: fonts.displayBold,
    fontSize: 40,
    lineHeight: 44,
    letterSpacing: -0.8,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
  amountUnit: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  text: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  strong: { fontFamily: fonts.bodyBold, fontVariant: ["tabular-nums"] },
  steps: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  stepItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  arrow: { color: colors.text2, fontSize: 12 },
  caption: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.text2,
    fontVariant: ["tabular-nums"],
  },
});
