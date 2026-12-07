import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bell, House, Shield } from "lucide-react-native";
import { colors, fonts, useReducedMotion, useSideGutter } from "@/theme";

const ICONS = { inicio: House, apolice: Shield, avisos: Bell } as const;

/**
 * Barra inferior de 3 separadores (C5/C6/C7): 72 px, activo a azul com traço em cima.
 * O traço desliza até ao separador escolhido e o ícone dá um pequeno salto (theme/motion.ts).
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
              left: gutter + tabWidth * 0.3,
              width: tabWidth * 0.4,
              transform: [{ translateX: Animated.multiply(slide, tabWidth) }],
            },
          ]}
        />
      ) : null}
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = typeof options.title === "string" ? options.title : route.name;
        const focused = state.index === index;
        const Icon = ICONS[route.name as keyof typeof ICONS] ?? House;
        const color = focused ? colors.primary : colors.text2;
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
            style={({ pressed }) => [styles.item, pressed && { backgroundColor: colors.surfaceMuted }]}
          >
            <TabIcon focused={focused} reduced={reduced}>
              <Icon size={24} color={color} strokeWidth={focused ? 2.25 : 1.75} />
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

const styles = StyleSheet.create({
  bar: { flexDirection: "row", backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  item: { flex: 1, minHeight: 72, alignItems: "center", justifyContent: "center", gap: 4 },
  indicator: {
    position: "absolute",
    top: 0,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: colors.primary,
    zIndex: 1,
  },
  label: { fontSize: 12 },
  badge: {
    position: "absolute",
    top: -4,
    right: -10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.error,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: colors.surface, fontSize: 11, fontFamily: fonts.bodyBold },
});
