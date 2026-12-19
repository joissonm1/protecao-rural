import * as React from "react"

function renderInline(value: string, keyPrefix: string): React.ReactNode[] {
    const parts = value.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
    return parts.map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`")) return <code key={`${keyPrefix}-${index}`} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={`${keyPrefix}-${index}`} className="font-semibold">{part.slice(2, -2)}</strong>
        return <React.Fragment key={`${keyPrefix}-${index}`}>{part}</React.Fragment>
    })
}

export function Markdown({ children, className }: { children: string; className?: string }) {
    const blocks = children.replace(/\r\n/g, "\n").split(/```([^\n]*)\n([\s\S]*?)```/g)
    const content: React.ReactNode[] = []
    for (let index = 0; index < blocks.length; index += 3) {
        const prose = blocks[index]
        if (prose?.trim()) {
            prose.trim().split(/\n\s*\n/).forEach((paragraph, paragraphIndex) => {
                content.push(<p key={`p-${index}-${paragraphIndex}`} className="whitespace-pre-wrap break-words text-sm leading-7 text-foreground sm:text-[15px]">{paragraph.split("\n").map((line, lineIndex) => <React.Fragment key={lineIndex}>{lineIndex > 0 && <br />}{renderInline(line, `i-${index}-${paragraphIndex}-${lineIndex}`)}</React.Fragment>)}</p>)
            })
        }
        if (index + 1 < blocks.length) {
            const language = blocks[index + 1].trim()
            const code = blocks[index + 2] ?? ""
            content.push(<div key={`code-${index}`} className="my-2 overflow-hidden rounded-xl border border-border bg-muted/60"><div className="flex items-center justify-between border-b border-border px-3 py-1.5"><span className="text-[11px] font-medium text-muted-foreground">{language || "Código"}</span></div><pre className="overflow-x-auto p-4 text-xs leading-6"><code>{code.replace(/\n$/, "")}</code></pre></div>)
        }
    }
    return <div className={`flex min-w-0 flex-col gap-3 ${className ?? ""}`}>{content}</div>
}
