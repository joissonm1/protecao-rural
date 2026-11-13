"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Farmer, FarmerSession, LoginResponse, Me, Role } from "@/types";

/** Sessão expira após 30 min sem actividade (G1). */
export const SESSION_IDLE_MS = 30 * 60_000;
/** Cookie lido pelo middleware para proteger /gestor, /operador e as rotas do cliente. */
export const ROLE_COOKIE = "pr_role";

function writeRoleCookie(role: Role | null) {
  if (typeof document === "undefined") return;
  document.cookie = role
    ? `${ROLE_COOKIE}=${role}; path=/; max-age=${SESSION_IDLE_MS / 1000}; samesite=lax`
    : `${ROLE_COOKIE}=; path=/; max-age=0`;
}

type SessionState = {
  token: string | null;
  user: Me | null;
  /** Só no perfil C: dados do agricultor (documento já mascarado pela API). */
  farmer: Farmer | null;
  lastActivity: number;
  set: (r: LoginResponse) => void;
  /** Cliente (perfil C): sessão emitida por POST /auth/otp/verify. */
  setFarmer: (s: FarmerSession) => void;
  /** Chamar em cada navegação: renova a sessão ou termina-a se passou o limite. */
  touch: () => boolean;
  clear: () => void;
};

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      farmer: null,
      lastActivity: 0,
      set: ({ token, user }) => {
        writeRoleCookie(user.role);
        set({ token, user, farmer: null, lastActivity: Date.now() });
      },
      setFarmer: ({ token, farmer }) => {
        writeRoleCookie("C");
        set({ token, user: farmerAsUser(farmer), farmer, lastActivity: Date.now() });
      },
      touch: () => {
        const { token, lastActivity, user } = get();
        if (!token || Date.now() - lastActivity > SESSION_IDLE_MS) {
          get().clear();
          return false;
        }
        writeRoleCookie(user?.role ?? null);
        set({ lastActivity: Date.now() });
        return true;
      },
      clear: () => {
        writeRoleCookie(null);
        set({ token: null, user: null, farmer: null, lastActivity: 0 });
      },
    }),
    { name: "pr-session", storage: createJSONStorage(() => sessionStorage) },
  ),
);

/** O agricultor no formato `Me` partilhado (perfil C, sem email). */
export const farmerAsUser = (f: Farmer): Me => ({ id: f.id, name: f.name, email: "", role: "C", title: "Agricultor" });

/** Página inicial de cada perfil depois do login. */
export const homeFor = (role: Role) => (role === "C" ? "/cliente" : role === "O" ? "/operador" : "/gestor");
