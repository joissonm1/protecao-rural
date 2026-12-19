import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, MessageSquareText, Smartphone } from "@/components/icons";
import type { ClientDemoPhase } from "@shared/types";
import { BACKEND_DEMO_PHONE, DEMO_CLIENT_PHONE } from "@shared/lib/cliente-constants";
import { API_MOCKING, logout, useClientClock, useSession, useSetClientClock } from "@/api";
import { SmsInbox } from "@/components/domain/SmsInbox";
import { Alert, ApiErrorAlert, Button, Card, ScreenHeader, Sheet } from "@/components/ui";
import { formatDateTimeWat } from "@/lib/dates";
import { colors, fonts, radius, TOUCH_MIN, contentColumn } from "@/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SEED_PHONE = API_MOCKING ? DEMO_CLIENT_PHONE : BACKEND_DEMO_PHONE;

const PHASES: { id: ClientDemoPhase; title: string; text: string }[] = [
  { id: "ADESAO", title: "Adesão", text: "Janela de subscrição aberta: simular, aceitar e pagar." },
  { id: "EPOCA", title: "Época das chuvas", text: "Cobertura a decorrer: a chuva está a ser medida." },
  { id: "RESULTADO", title: "Resultado", text: "Época avaliada: resultado e pagamento." },
];

/**
 * Menu de demonstração (aberto pela faixa SIMULADO; escondido da navegação).
 * Relógio do cliente: GET/POST /demo/client-clock (só mock). Mudar de fase refresca todas as queries.
 */
export default function Demo() {
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const session = useSession();
  const clock = useClientClock();
  const setClock = useSetClientClock();
  const [smsOpen, setSmsOpen] = useState(false);
  const phase = clock.data?.phase;
  const phone = session?.farmer.phone ?? SEED_PHONE;

  return (
    <View style={styles.root}>
      <ScreenHeader title="Demonstração" back inset={Platform.OS !== "ios"} />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 24 + insets.bottom }, contentColumn]}>
        <Alert tone="warn" title="Simulado.">
          Estes controlos só existem no modo de demonstração. Os dados mostrados são fictícios.
        </Alert>
        {!API_MOCKING ? <Alert tone="info">A app está ligada à API real: o relógio da demonstração não está disponível.</Alert> : null}

        <View accessibilityRole="radiogroup" accessibilityLabel="Fase do relógio da demonstração" style={styles.group}>
          <Text style={styles.caps}>Fase do relógio</Text>
          {clock.data ? <Text style={styles.optText}>Data da demonstração: {formatDateTimeWat(clock.data.now)}</Text> : null}
          {PHASES.map((p) => {
            const on = p.id === phase;
            const busy = setClock.isPending && setClock.variables?.phase === p.id;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on, busy }}
                disabled={!API_MOCKING || setClock.isPending}
                onPress={() => setClock.mutate({ phase: p.id })}
                style={({ pressed }) => [styles.option, on && styles.optionOn, pressed && !on && { backgroundColor: colors.surfaceMuted }]}
              >
                <View style={[styles.radio, on && { borderColor: colors.primary }]}>{on ? <View style={styles.dot} /> : null}</View>
                <View style={styles.flex}>
                  <Text style={styles.optTitle}>
                    {p.title}
                    {busy ? " · a mudar…" : ""}
                  </Text>
                  <Text style={styles.optText}>{p.text}</Text>
                </View>
              </Pressable>
            );
          })}
          {setClock.error ? <ApiErrorAlert error={setClock.error} /> : null}
          {clock.error ? <ApiErrorAlert error={clock.error} /> : null}
        </View>

        <Card style={styles.group}>
          <Text style={styles.caps}>Canal USSD e SMS</Text>
          <Text style={styles.optText}>Ver o seguro como num telemóvel simples: marcar *123# e ler os SMS recebidos.</Text>
          <Button
            variant="secondary"
            label="Abrir simulador USSD"
            icon={<Smartphone size={20} color={colors.primary} strokeWidth={1.75} />}
            onPress={() => router.push("/ussd")}
          />
          <Button
            variant="secondary"
            label="Mensagens SMS"
            icon={<MessageSquareText size={20} color={colors.primary} strokeWidth={1.75} />}
            onPress={() => setSmsOpen(true)}
            disabled={!API_MOCKING}
          />
        </Card>

        {session ? (
          <Button
            variant="tertiary"
            label="Sair da conta"
            icon={<LogOut size={18} color={colors.primary} strokeWidth={1.75} />}
            onPress={async () => {
              await logout(qc);
              router.replace({ pathname: "/entrar", params: { fim: "1" } });
            }}
          />
        ) : null}
      </ScrollView>

      <Sheet visible={smsOpen} title="Mensagens SMS" onClose={() => setSmsOpen(false)}>
        <SmsInbox phone={phone} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 24, gap: 20 },
  group: { gap: 10 },
  caps: { fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.72, textTransform: "uppercase", color: colors.text2 },
  option: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    minHeight: TOUCH_MIN,
    padding: 14,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primaryTint },
  radio: { width: 22, height: 22, marginTop: 1, borderRadius: 11, borderWidth: 2, borderColor: colors.text3, alignItems: "center", justifyContent: "center" },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  flex: { flex: 1, gap: 2 },
  optTitle: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.text },
  optText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.text2 },
});
