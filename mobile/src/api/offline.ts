import { useSyncExternalStore } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ClientNotification, ClientPolicy } from "@shared/types";
import { isNetworkError } from "./errors";

/**
 * Cópia offline (skill §12): só a última lista de apólices e os avisos, para ver sem rede.
 * AsyncStorage não é cifrado: não guardar token nem documento (a apólice só traz o documento mascarado
 * no PDF, que não fica guardado). Apagada ao terminar a sessão.
 */
type Entry<T> = { data: T; savedAt: string; farmerId: string };
type Shape = { policies?: Entry<ClientPolicy[]>; notifications?: Entry<ClientNotification[]> };

const KEY = "pr.offline.v1";
let mem: Shape = {};
let loaded = false;
/** Hora (ISO) da cópia que está a ser mostrada em vez de dados frescos; null = dados frescos. */
let servingFrom: string | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

async function load(): Promise<Shape> {
  if (loaded) return mem;
  loaded = true;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    mem = raw ? (JSON.parse(raw) as Shape) : {};
  } catch {
    mem = {};
  }
  emit();
  return mem;
}

async function save(next: Shape) {
  mem = next;
  emit();
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(mem));
  } catch {
    // Sem espaço ou sem armazenamento: a app continua só sem cópia offline.
  }
}

export async function clearOffline() {
  mem = {};
  servingFrom = null;
  emit();
  await AsyncStorage.removeItem(KEY).catch(() => undefined);
}

/** Hora da cópia mais recente guardada (para "Mostramos os dados de dd/mm às hh:mm."). */
export function useOfflineSavedAt(): string | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      void load();
      return () => listeners.delete(fn);
    },
    () => servingFrom ?? latestSavedAt(),
    () => null,
  );
}

function latestSavedAt(): string | null {
  const ts = [mem.policies?.savedAt, mem.notifications?.savedAt].filter(Boolean) as string[];
  return ts.sort().at(-1) ?? null;
}

/**
 * Corre `fetcher`; guarda o resultado. Sem rede, devolve a cópia guardada do mesmo agricultor.
 */
export async function withOfflineCopy<K extends keyof Shape>(
  key: K,
  farmerId: string,
  fetcher: () => Promise<NonNullable<Shape[K]>["data"]>,
): Promise<NonNullable<Shape[K]>["data"]> {
  try {
    const data = await fetcher();
    const cur = await load();
    servingFrom = null;
    await save({ ...cur, [key]: { data, savedAt: new Date().toISOString(), farmerId } });
    return data;
  } catch (e) {
    if (!isNetworkError(e)) throw e;
    const cur = await load();
    const entry = cur[key];
    if (!entry || entry.farmerId !== farmerId) throw e;
    servingFrom = entry.savedAt;
    emit();
    return entry.data as NonNullable<Shape[K]>["data"];
  }
}
