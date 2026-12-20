"use client";
import { create } from "zustand";
/** Antes da primeira resposta da API, os dois relógios mostram a hora real. */
const NOW = new Date().toISOString();

/**
 * Relógio simulado: fonte única para a DemoBand, o G9 e as telas que mostram "hoje".
 * Sincroniza-se a partir de GET /demo/clock (AppShell) e das respostas de POST /demo/clock e /demo/reset
 * (hooks de `@/lib/api`). O valor inicial vem das constantes do seed.
 */
type DemoClockState = {
  simulated: string;
  real: string;
  setClock: (clock: { simulated: string; real: string }) => void;
  setSimulated: (iso: string) => void;
};

export const useDemoClockStore = create<DemoClockState>()((set) => ({
  simulated: NOW,
  real: NOW,
  setClock: ({ simulated, real }) => set({ simulated, real }),
  setSimulated: (simulated) => set({ simulated }),
}));
