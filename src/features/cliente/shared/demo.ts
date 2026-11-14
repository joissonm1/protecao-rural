"use client";
import { useClientClock } from "@/lib/api";
import { MOCKING_ENABLED } from "@/lib/api/config";
import { DEMO_MODE } from "@/lib/demo-mode";

/** Faixa SIMULADO, caixa de SMS e relógio da demonstração do cliente: só com mocks e modo demo. */
export const CLIENT_DEMO = MOCKING_ENABLED && DEMO_MODE;

/** "Agora" do cliente: o relógio simulado na demonstração, senão a hora real. */
export function useClientNow(): number {
  const clock = useClientClock({ enabled: CLIENT_DEMO });
  return clock.data ? Date.parse(clock.data.now) : Date.now();
}
