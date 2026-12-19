"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ClipboardList, RefreshCw, Search, ShieldCheck, Wallet } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { PageHeader } from "@/components/shared";
import { BACKEND_BASE } from "@/lib/api/config";
import { useSession } from "@/stores/session";
import { formatDateTime, formatKz } from "@/lib/format";

type RequestStatus = "PENDENTE" | "EM_ATENDIMENTO" | "CONCLUIDO" | "REJEITADO";
type PolicyRequest = {
    id: string;
    ni: string;
    phoneNumber: string;
    insuranceValue: number;
    customerName: string | null;
    source: string;
    status: RequestStatus;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
};

const STATUS: Record<RequestStatus, { label: string; className: string }> = {
    PENDENTE: { label: "Pendente", className: "bg-warning-bg text-warning-fg" },
    EM_ATENDIMENTO: { label: "Em atendimento", className: "bg-info-bg text-info-fg" },
    CONCLUIDO: { label: "Concluído", className: "bg-success-bg text-success-fg" },
    REJEITADO: { label: "Rejeitado", className: "bg-error-bg text-error-fg" },
};

async function getRequests(): Promise<PolicyRequest[]> {
    const token = useSession.getState().token;
    const response = await fetch(`${BACKEND_BASE}/policy-requests`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(body?.message ?? "Não foi possível carregar os pedidos.");
    }
    return Array.isArray(body) ? body : body?.items ?? [];
}

function StatusPill({ status }: { status: RequestStatus }) {
    const item = STATUS[status] ?? STATUS.PENDENTE;
    return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${item.className}`}>{item.label}</span>;
}

export default function PolicyRequestsPage() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("TODOS");
    const requests = useQuery({
        queryKey: ["policy-requests"],
        queryFn: getRequests,
        refetchInterval: 15_000,
    });

    const items = useMemo(() => {
        const query = search.trim().toLocaleLowerCase("pt");
        return (requests.data ?? []).filter((item) => {
            const matchesStatus = status === "TODOS" || item.status === status;
            const matchesSearch = !query || [
                item.customerName ?? "",
                item.ni,
                item.phoneNumber,
                item.id,
            ].some((value) => value.toLocaleLowerCase("pt").includes(query));
            return matchesStatus && matchesSearch;
        });
    }, [requests.data, search, status]);

    const counts = useMemo(() => {
        const all = requests.data ?? [];
        return {
            total: all.length,
            pending: all.filter((item) => item.status === "PENDENTE").length,
            handling: all.filter((item) => item.status === "EM_ATENDIMENTO").length,
            completed: all.filter((item) => item.status === "CONCLUIDO").length,
        };
    }, [requests.data]);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Pedidos de apólice"
                crumbs={[{ label: "Gestor", href: "/gestor" }, { label: "Pedidos de apólice" }]}
                actions={
                    <Button variant="secondary" size="sm" onClick={() => requests.refetch()} disabled={requests.isFetching}>
                        <RefreshCw aria-hidden className={requests.isFetching ? "animate-spin" : ""} />
                        Actualizar
                    </Button>
                }
            />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="flex items-center gap-3 p-4">
                    <span className="grid size-10 place-items-center rounded-xl bg-primary-tint text-primary"><ClipboardList aria-hidden /></span>
                    <div><p className="text-sm text-text-2">Total de pedidos</p><p className="text-2xl font-bold tabular-nums">{counts.total}</p></div>
                </Card>
                <Card className="flex items-center gap-3 p-4">
                    <span className="grid size-10 place-items-center rounded-xl bg-warning-bg text-warning-fg"><ClipboardList aria-hidden /></span>
                    <div><p className="text-sm text-text-2">Pendentes</p><p className="text-2xl font-bold tabular-nums">{counts.pending}</p></div>
                </Card>
                <Card className="flex items-center gap-3 p-4">
                    <span className="grid size-10 place-items-center rounded-xl bg-info-bg text-info-fg"><RefreshCw aria-hidden /></span>
                    <div><p className="text-sm text-text-2">Em atendimento</p><p className="text-2xl font-bold tabular-nums">{counts.handling}</p></div>
                </Card>
                <Card className="flex items-center gap-3 p-4">
                    <span className="grid size-10 place-items-center rounded-xl bg-success-bg text-success-fg"><ShieldCheck aria-hidden /></span>
                    <div><p className="text-sm text-text-2">Concluídos</p><p className="text-2xl font-bold tabular-nums">{counts.completed}</p></div>
                </Card>
            </div>

            <Card className="flex flex-wrap items-end gap-3 p-4">
                <label className="min-w-[220px] flex-[2_1_300px] space-y-1.5">
                    <span className="text-sm font-semibold">Pesquisar pedido</span>
                    <span className="relative block">
                        <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-3" />
                        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nome, NIF, telefone ou referência" className="pl-9" />
                    </span>
                </label>
                <label className="min-w-[180px] flex-[1_1_200px] space-y-1.5">
                    <span className="text-sm font-semibold">Estado</span>
                    <Select value={status} onChange={(event) => setStatus(event.target.value)}>
                        <option value="TODOS">Todos os estados</option>
                        {Object.entries(STATUS).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
                    </Select>
                </label>
                <p className="pb-3 text-sm text-text-2">{items.length} {items.length === 1 ? "pedido encontrado" : "pedidos encontrados"}</p>
            </Card>

            <Card className="overflow-hidden">
                {requests.isError ? (
                    <div className="p-4">
                        <Alert tone="err">
                            {requests.error instanceof Error ? requests.error.message : "Ocorreu um erro ao carregar os pedidos."}
                            <button type="button" onClick={() => requests.refetch()} className="ml-2 font-semibold underline">Tentar novamente</button>
                        </Alert>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-sm">
                            <thead className="bg-surface-muted text-left text-xs uppercase tracking-wide text-text-2">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Cliente</th>
                                    <th className="px-4 py-3 font-semibold">NIF / NI</th>
                                    <th className="px-4 py-3 font-semibold">Telefone</th>
                                    <th className="px-4 py-3 text-right font-semibold">Capital seguro</th>
                                    <th className="px-4 py-3 font-semibold">Origem</th>
                                    <th className="px-4 py-3 font-semibold">Estado</th>
                                    <th className="px-4 py-3 font-semibold">Recebido em</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody>
                                {requests.isPending ? (
                                    <tr><td colSpan={8} className="px-4 py-12 text-center text-text-2">A carregar pedidos…</td></tr>
                                ) : items.length === 0 ? (
                                    <tr><td colSpan={8} className="px-4 py-12 text-center text-text-2">Não existem pedidos para os filtros seleccionados.</td></tr>
                                ) : items.map((item) => (
                                    <tr key={item.id} className="border-t border-border-subtle transition-colors hover:bg-surface-muted/60">
                                        <td className="px-4 py-3">
                                            <p className="font-semibold">{item.customerName || "Nome não disponível"}</p>
                                            <p className="mt-0.5 max-w-36 truncate text-xs text-text-3" title={item.id}>#{item.id}</p>
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs">{item.ni}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">+244 {item.phoneNumber}</td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap">{formatKz(item.insuranceValue)}</td>
                                        <td className="px-4 py-3">{item.source || "—"}</td>
                                        <td className="px-4 py-3"><StatusPill status={item.status} /></td>
                                        <td className="px-4 py-3 whitespace-nowrap text-text-2">{formatDateTime(item.createdAt)}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Link href={`/gestor/pedidos/${encodeURIComponent(item.id)}`} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                                                Detalhes <ArrowRight aria-hidden className="size-4" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
            <p className="text-xs text-text-3">Os pedidos são actualizados automaticamente a cada 15 segundos.</p>
        </div>
    );
}
