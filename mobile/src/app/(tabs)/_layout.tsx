import { Tabs } from "expo-router";
import { useNotifications } from "@/api";
import { LocalNotices } from "@/components/shell/LocalNotices";
import { TabBar } from "@/components/shell/TabBar";

/** Separadores do cliente (skill §6): Início · Apólice · Avisos (com o número de avisos por ler). */
export default function TabsLayout() {
  const notes = useNotifications();
  const unread = notes.data?.filter((n) => !n.read).length ?? 0;
  return (
    <>
      <LocalNotices />
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false, animation: "fade" }}
      >
        <Tabs.Screen name="inicio" options={{ title: "Início" }} />
        <Tabs.Screen name="apolice" options={{ title: "Apólice" }} />
        <Tabs.Screen
          name="avisos"
          options={{
            title: "Avisos",
            tabBarBadge: unread > 0 ? unread : undefined,
          }}
        />
      </Tabs>
    </>
  );
}
