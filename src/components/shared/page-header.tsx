import Link from "next/link";
import type * as React from "react";

export type Crumb = { label: string; href?: string };

/** Topo de cada tela do portal: localização (breadcrumb), h1 de 28 px e acções à direita. */
export function PageHeader({
  title,
  crumbs,
  actions,
}: {
  title: React.ReactNode;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {crumbs?.length ? (
          <nav aria-label="Localização" className="mb-1.5 flex items-center gap-1.5 text-small text-text-2">
            {crumbs.map((c, i) => (
              <span key={`${c.label}-${i}`} className="flex items-center gap-1.5">
                {i > 0 ? <span aria-hidden>/</span> : null}
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}
              </span>
            ))}
          </nav>
        ) : null}
        <h1 className="text-page-title font-extrabold">{title}</h1>
      </div>
      {actions ? <div className="flex flex-wrap gap-2.5">{actions}</div> : null}
    </div>
  );
}
