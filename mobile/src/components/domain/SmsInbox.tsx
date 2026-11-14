import { StyleSheet, Text, View } from "react-native";
import { MessageSquareText } from "lucide-react-native";
import { useSmsInbox } from "@/api";
import { Badge, EmptyState, Skeleton } from "@/components/ui";
import { formatDateTimeWat } from "@/lib/dates";
import { formatAoPhone } from "@/lib/phone";
import { colors, fonts, radius } from "@/theme";

/** Caixa de SMS simulada (RN-37: sempre marcada "Simulado"). O OTP só aparece aqui. */
export function SmsInbox({ phone }: { phone: string }) {
  const { data, isLoading } = useSmsInbox(phone);
  const list = [...(data ?? [])].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text style={styles.to}>SMS recebidos · +244 {formatAoPhone(phone)}</Text>
        <Badge label="Simulado" tone="warn" />
      </View>
      {isLoading ? (
        <Skeleton height={64} />
      ) : list.length === 0 ? (
        <View style={styles.empty}>
          <EmptyState icon={MessageSquareText} title="Sem mensagens" text="Ainda não chegou nenhum SMS a este número." />
        </View>
      ) : (
        list.map((m) => (
          <View key={m.id} style={styles.msg} accessible accessibilityLabel={`${formatDateTimeWat(m.at)}. ${m.text}`}>
            <Text style={styles.at}>{formatDateTimeWat(m.at)}</Text>
            <Text style={styles.text} selectable>
              {m.text}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  to: { flex: 1, fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.text, fontVariant: ["tabular-nums"] },
  empty: { minHeight: 260 },
  msg: { padding: 12, gap: 4, borderRadius: radius.card, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.borderSubtle },
  at: { fontFamily: fonts.body, fontSize: 12, color: colors.text2, fontVariant: ["tabular-nums"] },
  text: { fontFamily: fonts.mono, fontSize: 14, lineHeight: 20, color: colors.text },
});
