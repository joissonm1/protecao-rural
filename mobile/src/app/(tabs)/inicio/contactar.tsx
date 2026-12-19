import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Bell, ChevronRight, MessageSquareText, Smartphone, Sprout, type LucideIcon } from "@/components/icons";
import { CONTACT, RESPONSIBLE } from "@shared/lib/legal/docs";
import { Reveal, ScreenHeader } from "@/components/ui";
import { colors, fonts, radius, contentColumn } from "@/theme";

/**
 * Contactar (decisão 132). Só canais que a plataforma tem de verdade: mensagem pela app (fica registada e é
 * respondida por escrito nos Avisos), *123# sem Internet e o contacto oficial do protótipo. Sem números de
 * telefone nem emails inventados (CLAUDE.md: não inventar contactos da empresa).
 */
export default function Contactar() {
  return (
    <View style={styles.root}>
      <ScreenHeader title="Contactar" back />
      <ScrollView contentContainerStyle={[styles.body, contentColumn]}>
        <View style={styles.intro}>
          <Text style={styles.title} accessibilityRole="header">
            Como podemos ajudar?
          </Text>
          <Text style={styles.text}>Escolha a forma mais fácil para si. As respostas aparecem nos seus Avisos.</Text>
        </View>

        <Reveal index={0}>
        <Option
          icon={Sprout}
          title="Perguntar ao assistente"
          text="Respostas na hora sobre a chuva, os pagamentos e como usar a app."
          onPress={() => router.push("/inicio/assistente")}
        />
        </Reveal>
        <Reveal index={1}>
        <Option
          icon={MessageSquareText}
          title="Escrever uma mensagem"
          text="Dúvida, problema com a apólice ou um pagamento. Fica registado e respondemos por escrito."
          onPress={() => router.navigate("/avisos/reclamacao")}
        />
        </Reveal>
        <Reveal index={2}>
        <Option
          icon={Smartphone}
          title="Sem Internet: marque *123#"
          text="Em qualquer telemóvel, mesmo sem dados. Veja a sua protecção e os pagamentos."
          onPress={() => router.push("/ussd")}
        />
        </Reveal>
        <Reveal index={3}>
        <Option
          icon={Bell}
          title="Ver os meus avisos"
          text="As respostas às suas mensagens e as novidades da apólice aparecem aqui."
          onPress={() => router.navigate("/avisos")}
        />
        </Reveal>

        <View style={styles.note}>
          <Text style={styles.noteTitle}>Quem responde</Text>
          <Text style={styles.noteText}>
            Este serviço é um protótipo criado por {RESPONSIBLE}. Para outros pedidos, use {CONTACT}.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Option({ icon: Icon, title, text, onPress }: { icon: LucideIcon; title: string; text: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${text}`} style={({ pressed }) => [styles.option, pressed && { opacity: 0.85 }]}>
      <View style={[styles.icon, { backgroundColor: colors.primaryDeep }]}>
        <Icon size={26} color={colors.accent} strokeWidth={1.75} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionText}>{text}</Text>
      </View>
      <ChevronRight size={20} color={colors.text3} strokeWidth={1.75} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 12, paddingBottom: 40 },
  flex: { flex: 1 },
  intro: { gap: 6, marginBottom: 8 },
  title: { fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 30, color: colors.text },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.text2 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 14,
    minHeight: 84,
  },
  icon: { width: 56, height: 56, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  optionTitle: { fontFamily: fonts.bodySemibold, fontSize: 16, color: colors.text },
  optionText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2, marginTop: 2 },
  note: { marginTop: 12, padding: 14, borderRadius: radius.card, backgroundColor: colors.neutralBg, gap: 4 },
  noteTitle: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text },
  noteText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.text2 },
});
