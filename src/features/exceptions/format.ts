import { formatDate } from "@/lib/format";

/** "Há": tempo desde a abertura até ao relógio simulado. "< 1 h", "2 h", "1 d". */
export function formatAge(openedAt: string, nowIso: string) {
  const h = Math.floor((new Date(nowIso).getTime() - new Date(openedAt).getTime()) / 3_600_000);
  if (h < 1) return "< 1 h";
  return h < 24 ? `${h} h` : `${Math.floor(h / 24)} d`;
}

/** Prazo "12/04" (dia e mês, hora de Angola). */
export const formatDue = (dueAt: string) => formatDate(dueAt).slice(0, 5);
