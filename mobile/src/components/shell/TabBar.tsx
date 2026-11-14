import { Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabBarProps } from "expo-router/tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bell, House, Shield } from "lucide-react-native";
import { colors, fonts } from "@/theme";

const ICONS = { inicio: House, apolice: Shield, avisos: Bell } as const;

/** Barra inferior de 3 separadores (C5/C6/C7): 72 px, activo a azul com traço em cima. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]} accessibilityRole="tablist">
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
            {focused ? <View style={styles.indicator} /> : null}
            <View>
              <Icon size={24} color={color} strokeWidth={focused ? 2.25 : 1.75} />
              {badge ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{badge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, { color, fontFamily: focused ? fonts.bodyBold : fonts.bodyMedium }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  item: { flex: 1, minHeight: 72, alignItems: "center", justifyContent: "center", gap: 4 },
  indicator: {
    position: "absolute",
    top: 0,
    left: "30%",
    right: "30%",
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: colors.primary,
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
