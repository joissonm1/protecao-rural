import { formatNumber } from "@/lib/format";

/** 1.5 → "1,5"; 2 → "2". */
export const farmLabelOf = (areaHa: number) => formatNumber(areaHa, areaHa % 1 ? 1 : 0);
