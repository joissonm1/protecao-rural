"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { TABS, isOn } from "./nav";

/** Separadores em baixo (< 768 px), como na app: Início, Apólice, Avisos. */
export function BottomTabs({ unread }: { unread: number }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-20 flex h-[72px] border-t border-border bg-surface md:hidden print:hidden"
    >
      {TABS.map((t) => {
        const on = isOn(pathname, t.match);
        const Icon = t.icon;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-1 text-small font-semibold",
              on ? "text-primary" : "text-text-2",
            )}
          >
            {on ? <span aria-hidden className="absolute inset-x-[30%] top-0 h-[3px] rounded-b bg-primary" /> : null}
            <span className="relative">
              <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              {"badge" in t && unread > 0 ? (
                <span className="absolute -top-1 -right-2 flex size-[18px] items-center justify-center rounded-full bg-info text-[11px] font-bold text-white">
                  {unread}
                  <span className="sr-only"> por ler</span>
                </span>
              ) : null}
            </span>
            <span>{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
