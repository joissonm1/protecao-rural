import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useTopInset } from "@/components/shell/insets";
import { colors, fonts, radius, TOUCH_MIN, useSideGutter } from "@/theme";

/**
 * Cabeçalho branco de 60 px com "Voltar" opcional e acção à direita (C1b, C2, C3…).
 * Estende-se por baixo da Dynamic Island (`useTopInset`), a não ser com `inset={false}` (ecrãs em folha modal).
 */
export function ScreenHeader({
  title,
  back,
  onBack,
  right,
  inset = true,
}: {
  title: string;
  /** Mostrar o botão Voltar. */
  back?: boolean;
  onBack?: () => void;
  right?: ReactNode;
  /** Deixar a margem do topo (Dynamic Island). `false` numa folha modal, que já começa abaixo dela. */
  inset?: boolean;
}) {
  const top = useTopInset();
  const pad = inset ? top : 0;
  const gutter = useSideGutter(); // iPad: título alinhado com a coluna do conteúdo
  return (
    <View style={[styles.header, pad ? { paddingTop: pad, minHeight: 60 + pad } : null, gutter ? { paddingHorizontal: 20 + gutter } : null]}>
      {back ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          hitSlop={4}
          onPress={onBack ?? (() => (router.canGoBack() ? router.back() : undefined))}
          style={({ pressed }) => [styles.back, pressed && { backgroundColor: colors.primaryTint }]}
        >
          <ArrowLeft size={22} color={colors.primary} strokeWidth={2} />
        </Pressable>
      ) : null}
      <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
        {title}
      </Text>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  back: {
    width: TOUCH_MIN,
    height: TOUCH_MIN,
    marginLeft: -12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.control,
  },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 18, color: colors.text },
  right: { alignSelf: "center", flexShrink: 0 },
});
