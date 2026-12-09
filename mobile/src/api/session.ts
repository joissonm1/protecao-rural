import { useSyncExternalStore } from "react";
import { secureStorage } from "./secure-storage";
import type { FarmerSession } from "@shared/types";
import { SESSION_IDLE_MS } from "./config";
import { loadPrefs } from "@/lib/prefs";

/**
 * Sessão do cliente em expo-secure-store (Keychain/Keystore). Nunca em AsyncStorage.
 * Termina após 30 min sem actividade (o `expiresAt` da API é o mesmo prazo, deslizante do lado
 * do servidor; um 401 também limpa a sessão).
 */
const KEY = "pr.session.v1";
const ACTIVITY_KEY = "pr.session.lastActivity";

let cache: FarmerSession | null = null;
let loaded = false;
let lastActivity = 0;
let lastPersisted = 0;
/** Porque terminou a última sessão (mostrado em "Entrar"). */
let endReason: "EXPIROU" | "SAIU" | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function onSessionChange(fn: (s: FarmerSession | null) => void): () => void {
  return subscribe(() => fn(cache));
}

/** Sessão actual (síncrona) para os ecrãs. Chamar `loadSession()` no arranque. */
export function useSession(): FarmerSession | null {
  return useSyncExternalStore(subscribe, () => cache, () => cache);
}

export const sessionEndReason = () => endReason;

export async function saveSession(s: FarmerSession): Promise<void> {
  cache = s;
  loaded = true;
  endReason = null;
  await secureStorage.set(KEY, JSON.stringify(s));
  await touch(true);
  emit();
}

export async function clearSession(reason: "EXPIROU" | "SAIU" = "SAIU"): Promise<void> {
  const had = cache !== null;
  cache = null;
  lastActivity = 0;
  if (had) endReason = reason;
  await Promise.all([secureStorage.remove(KEY), secureStorage.remove(ACTIVITY_KEY)]);
  emit();
}

const idle = (now: number) => lastActivity > 0 && now - lastActivity > SESSION_IDLE_MS;

/** Carrega a sessão guardada (uma vez) e aplica o limite de inactividade. */
export async function loadSession(): Promise<FarmerSession | null> {
  if (!loaded) {
    loaded = true;
    const raw = await secureStorage.get(KEY);
    if (raw) {
      try {
        cache = JSON.parse(raw) as FarmerSession;
        lastActivity = Number((await secureStorage.get(ACTIVITY_KEY)) ?? 0);
      } catch {
        cache = null;
      }
    }
  }
  return getSession();
}

/**
 * Sessão válida ou null (limpa se passou o limite de inactividade). Com o Face ID ligado (decisão 131) a
 * inactividade não termina a sessão: a app fica trancada (BiometricLock) e abre-se com o rosto ou o dedo.
 * O prazo do token no servidor continua a valer (um 401 limpa a sessão e pede o código por SMS).
 */
export async function getSession(): Promise<FarmerSession | null> {
  if (!loaded) return loadSession();
  if (cache && idle(Date.now()) && !(await loadPrefs()).biometricLock) {
    await clearSession("EXPIROU");
    return null;
  }
  return cache;
}

export async function getToken(): Promise<string | null> {
  return (await getSession())?.token ?? null;
}

/** Regista actividade (toques e pedidos). Grava no máximo uma vez por minuto. */
export async function touch(force = false): Promise<void> {
  if (!cache && !force) return;
  const now = Date.now();
  lastActivity = now;
  if (force || now - lastPersisted > 60_000) {
    lastPersisted = now;
    await secureStorage.set(ACTIVITY_KEY, String(now));
  }
}
