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
      className="fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-20 flex h-[68px] gap-1 rounded-full bg-primary-deep p-2 shadow-overlay md:hidden print:hidden"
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
              "relative flex items-center justify-center gap-2 rounded-full text-small font-bold no-underline transition-[flex-grow,background-color] duration-200 motion-reduce:transition-none",
              on ? "flex-[1.7] bg-accent text-primary-deep hover:text-primary-deep" : "flex-1 flex-col gap-0.5 text-text-on-dark hover:text-white",
            )}
          >
            <span className="relative">
              <Icon className="size-[22px]" strokeWidth={on ? 2.25 : 1.75} aria-hidden />
              {"badge" in t && unread > 0 ? (
                <span className="absolute -top-1.5 -right-2.5 flex size-[18px] items-center justify-center rounded-full bg-accent text-[11px] font-bold text-primary-deep ring-2 ring-primary-deep">
                  {unread}
                  <span className="sr-only"> por ler</span>
                </span>
              ) : null}
            </span>
            <span className={on ? "" : "text-[12px] font-semibold"}>{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
