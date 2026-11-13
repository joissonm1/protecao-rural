import type * as React from "react";
import { RuleTag } from "@/components/shared/rule-tag";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TimelineEvent } from "@/types";

export type TimelineItem = TimelineEvent & {
  /** Estado do evento (ex.: `StatusBadge` no histórico da apólice). */
  badge?: React.ReactNode;
};

/**
 * Linha temporal: data e hora (hora de Angola), estado opcional, texto e códigos RN-xx.
 * Usada no histórico de estados do G4 e na linha temporal do G5 (e do O2).
 */
export function Timeline({ events, label, className }: { events: TimelineItem[]; label?: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn("tabular m-0 flex list-none flex-col gap-2.5 p-0 text-small", className)}>
      {events.map((ev, i) => (
        <li key={`${ev.at}-${i}`} className={cn("flex flex-wrap items-start gap-x-3 gap-y-1", ev.muted && "text-text-2")}>
          <time dateTime={ev.at} className="w-[132px] shrink-0 font-mono text-caption text-text-2">
            {formatDateTime(ev.at)}
          </time>
          {ev.badge ? <span className="shrink-0">{ev.badge}</span> : null}
          <span className="min-w-0 flex-1 basis-[180px]">
            {ev.text}
            {ev.rules?.map((r) => (
              <span key={r}>
                {" · "}
                <RuleTag rule={r} />
              </span>
            ))}
          </span>
        </li>
      ))}
    </ol>
  );
}
