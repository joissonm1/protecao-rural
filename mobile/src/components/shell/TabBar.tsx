import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TabGlyph, type TabGlyphName } from "@/components/art";
import { colors, fonts, useReducedMotion, useSideGutter } from "@/theme";
import { useT, type MsgKey } from "@/i18n";


/**
 * Barra inferior de 3 separadores (C5/C6/C7), decisões 130 e 141: verde-escuro com o activo a ouro do grão,
 * a assinatura visual da app. Ícones próprios (traço quando inactivo, preenchido quando activo) e uma placa
 * que desliza entre separadores. Nomes traduzidos (decisão 142).
 */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const gutter = useSideGutter(); // iPad: os 3 separadores ficam juntos ao centro, alinhados com a coluna
  const [outer, setOuter] = useState(0);
  const width = Math.max(0, outer - 2 * gutter);
  const [slide] = useState(() => new Animated.Value(state.index));

  useEffect(() => {
    if (reduced) {
      slide.setValue(state.index);
      return;
    }
    Animated.spring(slide, { toValue: state.index, speed: 18, bounciness: 0, useNativeDriver: true }).start();
  }, [state.index, reduced, slide]);

  const tabWidth = state.routes.length ? width / state.routes.length : 0;
  const { t } = useT();
  const LABELS: Record<string, MsgKey> = { inicio: "tabs.home", apolice: "tabs.policy", avisos: "tabs.notices" };

  return (
    <View
      style={[styles.bar, { paddingBottom: insets.bottom, paddingHorizontal: gutter }]}
      accessibilityRole="tablist"
      onLayout={(e) => setOuter(e.nativeEvent.layout.width)}
    >
      {tabWidth > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            {
              left: gutter + (tabWidth - PLATE_W) / 2,
              width: PLATE_W,
              transform: [{ translateX: Animated.multiply(slide, tabWidth) }],
            },
          ]}
        />
      ) : null}
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = LABELS[route.name] ? t(LABELS[route.name]) : typeof options.title === "string" ? options.title : route.name;
        const focused = state.index === index;
        const glyph = (["inicio", "apolice", "avisos"].includes(route.name) ? route.name : "inicio") as TabGlyphName;
        const color = focused ? colors.accent : colors.textOnDark;
        const badge = options.tabBarBadge;

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={badge ? `${label}, ${badge} por ler` : label}
            onPress={() => {
              const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}
          >
            <TabIcon focused={focused} reduced={reduced}>
              <TabGlyph name={glyph} active={focused} color={color} />
              {badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badge}</Text>
                </View>
              ) : null}
            </TabIcon>
            <Text style={[styles.label, { color, fontFamily: focused ? fonts.bodyBold : fonts.bodyMedium }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Ícone que cresce um pouco e volta quando o separador fica activo. */
function TabIcon({ focused, reduced, children }: { focused: boolean; reduced: boolean; children: React.ReactNode }) {
  const [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!focused || reduced) return;
    scale.setValue(0.85);
    Animated.spring(scale, { toValue: 1, bounciness: 0, useNativeDriver: true }).start();
  }, [focused, reduced, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

const PLATE_W = 60;

const styles = StyleSheet.create({
  bar: { flexDirection: "row", backgroundColor: colors.primaryDeep },
  item: { flex: 1, minHeight: 64, alignItems: "center", justifyContent: "center", gap: 3, paddingTop: 2 },
  indicator: {
    position: "absolute",
    top: 8,
    height: 32,
    borderRadius: 12,
    backgroundColor: "rgba(232,176,74,0.16)",
  },
  label: { fontSize: 11.5, letterSpacing: 0.2 },
  badge: {
    position: "absolute",
    top: -5,
    right: -11,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.primaryDeep,
    backgroundColor: colors.error,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: colors.surface, fontSize: 10, lineHeight: 12, fontFamily: fonts.bodyBold },
});
