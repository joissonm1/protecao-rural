import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Delete } from "@/components/icons";
import { BACKEND_DEMO_PHONE, DEMO_CLIENT_PHONE } from "@shared/lib/cliente-constants";
import { API_MOCKING, useSession, useUssd } from "@/api";
import { SmsInbox } from "@/components/domain/SmsInbox";
import { Button, Card, ScreenHeader, TextField } from "@/components/ui";
import { formatAoPhone, isValidAoPhone, normalizeAoPhone } from "@/lib/phone";
import { USSD_KEYS, USSD_SERVICE_CODE, USSD_SESSION_SEC, isServiceCode, newSessionId, nextText, parseUssd, secondsLeft } from "@/lib/ussd";
import { colors, fonts, radius, contentColumn } from "@/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SEED_PHONE = API_MOCKING ? DEMO_CLIENT_PHONE : BACKEND_DEMO_PHONE;

type Status = "idle" | "active" | "ended" | "expired" | "cancelled" | "error";

/* Ecrãs locais do telefone (fora da sessão): como num telefone simples, sem acentos. Iguais à web. */
const LOCAL = {
  idle: `Marque ${USSD_SERVICE_CODE}\ne prima Ligar.`,
  unknown: `Codigo desconhecido.\nMarque ${USSD_SERVICE_CODE}.`,
  expired: `Sessao expirada.\nMarque ${USSD_SERVICE_CODE} de novo.`,
  cancelled: `Sessao cancelada.\nMarque ${USSD_SERVICE_CODE} de novo.`,
  error: "Falha de rede.\nTente de novo.",
};

const STATUS_LABEL: Record<Status, string> = {
  idle: "Pronto",
  active: "Em sessão",
  ended: "Sessão terminada",
  expired: "Sessão expirada",
  cancelled: "Sessão cancelada",
  error: "Sem ligação",
};

const MAX_TYPED = 24;

/**
 * Simulador USSD + SMS (USSD-Simulador.dc.html), aberto pelo menu de demonstração.
 * Menu e respostas vêm sempre da API (`POST /ussd/session`, texto CON/END); ≤ 160 caracteres, 180 s.
 */
export default function Ussd() {
  const insets = useSafeAreaInsets();
  const session = useSession();
  const ussd = useUssd();
  const [phone, setPhone] = useState(session?.farmer.phone ?? SEED_PHONE);
  const [status, setStatus] = useState<Status>("idle");
  const [screen, setScreen] = useState(LOCAL.idle);
  const [typed, setTyped] = useState(USSD_SERVICE_CODE);
  const [prefilled, setPrefilled] = useState(true);
  const [text, setText] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const sid = useRef<string | null>(null);

  const inSession = status === "active";
  const left = startedAt === null ? USSD_SESSION_SEC : secondsLeft(startedAt, now);

  const close = useCallback((s: Exclude<Status, "active">, body: string) => {
    sid.current = null;
    setStatus(s);
    setScreen(body);
    setTyped(USSD_SERVICE_CODE);
    setPrefilled(true);
    setStartedAt(null);
  }, []);

  useEffect(() => {
    if (status !== "active" || startedAt === null) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (secondsLeft(startedAt, t) === 0) close("expired", LOCAL.expired);
    }, 1000);
    return () => clearInterval(id);
  }, [status, startedAt, close]);

  function send(sessionId: string, body: string) {
    ussd.mutate(
      { sessionId, phoneNumber: `+244${phone}`, serviceCode: USSD_SERVICE_CODE, text: body },
      {
        onSuccess: (raw) => {
          if (sid.current !== sessionId) return;
          const r = parseUssd(raw);
          if (r.more) setScreen(r.body);
          else close("ended", r.body);
        },
        onError: () => {
          if (sid.current === sessionId) close("error", LOCAL.error);
        },
      },
    );
  }

  function dial() {
    if (!isServiceCode(typed)) return close("idle", LOCAL.unknown);
    const sessionId = newSessionId();
    const t = Date.now();
    sid.current = sessionId;
    setNow(t);
    setStatus("active");
    setText("");
    setTyped("");
    setPrefilled(false);
    setStartedAt(t);
    setScreen("A ligar...");
    send(sessionId, "");
  }

  function reply() {
    if (!sid.current || ussd.isPending || typed === "") return;
    const next = nextText(text, typed);
    setText(next);
    setTyped("");
    send(sid.current, next);
  }

  function cancel() {
    if (inSession) close("cancelled", LOCAL.cancelled);
    else {
      setTyped("");
      setPrefilled(false);
    }
  }

  const press = (k: string) => {
    setTyped((t) => (prefilled ? k : t + k).slice(0, MAX_TYPED));
    setPrefilled(false);
  };
  const backspace = () => {
    setTyped((t) => (prefilled ? "" : t.slice(0, -1)));
    setPrefilled(false);
  };

  const shown = ussd.isPending && inSession ? (text === "" ? "A ligar..." : "A enviar...") : screen;
  const phoneOk = isValidAoPhone(phone);

  return (
    <View style={styles.root}>
      <ScreenHeader title="Menu USSD *123#" back />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 32 + insets.bottom }, contentColumn]} keyboardShouldPersistTaps="handled">
        <Text style={styles.lead}>O mesmo seguro, pela mesma API, num telefone simples. Cada ecrã cabe em 160 caracteres, sem acentos; a sessão expira em 180 segundos.</Text>

        <TextField
          label="Telefone"
          prefix="+244"
          value={formatAoPhone(phone)}
          onChangeText={(t) => setPhone(normalizeAoPhone(t))}
          keyboardType="phone-pad"
          editable={!inSession}
          error={phoneOk ? null : "Escreva os 9 números do telefone, começando por 9."}
        />

        <View style={styles.phone}>
          <View style={styles.lcd} accessibilityLiveRegion="polite" accessible accessibilityLabel={`Ecrã do telefone: ${shown}`}>
            <View style={styles.lcdTop}>
              <Text style={styles.lcdSmall}>Unitel</Text>
              <Text style={styles.lcdSmall}>{inSession ? `Sessao ${left}s` : STATUS_LABEL[status]}</Text>
            </View>
            <Text style={styles.lcdText}>{shown}</Text>
            <View style={styles.lcdTop}>
              <Text style={styles.lcdTyped}>&gt; {typed}</Text>
              <Text style={styles.lcdSmall}>{inSession ? "Resposta" : "Número a marcar"}</Text>
            </View>
          </View>

          <View style={styles.keys}>
            {USSD_KEYS.map((k) => (
              <Pressable key={k} accessibilityRole="button" accessibilityLabel={`Tecla ${k}`} onPress={() => press(k)} style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}>
                <Text style={styles.keyText}>{k}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" onPress={cancel} style={({ pressed }) => [styles.soft, styles.flex, pressed && styles.keyPressed]}>
              <Text style={styles.softText}>Cancelar</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Apagar" onPress={backspace} style={({ pressed }) => [styles.del, pressed && styles.keyPressed]}>
              <Delete size={22} color={colors.sand} />
            </Pressable>
            <Button
              size="sm"
              label={inSession ? "Enviar" : "Ligar"}
              style={styles.flex}
              block={false}
              disabled={!phoneOk || (inSession && (typed === "" || ussd.isPending))}
              onPress={inSession ? reply : dial}
            />
          </View>
          <Text style={styles.hint}>Marque {USSD_SERVICE_CODE} e prima Ligar. Código e nome do serviço ilustrativos.</Text>
        </View>

        {phoneOk ? (
          <Card>
            <SmsInbox phone={phone} />
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}

/** Telefone simples (decisão 147): corpo verde quase negro, teclas em areia translúcida, ecrã LCD esverdeado. */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 18, paddingBottom: 32 },
  lead: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.text2 },
  phone: { gap: 14, padding: 18, borderRadius: 32, backgroundColor: colors.primaryInk },
  lcd: { minHeight: 200, padding: 14, gap: 10, borderRadius: 16, backgroundColor: "#dde5c6" },
  lcdTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  lcdSmall: { fontFamily: fonts.mono, fontSize: 12, color: "#3d4a2a" },
  lcdText: { flex: 1, fontFamily: fonts.mono, fontSize: 15, lineHeight: 21, color: colors.primaryInk },
  lcdTyped: { fontFamily: fonts.mono, fontSize: 15, color: colors.primaryInk },
  keys: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "space-between" },
  key: { width: "31%", minHeight: 52, borderRadius: radius.pill, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  keyPressed: { backgroundColor: "rgba(255,255,255,0.24)" },
  keyText: { fontFamily: fonts.displayBold, fontSize: 22, color: colors.sand },
  actions: { flexDirection: "row", gap: 8, alignItems: "center" },
  flex: { flex: 1 },
  soft: { minHeight: 48, borderRadius: radius.pill, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  softText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.sand },
  del: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" },
  hint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: "rgba(255,255,255,0.75)", textAlign: "center" },
});
