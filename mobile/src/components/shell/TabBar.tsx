import { useEffect, useState } from "react";
import { Animated, LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bell, House, ShieldCheck, type LucideIcon } from "@/components/icons";
import { colors, fonts, radius, shadow, useReducedMotion, useSideGutter } from "@/theme";
import { useT, type MsgKey } from "@/i18n";
import { BiText } from "@/components/ui/BiText";


/**
 * Barra inferior de 3 separadores (C5/C6/C7), decisão 145: pastilha verde a flutuar sobre a areia, com o
 * separador activo numa pastilha ouro com ícone e nome; os outros só com ícone e nome pequeno por baixo.
 * Nomes traduzidos (decisão 142). Ícones Phosphor: dois tons inactivos, cheios no activo.
 */
const ICONS: Record<string, LucideIcon> = { inicio: House, apolice: ShieldCheck, avisos: Bell };

export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const gutter = useSideGutter(); // iPad: a pastilha fica alinhada com a coluna central
  const { t } = useT();
  const LABELS: Record<string, MsgKey> = { inicio: "tabs.home", apolice: "tabs.policy", avisos: "tabs.notices" };

  useEffect(() => {
    if (!reduced) LayoutAnimation.configureNext(LayoutAnimation.create(200, "easeOut", "opacity"));
  }, [state.index, reduced]);

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12), paddingHorizontal: gutter + 20 }]}>
      <View style={styles.bar} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = LABELS[route.name] ? t(LABELS[route.name]) : typeof options.title === "string" ? options.title : route.name;
          const focused = state.index === index;
          const Icon = ICONS[route.name] ?? House;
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
              style={({ pressed }) => [styles.item, focused && styles.itemActive, pressed && { opacity: 0.8 }]}
            >
              <TabIcon focused={focused} reduced={reduced}>
                <Icon size={24} color={focused ? colors.primaryDeep : colors.sand} weight={focused ? "fill" : "duotone"} />
                {badge ? (
                  <View style={[styles.badge, focused && { borderColor: colors.accent }]}>
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                ) : null}
              </TabIcon>
              {focused && LABELS[route.name] ? (
                <BiText k={LABELS[route.name]} style={styles.labelActive} numberOfLines={1} />
              ) : (
                <Text numberOfLines={1} style={focused ? styles.labelActive : styles.label}>
                  {label}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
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

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.bg, paddingTop: 8 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    height: 68,
    paddingHorizontal: 8,
    gap: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryDeep,
    ...shadow.float,
  },
  item: { flex: 1, height: 52, alignItems: "center", justifyContent: "center", gap: 2, borderRadius: radius.pill },
  itemActive: { flex: 1.7, flexDirection: "row", gap: 8, backgroundColor: colors.accent },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 15, color: colors.sand },
  labelActive: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 18, color: colors.primaryDeep },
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
  badgeText: { color: colors.sand, fontSize: 10, lineHeight: 12, fontFamily: fonts.bodyBold },
});
