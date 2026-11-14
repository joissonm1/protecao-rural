import type * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  err: "bg-error-bg text-error",
  warn: "bg-warning-bg text-warning",
  info: "bg-info-bg text-info",
  ok: "bg-success-bg text-success",
  gray: "bg-neutral-bg text-text-2",
};

/** Padrão do C-Estados: círculo com ícone, título, texto e acções em baixo. */
export function StateScreen({
  icon: Icon,
  tone,
  title,
  children,
  actions,
  className,
}: {
  icon: LucideIcon;
  tone: keyof typeof tones;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-labelledby="state-title"
      className={cn("flex flex-1 flex-col items-center justify-center gap-5 px-2 py-10 text-center", className)}
    >
      <span className={cn("flex size-20 items-center justify-center rounded-full", tones[tone])}>
        <Icon className="size-9" strokeWidth={1.75} aria-hidden />
      </span>
      <h2 id="state-title" className="text-[22px] leading-tight font-extrabold">
        {title}
      </h2>
      {children ? <div className="text-base leading-normal text-text-2">{children}</div> : null}
      {actions ? <div className="mt-4 flex w-full max-w-sm flex-col gap-3">{actions}</div> : null}
    </section>
  );
}
