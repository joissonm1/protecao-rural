import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { CONTACT, LEGAL_DOCS, LEGAL_UPDATED, RESPONSIBLE, type LegalBlock, type LegalSlug, type LegalText } from "@shared/lib/legal/docs";
import { EmptyState, ScreenHeader } from "@/components/ui";
import { colors, fonts, radius, contentColumn } from "@/theme";
import { FileText } from "lucide-react-native";

/**
 * Informação legal dentro da app (decisão 132): o mesmo texto da web (src/lib/legal), sem precisar do site
 * nem de Internet. Ligações para outra página legal abrem-na aqui; endereços externos abrem o navegador.
 */
export default function LegalScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const doc = slug && slug in LEGAL_DOCS ? LEGAL_DOCS[slug as LegalSlug] : null;

  if (!doc)
    return (
      <View style={styles.root}>
        <ScreenHeader title="Informação legal" back />
        <EmptyState icon={FileText} title="Página não encontrada" text="Volte ao Perfil e escolha outra vez." />
      </View>
    );

  return (
    <View style={styles.root}>
      <ScreenHeader title={doc.title} back />
      <ScrollView contentContainerStyle={[styles.body, contentColumn]}>
        <Text style={styles.updated}>Última actualização: {LEGAL_UPDATED}</Text>
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            <Text style={styles.bold}>Protótipo.</Text> Esta app é um protótipo do Hackathon NOSSA Seguros · ITEL 2026. Não é uma app oficial
            da NOSSA Seguros, não vende apólices e não faz cobranças nem pagamentos reais. Use apenas dados fictícios.
          </Text>
        </View>

        <Blocks blocks={doc.intro} />

        {doc.sections.map((s, i) => (
          <View key={s.id} style={styles.section}>
            <Text style={styles.h2} accessibilityRole="header">
              {i + 1}. {s.title}
            </Text>
            <Blocks blocks={s.blocks} />
          </View>
        ))}

        <Text style={styles.footer}>
          Responsável: {RESPONSIBLE}. Pedidos e dúvidas: {CONTACT}.
        </Text>
      </ScrollView>
    </View>
  );
}

function Blocks({ blocks }: { blocks: LegalBlock[] }) {
  return (
    <View style={styles.blocks}>
      {blocks.map((b, i) =>
        "p" in b ? (
          <Text key={i} style={styles.p}>
            <Inline text={b.p} />
          </Text>
        ) : "ul" in b ? (
          <View key={i} style={styles.ul}>
            {b.ul.map((t, j) => (
              <View key={j} style={styles.li}>
                <Text style={styles.bullet}>•</Text>
                <Text style={[styles.p, styles.flex]}>
                  <Inline text={t} />
                </Text>
              </View>
            ))}
          </View>
        ) : (
          // Tabela da web em cartões: uma linha por item, cabeçalho como rótulo (lê-se bem num ecrã estreito).
          <View key={i} style={styles.ul} accessibilityLabel={b.table.caption}>
            {b.table.rows.map((r) => (
              <View key={r[0]} style={styles.row}>
                {r.map((c, j) => (
                  <View key={j} style={styles.cell}>
                    <Text style={styles.label}>{b.table.head[j]}</Text>
                    <Text style={[styles.p, j === b.table.mono && styles.mono]}>{c}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        ),
      )}
    </View>
  );
}

function Inline({ text }: { text: LegalText }) {
  if (typeof text === "string") return <>{text}</>;
  return (
    <>
      {text.map((x, i) =>
        typeof x === "string" ? (
          x
        ) : "b" in x ? (
          <Text key={i} style={styles.bold}>
            {x.b}
          </Text>
        ) : (
          <Text
            key={i}
            style={styles.link}
            accessibilityRole="link"
            onPress={() => {
              const slug = x.href.replace(/^\//, "");
              if (x.href.startsWith("/") && slug in LEGAL_DOCS) router.push({ pathname: "/legal/[slug]", params: { slug } });
              else void Linking.openURL(x.href);
            }}
          >
            {x.a}
          </Text>
        ),
      )}
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { padding: 20, gap: 20, paddingBottom: 40 },
  flex: { flex: 1 },
  updated: { fontFamily: fonts.body, fontSize: 14, color: colors.text2 },
  notice: { backgroundColor: colors.warningBg, borderRadius: radius.card, padding: 14 },
  noticeText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.warningFg },
  section: { gap: 10 },
  h2: { fontFamily: fonts.displayBold, fontSize: 19, lineHeight: 25, color: colors.primary },
  blocks: { gap: 12 },
  p: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text },
  bold: { fontFamily: fonts.bodyBold },
  link: { color: colors.primary, textDecorationLine: "underline" },
  ul: { gap: 8 },
  li: { flexDirection: "row", gap: 10, paddingRight: 4 },
  bullet: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 24, color: colors.secondary },
  row: { backgroundColor: colors.surface, borderRadius: radius.card, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, padding: 14, gap: 10 },
  cell: { gap: 2 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 12, letterSpacing: 0.6, textTransform: "uppercase", color: colors.text2 },
  mono: { fontFamily: "Menlo", fontSize: 14 },
  footer: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.text2 },
});
