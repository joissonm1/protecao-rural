import { StatusBar } from "expo-status-bar";
import { useRef, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextInputInstance } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Check, ChevronRight, Lock, MessageSquareText, Sprout, Users } from "@/components/icons";
import type { OtpRequestResponse } from "@shared/types";
import { DEMO_ACCOUNTS } from "@shared/lib/cliente-constants";
import { API_MOCKING, hasCode, sessionEndReason, useRegister, useRequestOtp } from "@/api";
import { Alert, ApiErrorAlert, Button, TextField } from "@/components/ui";
import { formatAoPhone, isValidAoPhone, normalizeAoPhone, onlyDigits } from "@/lib/phone";
import { savePendingOtp } from "@/lib/pending-otp";
import { colors, fonts, radius, TOUCH_MIN, contentColumn } from "@/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTopInset } from "@/components/shell/insets";
import { usePrefs } from "@/lib/prefs";
import { Symbol } from "@/components/brand/Symbol";
import { LanguagePicker } from "@/components/brand/LanguagePicker";
import { useT } from "@/i18n";

type Errors = Partial<Record<"name" | "phone" | "documentId" | "consent", string>>;

/**
 * Cabeçalho com fotografia (decisão 141): lavra com agricultoras de costas, sem rostos (Unsplash, assets/fotos/CREDITOS.md), o símbolo próprio
 * e a língua. A NOSSA aparece só como selo.
 */
function PhotoHeader({ top }: { top: number }) {
  const { t } = useT();
  return (
    <View style={styles.photoWrap}>
      <Image source={require("../../../assets/fotos/lavoura.jpg")} style={styles.photo} resizeMode="cover" accessibilityLabel="Agricultoras a plantar numa lavra, de costas" />
      <View style={[styles.photoTop, { paddingTop: top + 8 }]}>
        <View style={styles.brandChip} accessible accessibilityRole="image" accessibilityLabel="Protecção Rural">
          <Symbol size={22} tone="onDark" />
          <Text style={styles.brandName}>Protecção Rural</Text>
        </View>
        <LanguagePicker tone="onPhoto" />
      </View>
      <Text style={styles.byNossa}>{t("common.byNossa")}</Text>
    </View>
  );
}

/** Escolha do perfil (decisão 143): agricultor (este ecrã) ou cooperativa (modo de demonstração). */
function RoleSwitch() {
  const { t } = useT();
  return (
    <View style={styles.roles} accessibilityRole="radiogroup" accessibilityLabel={t("role.title")}>
      <View style={[styles.role, styles.roleOn]} accessibilityRole="radio" accessibilityState={{ checked: true }}>
        <Sprout size={22} color={colors.primary} strokeWidth={1.75} />
        <Text style={[styles.roleText, styles.roleTextOn]}>{t("role.farmer")}</Text>
      </View>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: false }}
        accessibilityHint={t("role.coop.text")}
        onPress={() => router.push("/cooperativa")}
        style={({ pressed }) => [styles.role, pressed && { backgroundColor: colors.primaryTint }]}
      >
        <Users size={22} color={colors.text2} strokeWidth={1.75} />
        <Text style={styles.roleText}>{t("role.coop")}</Text>
      </Pressable>
    </View>
  );
}

/** C1 · Entrar ou registar (RN-01). Textos de design/screens/C1-Entrar.dc.html. */
export default function Entrar() {
  const insets = useSafeAreaInsets();
  const top = useTopInset();
  const { fim } = useLocalSearchParams<{ fim?: string }>();
  const expired = fim === "1" && sessionEndReason() === "EXPIROU";
  // Quem já entrou neste telemóvel (ou vem de sair/sessão expirada) começa em «Entrar»; o registo fica a um toque.
  const prefs = usePrefs();
  const [mode, setMode] = useState<"registar" | "entrar">(fim === "1" || prefs.hasAccount ? "entrar" : "registar");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [documentId, setDocumentId] = useState("");
  /** Consentimento informado (Lei n.º 22/11): obrigatório para criar conta. */
  const [consent, setConsent] = useState(false);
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
    if (mode === "registar" && !consent) e.consent = "Para criar a conta, aceite a Política de Privacidade.";
    return e;
  }

  function goToCode(res: OtpRequestResponse, digits: string) {
    void savePendingOtp({ phone: digits, requestId: res.requestId, attemptsLeft: res.attemptsLeft });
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
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 + insets.bottom }} keyboardShouldPersistTaps="handled">
      <StatusBar style="light" />
        <PhotoHeader top={top} />
        <View style={[styles.body, contentColumn]}>
        {/* Cooperativa só com dados fictícios (decisão 143): fora da app ligada à API real (decisão 155). */}
        {API_MOCKING ? <RoleSwitch /> : null}

        <View style={styles.intro}>
          <Text style={styles.h1} accessibilityRole="header">
            Proteja a colheita da sua lavra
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
            onChangeText={(t) => setPhone(normalizeAoPhone(t))}
            error={errors.phone}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            style={{ fontVariant: ["tabular-nums"] }}
            returnKeyType={mode === "registar" ? "next" : "done"}
            onSubmitEditing={() => (mode === "registar" ? docRef.current?.focus() : submit())}
          />
          {mode === "registar" ? (
            <TextField
              ref={docRef}
              label="N.º do documento de identificação"
              help={API_MOCKING ? "Na demonstração use um número fictício." : undefined}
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

        {mode === "registar" ? (
          <View style={styles.consentWrap}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: consent }}
              accessibilityLabel="Li a Política de Privacidade e aceito que os meus dados sejam usados só para o seguro"
              onPress={() => {
                setConsent((v) => !v);
                setErrors((e) => ({ ...e, consent: undefined }));
              }}
              style={styles.consentRow}
            >
              <View style={[styles.box, consent && styles.boxOn, errors.consent ? styles.boxErr : null]}>
                {consent ? <Check size={18} color={colors.surface} strokeWidth={2.5} /> : null}
              </View>
              <Text style={styles.consentText}>
                Li a Política de Privacidade e aceito que os meus dados (nome, telefone e documento) sejam usados só para simular, aderir e
                receber o seguro.
              </Text>
            </Pressable>
            <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: "/legal/[slug]", params: { slug: "privacidade" } })} style={styles.consentLink}>
              <Text style={styles.consentLinkText}>Ler a Política de Privacidade</Text>
            </Pressable>
            {errors.consent ? (
              <Text style={styles.consentError} accessibilityLiveRegion="polite">
                {errors.consent}
              </Text>
            ) : null}
          </View>
        ) : null}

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
          Pedimos só o necessário: nome, telefone e documento.{API_MOCKING ? " Nesta demonstração use dados fictícios." : ""}
        </Alert>

        <View style={styles.actions}>
          <Button label="Receber código por SMS" loadingLabel="A enviar o código…" loading={pending} onPress={submit} />
          <Button
            variant="tertiary"
            label={mode === "registar" ? "Já tenho conta? Entrar" : "Ainda não tenho conta? Registar"}
            onPress={toggleMode}
            disabled={pending}
          />
        </View>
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
  body: {
    flexGrow: 1,
    marginTop: -24,
    paddingTop: 24,
    paddingHorizontal: 24,
    gap: 24,
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  photoWrap: { height: 230, backgroundColor: colors.primaryDeep },
  photo: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  photoTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16 },
  brandChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primaryDeep,
    paddingLeft: 10,
    paddingRight: 14,
    paddingVertical: 8,
    borderRadius: radius.chip,
  },
  brandName: { fontFamily: fonts.displayBold, fontSize: 15, color: colors.surface },
  byNossa: {
    position: "absolute",
    left: 16,
    bottom: 36,
    fontFamily: fonts.bodySemibold,
    fontSize: 12,
    color: colors.surface,
    backgroundColor: "rgba(11,32,18,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: "hidden",
  },
  roles: { flexDirection: "row", gap: 8, padding: 4, backgroundColor: colors.neutralBg, borderRadius: 14 },
  role: { flex: 1, minHeight: TOUCH_MIN, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 11 },
  roleOn: { backgroundColor: colors.surface },
  roleText: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text2 },
  roleTextOn: { color: colors.primary },
  intro: { gap: 8 },
  h1: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 34, color: colors.text },
  lead: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text2 },
  form: { gap: 18 },
  actions: { marginTop: "auto", gap: 12 },
  consentWrap: { gap: 6 },
  consentRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, minHeight: TOUCH_MIN, paddingVertical: 4 },
  box: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: colors.text2, alignItems: "center", justifyContent: "center", marginTop: 1 },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  boxErr: { borderColor: colors.error },
  consentText: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.text },
  consentLink: { minHeight: TOUCH_MIN, justifyContent: "center", paddingLeft: 38 },
  consentLinkText: { fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.primary, textDecorationLine: "underline" },
  consentError: { fontFamily: fonts.body, fontSize: 14, color: colors.error, paddingLeft: 38 },
});
