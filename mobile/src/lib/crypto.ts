import * as Crypto from "expo-crypto";

/**
 * O backend fictício gera OTP e tokens com `crypto.getRandomValues` quando existe (senão usa
 * Math.random). O Hermes não traz `crypto`: ligamos o do expo-crypto, que usa o gerador seguro do sistema.
 */
export function ensureCrypto() {
  const g = globalThis as { crypto?: { getRandomValues?: unknown } };
  if (g.crypto?.getRandomValues) return;
  const getRandomValues = <T extends ArrayBufferView>(arr: T): T =>
    Crypto.getRandomValues(arr as unknown as Uint8Array) as unknown as T;
  g.crypto = { ...(g.crypto ?? {}), getRandomValues };
}
