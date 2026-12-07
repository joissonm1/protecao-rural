import { Platform } from "react-native";
import { Tabs } from "expo-router";
import { useNotifications } from "@/api";
import { BiometricOffer } from "@/components/shell/BiometricOffer";
import { LocalNotices } from "@/components/shell/LocalNotices";
import { TabBar } from "@/components/shell/TabBar";

/** Separadores do cliente (skill §6): Início · Apólice · Avisos (com o número de avisos por ler). */
export default function TabsLayout() {
  const notes = useNotifications();
  const unread = notes.data?.filter((n) => !n.read).length ?? 0;
  return (
    <>
      {/* Notificações do sistema só existem no telemóvel (o módulo não tem versão web). */}
      {Platform.OS !== "web" ? <LocalNotices /> : null}
      <BiometricOffer />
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
