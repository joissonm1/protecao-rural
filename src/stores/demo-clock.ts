"use client";
import { create } from "zustand";
import { DEMO_DATE } from "@/mocks/constants";

/**
 * Relógio simulado mostrado na DemoBand. Sincronizado a partir de GET /demo/clock
 * (useDemoClock) no AppShell. O valor inicial vem da constante única do seed.
 */
type DemoClockState = {
  simulated: string;
  setSimulated: (iso: string) => void;
};

export const useDemoClockStore = create<DemoClockState>()((set) => ({
  simulated: DEMO_DATE,
  setSimulated: (simulated) => set({ simulated }),
}));
