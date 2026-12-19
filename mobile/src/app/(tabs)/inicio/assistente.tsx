import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { ArrowRight, CloudRain, MessageSquareText, Phone, Send, Sprout } from "@/components/icons";
import { FadeIn, ScreenHeader } from "@/components/ui";
import { askAssistant, type ChatTurn } from "@/lib/assistant";
import { colors, contentColumn, fonts, motion, radius } from "@/theme";

/** Ids das mensagens (fora do componente: o compilador do React não aceita Date.now() durante o render). */
let seq = 0;
const nextId = (p: string) => `${p}${++seq}`;

const SUGGESTIONS = [
  { icon: CloudRain, text: "Como sei quanto choveu na minha zona?" },
  { icon: Sprout, text: "Quando é que recebo?" },
  { icon: MessageSquareText, text: "E se chover na zona mas não na minha lavra?" },
  { icon: Phone, text: "Como uso o *123#?" },
];

const NEXT = [
  { label: "Simular", go: () => router.navigate("/inicio/simular") },
  { label: "Ver a apólice", go: () => router.navigate("/apolice") },
];

/**
 * Assistente na app (decisão 168): a mesma IA da web, com sugestões, resposta a aparecer enquanto chega e passos
 * seguintes. Só informa: os valores certos estão no simulador e na apólice (a IA não decide nada, RN-85).
 */
export default function Assistente() {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  async function send(text = draft) {
    const q = text.trim();
    if (!q || busy) return;
    const history: ChatTurn[] = [...turns.filter((t) => t.text), { id: nextId("u"), role: "user", text: q }];
    const answerId = nextId("a");
    setTurns([...history, { id: answerId, role: "assistant", text: "" }]);
    setDraft("");
    setBusy(true);
    setFailed(false);
    abort.current = new AbortController();
    try {
      await askAssistant(history, (t) => setTurns((all) => all.map((m) => (m.id === answerId ? { ...m, text: t } : m))), abort.current.signal);
    } catch {
      setFailed(true);
      setTurns(history);
    } finally {
      setBusy(false);
    }
  }

  const lastUser = [...turns].reverse().find((t) => t.role === "user");
  const done = !busy && turns.at(-1)?.role === "assistant" && !!turns.at(-1)?.text;

  return (
    <View style={styles.root}>
      <ScreenHeader title="Assistente" back />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={8}>
        <ScrollView
          ref={scroll}
          contentContainerStyle={[styles.body, contentColumn]}
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
        >
          <Bubble from="assistant" text="Olá! Sou o assistente da Protecção Rural. Pergunte-me sobre a chuva, os pagamentos ou como usar a app." />

          {turns.length === 0 ? (
            <FadeIn delay={motion.stagger * 2}>
              <Text style={styles.caps}>Sugestões</Text>
              <View style={styles.suggestions}>
                {SUGGESTIONS.map(({ icon: Icon, text }) => (
                  <Pressable
                    key={text}
                    accessibilityRole="button"
                    onPress={() => send(text)}
                    style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
                  >
                    <Icon size={20} color={colors.primary} strokeWidth={1.75} />
                    <Text style={styles.suggestionText}>{text}</Text>
                    <ArrowRight size={16} color={colors.text3} />
                  </Pressable>
                ))}
              </View>
            </FadeIn>
          ) : (
            turns.map((t) =>
              t.role === "assistant" && !t.text ? (
                <FadeIn key={t.id}>
                  <Text style={styles.typing} accessibilityLiveRegion="polite">A escrever…</Text>
                </FadeIn>
              ) : (
                <FadeIn key={t.id}>
                  <Bubble from={t.role} text={t.text} />
                </FadeIn>
              ),
            )
          )}

          {done ? (
            <FadeIn>
              <View style={styles.next}>
                {NEXT.map((n) => (
                  <Pressable key={n.label} accessibilityRole="button" onPress={n.go} style={({ pressed }) => [styles.nextBtn, pressed && styles.pressed]}>
                    <Text style={styles.nextText}>{n.label}</Text>
                    <ArrowRight size={14} color={colors.primary} />
                  </Pressable>
                ))}
              </View>
            </FadeIn>
          ) : null}

          {failed ? (
            <View style={styles.error} accessibilityRole="alert">
              <Text style={styles.errorText}>Não foi possível responder agora.</Text>
              {lastUser ? (
                <Pressable accessibilityRole="button" onPress={() => { setTurns((all) => all.filter((m) => m.id !== lastUser.id)); void send(lastUser.text); }}>
                  <Text style={styles.retry}>Tentar de novo</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

        <View style={[styles.composer, contentColumn]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Escreva a sua pergunta…"
            placeholderTextColor={colors.text3}
            style={styles.input}
            multiline
            maxLength={500}
            accessibilityLabel="Escreva a sua pergunta"
            onSubmitEditing={() => send()}
            blurOnSubmit
            returnKeyType="send"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Enviar pergunta"
            disabled={!draft.trim() || busy}
            onPress={() => send()}
            style={({ pressed }) => [styles.sendBtn, (!draft.trim() || busy) && styles.sendOff, pressed && styles.pressed]}
          >
            <Send size={20} color={!draft.trim() || busy ? colors.text3 : colors.surface} />
          </Pressable>
        </View>
        <Text style={styles.disclaimer}>Informação orientativa. Os valores certos estão no simulador e na sua apólice.</Text>
      </KeyboardAvoidingView>
    </View>
  );
}

/** Texto com **negrito** e listas simples (o que a IA costuma devolver), sem biblioteca de Markdown. */
function Rich({ text, color }: { text: string; color: string }) {
  return (
    <View style={{ gap: 6 }}>
      {text.split(/\n{2,}|\n(?=[-*•] )/).map((block, i) => {
        const bullet = /^[-*•] /.test(block);
        const body = bullet ? block.replace(/^[-*•] /, "") : block;
        return (
          <Text key={i} style={[styles.msg, { color }]}>
            {bullet ? "• " : ""}
            {body.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <Text key={j} style={{ fontFamily: fonts.bodyBold }}>
                  {part.slice(2, -2)}
                </Text>
              ) : (
                part
              ),
            )}
          </Text>
        );
      })}
    </View>
  );
}

function Bubble({ from, text }: { from: "user" | "assistant"; text: string }) {
  const user = from === "user";
  return (
    <View style={[styles.row, user && styles.rowUser]}>
      {user ? null : (
        <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no">
          <Sprout size={16} color={colors.accent} strokeWidth={1.75} />
        </View>
      )}
      <View style={[styles.bubble, user ? styles.bubbleUser : styles.bubbleBot]} accessible accessibilityLabel={`${user ? "Você" : "Assistente"}: ${text}`}>
        <Rich text={text} color={user ? colors.surface : colors.text} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  caps: { fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.72, textTransform: "uppercase", color: colors.text2, marginTop: 4, marginBottom: 8 },
  suggestions: { gap: 8 },
  suggestion: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  suggestionText: { flex: 1, fontFamily: fonts.bodySemibold, fontSize: 15, color: colors.text },
  pressed: { opacity: 0.85, transform: [{ scale: motion.pressScale }] },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  rowUser: { justifyContent: "flex-end" },
  avatar: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primaryDeep, alignItems: "center", justifyContent: "center" },
  bubble: { maxWidth: "84%", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  bubbleBot: { backgroundColor: colors.surface, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: colors.border },
  bubbleUser: { backgroundColor: colors.primaryDeep, borderBottomRightRadius: 6 },
  msg: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  typing: { fontFamily: fonts.body, fontSize: 14, color: colors.text2, paddingLeft: 40 },
  next: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingLeft: 40 },
  nextBtn: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  nextText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },
  error: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: radius.card, backgroundColor: colors.errorBg },
  errorText: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.errorFg },
  retry: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.errorFg, textDecorationLine: "underline" },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: 10, paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    paddingHorizontal: 14,
    paddingTop: 13,
    paddingBottom: 13,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.text,
  },
  sendBtn: { width: 48, height: 48, borderRadius: radius.control, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  sendOff: { backgroundColor: colors.border },
  disclaimer: { fontFamily: fonts.body, fontSize: 12, color: colors.text2, textAlign: "center", paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10, backgroundColor: colors.surface },
});
