import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputInstance } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Clock, MessageSquareText } from "lucide-react-native";
import { API_MOCKING, hasCode, isApiClientError, useRequestOtp, useVerifyOtp } from "@/api";
import { SmsInbox } from "@/components/domain/SmsInbox";
import { Alert, ApiErrorAlert, Button, ScreenHeader, Sheet } from "@/components/ui";
import { formatCountdown } from "@/lib/dates";
import { homeAfterLogin } from "@/lib/navigation";
import { formatAoPhone } from "@/lib/phone";
import { clearPendingOtp, savePendingOtp } from "@/lib/pending-otp";
import { colors, fonts, motion, radius, useReducedMotion, contentColumn } from "@/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const LENGTH = 6;

type Params = { phone: string; requestId: string; resendInSec: string; attemptsLeft: string };

/** Segundos que faltam até `deadline` (ms), actualizado a cada segundo. */
function useSecondsLeft(deadline: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

/**
 * C1b · Confirmar telefone (RN-01): 6 caixas, reenvio após 60 s, expira em 5 min, 3 tentativas
 * (os números vêm da API). O código nunca vem da API: só na caixa de SMS simulada.
 */
export default function Codigo() {
  const insets = useSafeAreaInsets();
  const p = useLocalSearchParams<Params>();
  const phone = p.phone ?? "";
  const [requestId, setRequestId] = useState(p.requestId ?? "");
  const [resendAt, setResendAt] = useState(() => Date.now() + Number(p.resendInSec ?? 60) * 1000);
  // Expiração: decidida pela API (410 CODIGO_EXPIRADO). Não comparamos `expiresAt` com o relógio do
  // telemóvel: no modo demo vem no relógio simulado (2018/19), e no real o relógio do telemóvel pode estar errado.
  const [expired, setExpired] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(Number(p.attemptsLeft ?? 3));
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [smsOpen, setSmsOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const input = useRef<TextInputInstance>(null);
  /**
   * No iPad, a tecla «esconder teclado» tira o teclado mas o campo continua activo, e focus() não faz nada.
   * Se o campo ainda estiver activo, larga-o e volta a pegá-lo para o teclado aparecer outra vez.
   */
  const reopenKeyboard = () => {
    const el = input.current;
    if (!el) return;
    if (el.isFocused()) {
      el.blur();
      setTimeout(() => input.current?.focus(), 60);
    } else el.focus();
  };
  const [shakeX] = useState(() => new Animated.Value(0));
  const reduced = useReducedMotion();

  /** Abanão curto das caixas quando o código está errado (o texto do erro continua a ser o principal). */
  function shake() {
    if (reduced) return;
    shakeX.setValue(0);
    const step = (toValue: number) => Animated.timing(shakeX, { toValue, duration: motion.fast / 2, useNativeDriver: true });
    Animated.sequence([step(10), step(-10), step(6), step(-6), step(0)]).start();
  }

  const resendLeft = useSecondsLeft(resendAt);
  const blocked = attemptsLeft <= 0;

  const verify = useVerifyOtp();
  const resend = useRequestOtp();
  const phoneLabel = useMemo(() => `+244 ${formatAoPhone(phone)}`, [phone]);

  useEffect(() => {
    const t = setTimeout(() => input.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  /** `value` permite confirmar logo ao escrever o 6.º número (o teclado numérico do iOS não tem "Enter"). */
  function submit(value: string = code) {
    if (verify.isPending || leaving) return;
    if (value.length < LENGTH) {
      setLocalError("Escreva os 6 números do código.");
      return;
    }
    setLocalError(null);
    verify.mutate(
      { requestId, code: value },
      {
        onSuccess: async () => {
          setLeaving(true);
          await clearPendingOtp();
          const home = await homeAfterLogin().catch(() => "/lavra" as const);
          router.replace(home);
        },
        onError: (e) => {
          setCode("");
          shake();
          if (!isApiClientError(e)) return;
          if (e.attemptsLeft !== undefined) setAttemptsLeft(e.attemptsLeft);
          if (e.code === "CODIGO_EXPIRADO") setExpired(true);
          if (e.code === "OTP_BLOQUEADO") {
            setAttemptsLeft(0);
            if (e.retryInSec) setResendAt(Date.now() + e.retryInSec * 1000);
          }
        },
      },
    );
  }

  function askAgain() {
    resend.mutate(
      { phone },
      {
        onSuccess: (res) => {
          void savePendingOtp({ phone, requestId: res.requestId, attemptsLeft: res.attemptsLeft });
          setRequestId(res.requestId);
          setResendAt(Date.now() + res.resendInSec * 1000);
          setExpired(false);
          setAttemptsLeft(res.attemptsLeft);
          setCode("");
          setLocalError(null);
          verify.reset();
          input.current?.focus();
        },
        onError: (e) => {
          if (isApiClientError(e) && e.retryInSec) setResendAt(Date.now() + e.retryInSec * 1000);
        },
      },
    );
  }

  // Um só erro de cada vez: local → expirado → erro da API.
  let errorNode: React.ReactNode = null;
  if (localError) errorNode = <Alert tone="error">{localError}</Alert>;
  else if (verify.error) errorNode = <ApiErrorAlert error={verify.error} />;
  const hasError = Boolean(localError || verify.error || expired);
  const activeIndex = Math.min(code.length, LENGTH - 1);
  const canResend = resendLeft === 0 && !hasCode(resend.error, "OTP_BLOQUEADO");
  // C-Estados "Código OTP errado": o título muda para "Confirme o código".
  const wrongCode = hasCode(verify.error, "CODIGO_ERRADO");

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScreenHeader title="Confirmar telefone" back />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 24 + insets.bottom }, contentColumn]} keyboardShouldPersistTaps="handled">
        <View style={styles.intro}>
          <Text style={styles.h2} accessibilityRole="header">
            {wrongCode ? "Confirme o código" : "Escreva o código"}
          </Text>
          {wrongCode ? (
            <Text style={styles.lead}>Verifique a mensagem que recebeu por SMS.</Text>
          ) : (
            <Text style={styles.lead}>
              Enviámos um código de 6 números para <Text style={styles.strong}>{phoneLabel}</Text>.
            </Text>
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Código de 6 números</Text>
          <Animated.View style={{ transform: [{ translateX: shakeX }] }}>
          <Pressable onPress={reopenKeyboard} accessible={false} style={styles.boxes}>
            {Array.from({ length: LENGTH }, (_, i) => (
              <View
                key={i}
                style={[styles.box, focused && i === activeIndex && styles.boxActive, hasError && styles.boxError]}
                importantForAccessibility="no-hide-descendants"
                accessibilityElementsHidden
              >
                <Text style={styles.digit}>{code[i] ?? ""}</Text>
              </View>
            ))}
            <TextInput
              ref={input}
              value={code}
              onChangeText={(t) => {
                const next = t.replace(/\D/g, "").slice(0, LENGTH);
                setCode(next);
                setLocalError(null);
                if (next.length === LENGTH && code.length < LENGTH) submit(next);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onSubmitEditing={() => submit()}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={LENGTH}
              editable={!expired && !blocked}
              accessibilityLabel={`Código de 6 números. ${code.length} de 6 escritos.`}
              aria-invalid={hasError}
              caretHidden
              style={styles.hiddenInput}
            />
          </Pressable>
          </Animated.View>
          {errorNode ? <View accessibilityLiveRegion="polite">{errorNode}</View> : null}
        </View>

        {!canResend && resendLeft > 0 ? (
          <View style={styles.resendRow}>
            <Clock size={16} color={colors.text2} strokeWidth={1.75} />
            <Text style={styles.resendText}>Pode pedir outro código daqui a {formatCountdown(resendLeft)}</Text>
          </View>
        ) : (
          <Button variant="tertiary" label="Pedir outro código" loadingLabel="A pedir outro código…" loading={resend.isPending} onPress={askAgain} />
        )}
        {resend.error ? <ApiErrorAlert error={resend.error} /> : null}

        {API_MOCKING ? (
          <View style={styles.demo}>
            <View style={styles.demoRow}>
              <MessageSquareText size={20} color={colors.warning} strokeWidth={1.75} />
              <Text style={styles.demoText}>
                <Text style={styles.demoStrong}>Demonstração:</Text> o código aparece na caixa de SMS simulada.
              </Text>
            </View>
            <Button variant="secondary" size="sm" label="Abrir a caixa de SMS (simulada)" onPress={() => setSmsOpen(true)} />
          </View>
        ) : null}

        <View style={styles.actions}>
          <Button
            label="Confirmar"
            loadingLabel="A confirmar…"
            loading={verify.isPending || leaving}
            disabled={expired || blocked}
            onPress={() => submit()}
          />
        </View>
      </ScrollView>

      <Sheet visible={smsOpen} title="Caixa de SMS (simulada)" onClose={() => setSmsOpen(false)}>
        <SmsInbox phone={phone} />
      </Sheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flexGrow: 1, paddingTop: 28, paddingHorizontal: 24, paddingBottom: 24, gap: 22 },
  intro: { gap: 8 },
  h2: { fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 30, color: colors.text },
  lead: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text2 },
  strong: { fontFamily: fonts.bodySemibold, color: colors.text, fontVariant: ["tabular-nums"] },
  field: { gap: 10 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text },
  boxes: { flexDirection: "row", gap: 8 },
  box: {
    flex: 1,
    maxWidth: 52,
    height: 56,
    borderWidth: 1,
    borderColor: colors.text3,
    borderRadius: radius.control,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  boxActive: { borderWidth: 2, borderColor: colors.primary },
  boxError: { borderWidth: 2, borderColor: colors.error },
  digit: { fontFamily: fonts.bodyBold, fontSize: 22, color: colors.text, fontVariant: ["tabular-nums"] },
  hiddenInput: { position: "absolute", width: 1, height: 1, opacity: 0 },
  resendRow: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 24 },
  resendText: { fontFamily: fonts.body, fontSize: 14, color: colors.text2, fontVariant: ["tabular-nums"] },
  demo: {
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.warningStripe,
    backgroundColor: colors.warningBg,
  },
  demoRow: { flexDirection: "row", gap: 12, alignItems: "center" },
  demoText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.warningFg },
  demoStrong: { fontFamily: fonts.bodyBold },
  actions: { marginTop: "auto" },
});
