import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Preferências do utilizador neste telemóvel (decisão 114). Só preferências: nada de token nem dados pessoais
 * (AsyncStorage não é cifrado). Na API real, os avisos por SMS passam a ser guardados no servidor.
 */
export type Prefs = {
  onboardingDone: boolean;
  smsAlerts: boolean;
  rainAlerts: boolean;
  paymentAlerts: boolean;
  /** Já entrou numa conta neste telemóvel: o Entrar abre no modo «Entrar» e não no registo. */
  hasAccount: boolean;
  /** Pedir o Face ID / impressão digital ao abrir a app (decisão 131). */
  biometricLock: boolean;
  /** Já perguntámos, depois de entrar, se quer usar o Face ID (pergunta só uma vez). */
  biometricAsked: boolean;
  /** Língua da app (decisão 142): português, oshikwanyama ou umbundu. As locais estão por rever. */
  language: "pt" | "kj" | "umb";
};

const KEY = "pr.prefs.v1";
const defaults: Prefs = {
  onboardingDone: false,
  smsAlerts: true,
  rainAlerts: true,
  paymentAlerts: true,
  hasAccount: false,
  biometricLock: false,
  biometricAsked: false,
  language: "pt",
};

let state: Prefs = defaults;
let loaded = false;
const listeners = new Set<() => void>();

export async function loadPrefs(): Promise<Prefs> {
  if (loaded) return state;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...defaults, ...(JSON.parse(raw) as Partial<Prefs>) };
  } catch {
    state = defaults;
  }
  loaded = true;
  listeners.forEach((l) => l());
  return state;
}

export async function setPref<K extends keyof Prefs>(key: K, value: Prefs[K]) {
  state = { ...state, [key]: value };
  listeners.forEach((l) => l());
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Sem espaço ou sem permissão: a preferência vale até fechar a app.
  }
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}
