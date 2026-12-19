"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import {
    ArrowUpIcon, BotIcon, CheckIcon, ChevronDownIcon, CopyIcon,
    LoaderCircleIcon, MessageCircleDashedIcon, PencilIcon, RefreshCcwIcon,
    SquareIcon, ThumbsDownIcon, ThumbsUpIcon, UserIcon,
} from "lucide-react"

import { Markdown } from "@/components/markdown"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/shadcn-button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { Message, MessageContent, MessageFooter } from "@/components/ui/message"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from "@/components/ui/message-scroller"
import { useSession } from "@/stores/session"

const providers = [
    { name: "Google", models: [{ id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" }] },
    // { name: "Mistral", models: [{ id: "mistral-small-2603", name: "Mistral Small" }] },
    { name: "Cohere", models: [{ id: "command-a-03-2025", name: "Command A" }] },
    // { name: "Groq", models: [{ id: "qwen/qwen3.6-27b", name: "Qwen 3.6 27B" }] },
]
const models = providers.flatMap((provider) => provider.models)
const suggestions = ["Quais são as coberturas do seguro automóvel?", "Como participar um sinistro?", "Quais são os documentos necessários para contratar um seguro?"]

type Feedback = "like" | "dislike"

export default function ChatPage() {
    const [draft, setDraft] = React.useState("")
    const [model, setModel] = React.useState(models[0].id)
    const [copied, setCopied] = React.useState<string | null>(null)
    const [feedback, setFeedback] = React.useState<Record<string, Feedback | null>>({})
    const formRef = React.useRef<HTMLFormElement>(null)
    const transport = React.useMemo(() => new DefaultChatTransport({
        api: "/api/assistent",
        body: { model },
        headers: (): Record<string, string> => {
            const token = useSession.getState().token;
            const headers: Record<string, string> = {};
            if (token) headers.Authorization = `Bearer ${token}`; return headers
        }
    }), [model])
    const { messages, sendMessage, setMessages, status, stop, error, regenerate } = useChat({ transport })
    const busy = status === "submitted" || status === "streaming"
    const currentModel = models.find((item) => item.id === model) ?? models[0]

    function send(text: string) {
        const value = text.trim()
        if (!value || busy) return
        void sendMessage({ text: value })
        setDraft("")
    }

    function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        send(draft)
    }

    async function copyMessage(id: string, text: string) {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(id)
            window.setTimeout(() => setCopied((current) => current === id ? null : current), 1800)
        } catch {
            setCopied(null)
        }
    }

    function editMessage(text: string, index: number) {
        setDraft(text)
        setMessages(messages.slice(0, index))
    }

    function resetConversation() {
        stop()
        setMessages([])
        setDraft("")
        setFeedback({})
    }

    return (
        <TooltipProvider>
            <MessageScrollerProvider>
                <section className="flex h-[calc(100dvh-8rem)] min-h-[420px] w-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-background lg:min-h-0">
                    <div className="min-h-0 flex-1 bg-muted/10">
                        {messages.length === 0 ? (
                            <div className="flex h-full flex-col items-center justify-center px-5 py-8 text-center">
                                <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"><MessageCircleDashedIcon className="size-7" /></div>
                                <h2 className="text-lg font-semibold text-foreground">Como podemos ajudar?</h2>
                                <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Coloque as suas dúvidas sobre seguros, apólices, coberturas e serviços da Nossa Seguros.</p>
                                <div className="mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
                                    {suggestions.map((suggestion) => <Button key={suggestion} type="button" size="sm" variant="outline" className="h-auto whitespace-normal rounded-full px-3 py-2 text-xs" onClick={() => send(suggestion)} disabled={busy}>{suggestion}</Button>)}
                                </div>
                            </div>
                        ) : (
                            <MessageScroller>
                                <MessageScrollerViewport>
                                    <MessageScrollerContent aria-busy={busy} className="mx-auto w-full max-w-5xl gap-7 px-4 py-6 sm:px-7 lg:px-10">
                                        {messages.map((message, index) => {
                                            const isUser = message.role === "user"
                                            const text = message.parts.filter((part) => part.type === "text").map((part) => part.text).join("\n")
                                            const toolParts = message.parts.filter((part) => part.type.startsWith("tool-"))
                                            if (!text && toolParts.length === 0) return null
                                            return (
                                                <MessageScrollerItem key={message.id} scrollAnchor>
                                                    <Message align={isUser ? "end" : "start"}>
                                                        <div className={`mt-1 flex size-8 shrink-0 items-center justify-center rounded-full ${isUser ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}`}>{isUser ? <UserIcon className="size-4" /> : <BotIcon className="size-4" />}</div>
                                                        <MessageContent className="max-w-[calc(100%-2.5rem)] sm:max-w-[min(90%,60rem)]">
                                                            {text && (isUser ? <Bubble align="end" variant="muted"><BubbleContent className="whitespace-pre-wrap break-words">{text}</BubbleContent></Bubble> : <Markdown>{text}</Markdown>)}
                                                            {toolParts.map((part, toolIndex) => <ToolExecution key={`${message.id}-${toolIndex}`} part={part as unknown as ToolPartView} />)}
                                                            <MessageFooter className="gap-1 px-0 opacity-0 transition-opacity group-hover/message:opacity-100 focus-within:opacity-100">
                                                                <MessageAction label={copied === message.id ? "Copiado" : "Copiar"} onClick={() => void copyMessage(message.id, text)}>{copied === message.id ? <CheckIcon /> : <CopyIcon />}</MessageAction>
                                                                {isUser ? <MessageAction label="Editar" onClick={() => editMessage(text, index)}><PencilIcon /></MessageAction> : <>
                                                                    <MessageAction label="Boa resposta" aria-pressed={feedback[message.id] === "like"} onClick={() => setFeedback((current) => ({ ...current, [message.id]: current[message.id] === "like" ? null : "like" }))}><ThumbsUpIcon className={feedback[message.id] === "like" ? "fill-current" : undefined} /></MessageAction>
                                                                    <MessageAction label="Má resposta" aria-pressed={feedback[message.id] === "dislike"} onClick={() => setFeedback((current) => ({ ...current, [message.id]: current[message.id] === "dislike" ? null : "dislike" }))}><ThumbsDownIcon className={feedback[message.id] === "dislike" ? "fill-current" : undefined} /></MessageAction>
                                                                    <MessageAction label="Tentar novamente" onClick={() => void regenerate()}><RefreshCcwIcon /></MessageAction>
                                                                </>}
                                                            </MessageFooter>
                                                        </MessageContent>
                                                    </Message>
                                                </MessageScrollerItem>
                                            )
                                        })}
                                        {busy && <MessageScrollerItem><Message><div className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"><BotIcon className="size-4" /></div><MessageContent><div className="flex items-center gap-2 py-2 text-sm text-muted-foreground"><LoaderCircleIcon className="size-4 animate-spin" />O assistente está a responder...</div></MessageContent></Message></MessageScrollerItem>}
                                    </MessageScrollerContent>
                                </MessageScrollerViewport>
                                <MessageScrollerButton />
                            </MessageScroller>
                        )}
                    </div>

                    <footer className="shrink-0  bg-background">
                        <div className="mx-auto w-full max-w-5xl">
                            {error && <p role="alert" className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">Não foi possível obter uma resposta. Verifique a ligação e tente novamente.</p>}
                            <form ref={formRef} onSubmit={onSubmit}>
                                <InputGroup className="rounded-2xl border-border bg-background shadow-sm transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/10">
                                    <InputGroupTextarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Escreva a sua mensagem..." aria-label="Mensagem" disabled={busy} rows={2} className="min-h-16 max-h-40 px-4 py-3 text-sm leading-6 placeholder:text-muted-foreground/80 sm:min-h-[4.5rem]" onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); formRef.current?.requestSubmit() } }} />
                                    <InputGroupAddon align="block-end" className="flex-wrap px-3 pb-3">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild><InputGroupButton size="sm" variant="outline" aria-label={`Modelo: ${currentModel.name}`} disabled={busy}>{currentModel.name}<ChevronDownIcon /></InputGroupButton></DropdownMenuTrigger>
                                            <DropdownMenuContent align="start" className="w-56">
                                                <DropdownMenuRadioGroup value={model} onValueChange={setModel}>
                                                    {providers.map((provider, index) => <React.Fragment key={provider.name}>{index > 0 && <DropdownMenuSeparator />}<DropdownMenuGroup><DropdownMenuLabel>{provider.name}</DropdownMenuLabel>{provider.models.map((item) => <DropdownMenuRadioItem key={item.id} value={item.id}>{item.name}</DropdownMenuRadioItem>)}</DropdownMenuGroup></React.Fragment>)}
                                                </DropdownMenuRadioGroup>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <span className="hidden text-xs text-muted-foreground sm:inline">Enter para enviar · Shift + Enter para nova linha</span>
                                        <InputGroupButton type={busy ? "button" : "submit"} variant="default" size="icon-sm" className="ml-auto size-9 rounded-xl" disabled={!busy && !draft.trim()} aria-label={busy ? "Parar resposta" : "Enviar mensagem"} onClick={busy ? stop : undefined}>{busy ? <SquareIcon /> : <ArrowUpIcon />}</InputGroupButton>
                                    </InputGroupAddon>
                                </InputGroup>
                            </form>
                            <p className="mt-2 text-center text-[11px] leading-4 text-muted-foreground">As informações apresentadas são orientativas e devem ser confirmadas junto da Nossa Seguros.</p>
                        </div>
                    </footer>
                </section>
            </MessageScrollerProvider>
        </TooltipProvider>
    )
}

function MessageAction({ label, children, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
    return <Tooltip><TooltipTrigger asChild><Button type="button" variant="ghost" size="icon" className="size-7 rounded-md" aria-label={label} {...props}>{children}</Button></TooltipTrigger><TooltipContent><p>{label}</p></TooltipContent></Tooltip>
}

type ToolPartView = {
    type: string
    state?: string
    input?: unknown
    output?: unknown
    errorText?: string
}

function ToolExecution({ part }: { part: ToolPartView }) {
    const name = part.type.replace(/^tool-/, "").replaceAll("_", " ")
    const completed = part.state === "output-available"
    const failed = part.state === "output-error"
    const running = !completed && !failed
    const label = completed ? "Concluída" : failed ? "Falhou" : "Em execução"

    return (
        <div className="my-3 flex items-start gap-3 rounded-xl border border-border/80 bg-muted/30 px-3 py-3 text-sm">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground">
                {running ? <LoaderCircleIcon className="size-4 animate-spin text-primary" /> : failed ? <span className="font-semibold text-destructive">!</span> : <CheckIcon className="size-4 text-emerald-600" />}
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium capitalize text-foreground">{name}</span>
                    <span className={`text-xs ${failed ? "text-destructive" : completed ? "text-emerald-600" : "text-muted-foreground"}`}>{label}</span>
                </div>
                {failed && <p className="mt-1 break-words text-xs text-destructive">{part.errorText || "Não foi possível executar esta ferramenta."}</p>}
            </div>
        </div>
    )
}
