import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextInputInstance } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { ChevronRight, Lock, MessageSquareText } from "lucide-react-native";
import type { OtpRequestResponse } from "@shared/types";
import { DEMO_ACCOUNTS } from "@shared/lib/cliente-constants";
import { API_MOCKING, hasCode, sessionEndReason, useRegister, useRequestOtp } from "@/api";
import { Alert, ApiErrorAlert, Button, TextField } from "@/components/ui";
import { formatAoPhone, isValidAoPhone, onlyDigits } from "@/lib/phone";
import { colors, fonts, radius, TOUCH_MIN } from "@/theme";

type Errors = Partial<Record<"name" | "phone" | "documentId", string>>;

/** Logótipo (escudo com espiga) tirado de C1-Entrar.dc.html. */
function Brand() {
  return (
    <View style={styles.brand} accessible accessibilityRole="image" accessibilityLabel="NOSSA Protecção Rural">
      <View style={styles.logo}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <Path d="M12 16V9" />
          <Path d="M12 12c-1.5 0-3-1-3-3 1.5 0 3 1 3 3z" />
          <Path d="M12 11c1.5 0 3-1 3-3-1.5 0-3 1-3 3z" />
        </Svg>
      </View>
      <View>
        <Text style={styles.brandName}>NOSSA</Text>
        <Text style={styles.brandSub}>Protecção Rural</Text>
      </View>
    </View>
  );
}

/** C1 · Entrar ou registar (RN-01). Textos de design/screens/C1-Entrar.dc.html. */
export default function Entrar() {
  const { fim } = useLocalSearchParams<{ fim?: string }>();
  const expired = fim === "1" && sessionEndReason() === "EXPIROU";
  const [mode, setMode] = useState<"registar" | "entrar">(fim === "1" ? "entrar" : "registar");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const phoneRef = useRef<TextInputInstance>(null);
  const docRef = useRef<TextInputInstance>(null);

  const register = useRegister();
  const requestOtp = useRequestOtp();
  const pending = register.isPending || requestOtp.isPending;
  const apiError = register.error ?? requestOtp.error;
  const alreadyRegistered = hasCode(register.error, "TELEFONE_JA_REGISTADO");

  function validate(): Errors {
    const e: Errors = {};
    const digits = onlyDigits(phone);
    if (mode === "registar" && name.trim().split(/\s+/).length < 2) e.name = "Escreva o nome e o apelido.";
    if (!isValidAoPhone(digits)) e.phone = "Escreva os 9 números do telefone, começando por 9.";
    if (mode === "registar" && documentId.trim().length < 6) e.documentId = "Escreva o número do documento (pelo menos 6 caracteres).";
    return e;
  }

  function goToCode(res: OtpRequestResponse, digits: string) {
    router.push({
      pathname: "/codigo",
      params: {
        phone: digits,
        requestId: res.requestId,
        resendInSec: String(res.resendInSec),
        attemptsLeft: String(res.attemptsLeft),
      },
    });
  }

  function submit() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    const digits = onlyDigits(phone);
    const askCode = () => requestOtp.mutate({ phone: digits }, { onSuccess: (res) => goToCode(res, digits) });
    if (mode === "registar") {
      // O registo cria a conta; o código é pedido a seguir (POST /auth/otp/request).
      register.mutate({ name: name.trim(), phone: digits, documentId: documentId.trim() }, { onSuccess: askCode });
    } else {
      askCode();
    }
  }

  function enterWithThisPhone() {
    register.reset();
    setMode("entrar");
    const digits = onlyDigits(phone);
    requestOtp.mutate({ phone: digits }, { onSuccess: (res) => goToCode(res, digits) });
  }

  function toggleMode() {
    register.reset();
    requestOtp.reset();
    setErrors({});
    setMode((m) => (m === "registar" ? "entrar" : "registar"));
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Brand />

        <View style={styles.intro}>
          <Text style={styles.h1} accessibilityRole="header">
            Proteja o seu massango contra a seca
          </Text>
          <Text style={styles.lead}>
            {mode === "registar"
              ? "Crie a sua conta com o número de telefone. Vai receber um código por SMS."
              : "Entre com o seu número de telefone. Vai receber um código por SMS."}
          </Text>
        </View>

        <View style={styles.form}>
          {mode === "registar" ? (
            <TextField
              label="Nome completo"
              value={name}
              onChangeText={setName}
              error={errors.name}
              autoComplete="name"
              textContentType="name"
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => phoneRef.current?.focus()}
            />
          ) : null}
          <TextField
            ref={phoneRef}
            label="Número de telefone"
            prefix="+244"
            value={formatAoPhone(phone)}
            onChangeText={(t) => setPhone(onlyDigits(t).slice(0, 9))}
            error={errors.phone}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={11}
            style={{ fontVariant: ["tabular-nums"] }}
            returnKeyType={mode === "registar" ? "next" : "done"}
            onSubmitEditing={() => (mode === "registar" ? docRef.current?.focus() : submit())}
          />
          {mode === "registar" ? (
            <TextField
              ref={docRef}
              label="N.º do documento de identificação"
              help="Na demonstração use um número fictício."
              value={documentId}
              onChangeText={(t) => setDocumentId(t.toUpperCase())}
              error={errors.documentId}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={submit}
            />
          ) : null}
        </View>

        {expired ? <Alert tone="info">A sua sessão terminou por estar 30 minutos sem actividade. Entre de novo.</Alert> : null}

        {apiError ? <ApiErrorAlert error={apiError} tone={alreadyRegistered ? "info" : "error"} /> : null}
        {alreadyRegistered ? (
          <Button variant="secondary" label="Entrar com este número" loadingLabel="A enviar o código…" loading={requestOtp.isPending} onPress={enterWithThisPhone} />
        ) : null}

        {API_MOCKING && mode === "entrar" ? (
          // Contas da demonstração (decisão 97): tocar num número preenche o telefone.
          <View style={styles.demo}>
            <View style={styles.demoRow}>
              <MessageSquareText size={20} color={colors.warning} strokeWidth={1.75} />
              <Text style={styles.demoText}>
                <Text style={styles.demoStrong}>Demonstração:</Text> estas contas já existem. Toque numa para a usar.
              </Text>
            </View>
            {DEMO_ACCOUNTS.map((a) => (
              <Pressable
                key={a.phone}
                accessibilityRole="button"
                accessibilityLabel={`Usar ${formatAoPhone(a.phone)}, ${a.name}: ${a.shows}`}
                onPress={() => setPhone(a.phone)}
                style={({ pressed }) => [styles.account, phone === a.phone && styles.accountOn, pressed && styles.accountPressed]}
              >
                <View style={styles.accountBody}>
                  <Text style={styles.accountPhone}>{formatAoPhone(a.phone)}</Text>
                  <Text style={styles.accountShows}>
                    {a.name} · {a.shows}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.warningFg} strokeWidth={1.75} />
              </Pressable>
            ))}
          </View>
        ) : null}

        <Alert tone="info" icon={<Lock size={20} color={colors.infoFg} strokeWidth={1.75} />}>
          Os seus dados ficam protegidos e só são usados para o seguro.
        </Alert>

        <View style={styles.actions}>
          <Button label="Receber código por SMS" loadingLabel="A enviar o código…" loading={pending} onPress={submit} />
          <Button
            variant="tertiary"
            label={mode === "registar" ? "Já tenho conta — entrar" : "Ainda não tenho conta — registar"}
            onPress={toggleMode}
            disabled={pending}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  demo: {
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.warningStripe,
    backgroundColor: colors.warningBg,
  },
  demoRow: { flexDirection: "row", gap: 12, alignItems: "center", marginBottom: 4 },
  demoText: { flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.warningFg },
  demoStrong: { fontFamily: fonts.bodyBold },
  account: {
    minHeight: TOUCH_MIN,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.warningStripe,
    backgroundColor: colors.surface,
  },
  accountOn: { borderWidth: 2, borderColor: colors.primary },
  accountPressed: { backgroundColor: colors.surfaceMuted },
  accountBody: { flex: 1, gap: 2 },
  accountPhone: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text, fontVariant: ["tabular-nums"] },
  accountShows: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flexGrow: 1, paddingTop: 28, paddingHorizontal: 24, paddingBottom: 24, gap: 24 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  brandName: { fontFamily: fonts.displayBold, fontSize: 15, letterSpacing: 0.3, color: colors.primary },
  brandSub: { fontFamily: fonts.bodySemibold, fontSize: 12, color: colors.secondary },
  intro: { gap: 8, marginTop: 8 },
  h1: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 34, color: colors.text },
  lead: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text2 },
  form: { gap: 18 },
  actions: { marginTop: "auto", gap: 12 },
});
