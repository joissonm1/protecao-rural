import type { ReactNode } from "react";
import { Image, type ImageSourcePropType, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft } from "lucide-react-native";
import { useTopInset } from "@/components/shell/insets";
import { colors, fonts } from "@/theme";

/**
 * Cabeçalho com fotografia real (decisão 141): a foto a toda a largura, uma faixa escura em baixo para o texto
 * ler bem (sem gradiente) e o botão de voltar por cima. `children` vai dentro da faixa (por ex. o valor grande).
 */
export function PhotoHeader({
  photo,
  alt,
  title,
  back,
  height = 260,
  children,
}: {
  photo: ImageSourcePropType;
  alt: string;
  title: string;
  back?: boolean;
  height?: number;
  children?: ReactNode;
}) {
  const top = useTopInset();
  const focused = useIsFocused();
  return (
    <View style={[styles.wrap, { height: height + top }]}>
      {focused ? <StatusBar style="light" /> : null}
      <Image source={photo} style={styles.photo} resizeMode="cover" accessibilityLabel={alt} />
      <View style={[styles.top, { paddingTop: top + 8 }]}>
        {back ? (
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.navigate("/inicio"))}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={styles.round}
          >
            <ArrowLeft size={22} color={colors.surface} strokeWidth={1.75} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.band}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.primaryDeep, justifyContent: "space-between" },
  photo: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  top: { paddingHorizontal: 16, flexDirection: "row" },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryDeep, alignItems: "center", justifyContent: "center" },
  band: { backgroundColor: "rgba(11,32,18,0.62)", paddingHorizontal: 20, paddingTop: 14, paddingBottom: 18, gap: 4 },
  title: { fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 30, color: colors.surface },
});
