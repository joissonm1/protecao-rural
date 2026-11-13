import { Card } from "@/components/ui/card";
import { PageHeader, type Crumb } from "./page-header";

/** TEMPORÁRIO: marca uma rota cuja tela ainda não foi implementada. Apagar quando todas existirem. */
export function PendingScreen({ title, screen, crumbs }: { title: string; screen: string; crumbs?: Crumb[] }) {
  return (
    <>
      <PageHeader title={title} crumbs={crumbs} />
      <Card className="p-6 text-sm text-text-2">
        Tela <strong className="text-text">{screen}</strong> por implementar. Referência:{" "}
        <code className="font-mono text-caption">design/screens/{screen}*.dc.html</code>
      </Card>
    </>
  );
}
