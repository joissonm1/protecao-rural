import { secureStorage } from "@/api/secure-storage";

/**
 * Código de acesso pedido e ainda por confirmar. Fica guardado 10 minutos (a validade do código na API)
 * para que, se o agricultor sair da app à espera do SMS e o sistema a fechar, volte ao ecrã do código
 * em vez de ter de pedir outro. O telefone é dado pessoal: vai para o Keychain/Keystore, não para AsyncStorage.
 */
const KEY = "pr.pendingOtp.v1";
const TTL_MS = 10 * 60 * 1000;

export interface PendingOtp {
  phone: string;
  requestId: string;
  attemptsLeft: number;
}

export async function savePendingOtp(p: PendingOtp): Promise<void> {
  await secureStorage.set(KEY, JSON.stringify({ ...p, at: Date.now() }));
}

export async function loadPendingOtp(): Promise<PendingOtp | null> {
  try {
    const raw = await secureStorage.get(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as PendingOtp & { at: number };
    if (Date.now() - p.at > TTL_MS) {
      await clearPendingOtp();
      return null;
    }
    return { phone: p.phone, requestId: p.requestId, attemptsLeft: p.attemptsLeft };
  } catch {
    return null;
  }
}

export const clearPendingOtp = () => secureStorage.remove(KEY);
