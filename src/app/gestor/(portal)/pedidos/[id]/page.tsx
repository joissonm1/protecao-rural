"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, Clock3, FileText, RefreshCw, Save, ShieldCheck, UserRound } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button-custom";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { PageHeader } from "@/components/shared";
import { BACKEND_BASE } from "@/lib/api/config";
import { formatDateTime, formatKz } from "@/lib/format";
import { useSession } from "@/stores/session";

type RequestStatus = "PENDENTE" | "EM_ATENDIMENTO" | "CONCLUIDO" | "REJEITADO";
type PolicyRequest = {
    id: string;
    ni: string;
    phoneNumber: string;
    insuranceValue: number;
    customerName: string | null;
    angofindData: Record<string, unknown> | null;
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

async function getRequest(id: string): Promise<PolicyRequest> {
    const token = useSession.getState().token;
    const response = await fetch(`${BACKEND_BASE}/policy-requests/${encodeURIComponent(id)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new Error(body?.message ?? "Não foi possível carregar os detalhes do pedido.");
    return body;
}

async function updateRequest(input: { id: string; status: RequestStatus; notes: string }) {
    const token = useSession.getState().token;
    const response = await fetch(`${BACKEND_BASE}/policy-requests/${encodeURIComponent(input.id)}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: input.status, notes: input.notes }),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new Error(body?.message ?? "Não foi possível actualizar o pedido.");
    return body;
}

function StatusPill({ status }: { status: RequestStatus }) {
    const item = STATUS[status] ?? STATUS.PENDENTE;
    return <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ${item.className}`}>{item.label}</span>;
}

function labelOf(key: string) {
    return key
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/[_-]+/g, " ")
        .replace(/^./, (value) => value.toLocaleUpperCase("pt"));
}

function displayValue(value: unknown): string {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "Sim" : "Não";
    if (typeof value === "number") return new Intl.NumberFormat("pt-PT").format(value);
    if (typeof value === "string") return value;
    return "";
}

function DataValue({ value }: { value: unknown }) {
    if (Array.isArray(value)) {
        if (value.length === 0) return <span className="text-text-3">—</span>;
        return <div className="space-y-2">{value.map((item, index) => <div key={index} className="rounded-lg bg-surface-muted p-3"><DataValue value={item} /></div>)}</div>;
    }
    if (value && typeof value === "object") {
        const entries = Object.entries(value as Record<string, unknown>).filter(([, item]) => item !== null && item !== undefined && item !== "");
        if (!entries.length) return <span className="text-text-3">—</span>;
        return (
            <dl className="grid gap-3 sm:grid-cols-2">
                {entries.map(([key, item]) => (
                    <div key={key} className="min-w-0">
                        <dt className="text-xs font-medium text-text-2">{labelOf(key)}</dt>
                        <dd className="mt-1 break-words text-sm font-medium"><DataValue value={item} /></dd>
                    </div>
                ))}
            </dl>
        );
    }
    return <span className="break-words">{displayValue(value)}</span>;
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
    return <div className="min-w-0 space-y-1"><p className="text-xs font-medium text-text-2">{label}</p><div className="break-words text-sm font-semibold">{value}</div></div>;
}

export default function PolicyRequestDetailPage() {
    const params = useParams<{ id: string }>();
    const id = params.id;
    const queryClient = useQueryClient();
    const request = useQuery({
        queryKey: ["policy-request", id],
        queryFn: () => getRequest(id),
        enabled: Boolean(id),
    });
    const [status, setStatus] = useState<RequestStatus>("PENDENTE");
    const [notes, setNotes] = useState("");

    useEffect(() => {
        if (request.data) {
            setStatus(request.data.status);
            setNotes(request.data.notes ?? "");
        }
    }, [request.data]);

    const save = useMutation({
        mutationFn: updateRequest,
        onSuccess: async (updated) => {
            queryClient.setQueryData(["policy-request", id], updated);
            await queryClient.invalidateQueries({ queryKey: ["policy-requests"] });
        },
    });

    const angofind = useMemo(() => {
        const data = request.data?.angofindData;
        if (!data || typeof data !== "object") return null;
        return data;
    }, [request.data?.angofindData]);

    const item = request.data;
    const changed = Boolean(item && (status !== item.status || notes !== (item.notes ?? "")));

    return (
        <div className="space-y-6">
            <PageHeader
                title="Detalhes do pedido"
                crumbs={[{ label: "Gestor", href: "/gestor" }, { label: "Pedidos", href: "/gestor/pedidos" }, { label: id }]}
                actions={
                    <Button asChild variant="secondary" size="sm">
                        <Link href="/gestor/pedidos"><ArrowLeft aria-hidden /> Voltar aos pedidos</Link>
                    </Button>
                }
            />

            {request.isError ? (
                <Alert tone="err">
                    {request.error instanceof Error ? request.error.message : "Não foi possível carregar o pedido."}
                    <button type="button" onClick={() => request.refetch()} className="ml-2 font-semibold underline">Tentar novamente</button>
                </Alert>
            ) : request.isPending || !item ? (
                <Card className="p-8 text-center text-sm text-text-2">A carregar os dados do pedido…</Card>
            ) : (
                <>
                    <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-text-2">Referência do pedido</p>
                            <p className="mt-1 break-all font-mono text-sm">{item.id}</p>
                            <p className="mt-2 text-xs text-text-2">Recebido em {formatDateTime(item.createdAt)}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <StatusPill status={item.status} />
                            <span className="text-xl font-bold tabular-nums">{formatKz(item.insuranceValue)}</span>
                        </div>
                    </Card>

                    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
                        <div className="space-y-4">
                            <Card className="p-5">
                                <div className="mb-5 flex items-center gap-2"><UserRound aria-hidden className="size-5 text-primary" /><h2 className="font-bold">Dados do cliente</h2></div>
                                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                                    <InfoItem label="Nome completo" value={item.customerName || "Não identificado"} />
                                    <InfoItem label="NIF / Número de identificação" value={<span className="font-mono">{item.ni}</span>} />
                                    <InfoItem label="Telefone" value={`+244 ${item.phoneNumber}`} />
                                    <InfoItem label="Canal de solicitação" value={item.source || "Não indicado"} />
                                    <InfoItem label="Capital seguro solicitado" value={formatKz(item.insuranceValue)} />
                                    <InfoItem label="Última actualização" value={formatDateTime(item.updatedAt)} />
                                </div>
                            </Card>

                            <Card className="p-5">
                                <div className="mb-5 flex items-center gap-2"><ShieldCheck aria-hidden className="size-5 text-primary" /><h2 className="font-bold">Dados de identificação (AngoFind)</h2></div>
                                {angofind ? (
                                    <DataValue value={angofind} />
                                ) : (
                                    <p className="text-sm text-text-2">A consulta não devolveu dados adicionais do AngoFind para este pedido.</p>
                                )}
                            </Card>

                            <Card className="p-5">
                                <div className="mb-4 flex items-center gap-2"><FileText aria-hidden className="size-5 text-primary" /><h2 className="font-bold">Observações do atendimento</h2></div>
                                <label className="block space-y-2">
                                    <span className="text-sm text-text-2">Registe informações relevantes para o acompanhamento deste pedido.</span>
                                    <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} placeholder="Escreva aqui as observações do atendimento…" />
                                    <span className="block text-right text-xs text-text-3">{notes.length}/1000</span>
                                </label>
                            </Card>
                        </div>

                        <aside className="space-y-4">
                            <Card className="space-y-4 p-5">
                                <div className="flex items-center gap-2"><Clock3 aria-hidden className="size-5 text-primary" /><h2 className="font-bold">Gestão do pedido</h2></div>
                                <label className="block space-y-2">
                                    <span className="text-sm font-semibold">Estado do pedido</span>
                                    <Select value={status} onChange={(event) => setStatus(event.target.value as RequestStatus)}>
                                        {Object.entries(STATUS).map(([value, entry]) => <option key={value} value={value}>{entry.label}</option>)}
                                    </Select>
                                </label>
                                {save.isError ? <Alert tone="err">{save.error instanceof Error ? save.error.message : "Não foi possível guardar as alterações."}</Alert> : null}
                                {save.isSuccess ? <Alert tone="ok"><span className="inline-flex items-center gap-2"><Check aria-hidden /> Alterações guardadas com sucesso.</span></Alert> : null}
                                <Button className="w-full" disabled={!changed || save.isPending} onClick={() => save.mutate({ id, status, notes })}>
                                    <Save aria-hidden /> {save.isPending ? "A guardar…" : "Guardar alterações"}
                                </Button>
                                <Button className="w-full" variant="secondary" disabled={request.isFetching} onClick={() => request.refetch()}>
                                    <RefreshCw aria-hidden className={request.isFetching ? "animate-spin" : ""} /> Actualizar dados
                                </Button>
                            </Card>
                            <Card className="space-y-3 p-5">
                                <h2 className="font-bold">Resumo do pedido</h2>
                                <InfoItem label="Estado actual" value={<StatusPill status={item.status} />} />
                                <InfoItem label="Criado em" value={formatDateTime(item.createdAt)} />
                                <InfoItem label="Actualizado em" value={formatDateTime(item.updatedAt)} />
                                <InfoItem label="Origem" value={item.source || "—"} />
                            </Card>
                        </aside>
                    </div>
                </>
            )}
        </div>
    );
}
