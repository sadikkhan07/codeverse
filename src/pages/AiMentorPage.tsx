import React, { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";
import type { MentorMode } from "../types/codeverse";

const MODES: { id: MentorMode; label: string; icon: string }[] = [
    { id: "general", label: "General Mentor", icon: "sparkles" },
    { id: "review", label: "Code Review", icon: "code-2" },
    { id: "architecture", label: "System Design", icon: "layers" },
    { id: "debug", label: "Debug Help", icon: "terminal" },
];

const STARTER_PROMPTS: { label: string; mode: MentorMode; prompt: string }[] = [
    {
        label: "Review my IDE draft",
        mode: "review",
        prompt: "Review my attached Practice Center code draft for bugs, edge cases, and concurrency issues.",
    },
    {
        label: "Explain Acquire / Release",
        mode: "general",
        prompt: "Explain Rust Acquire and Release memory ordering with a short ring buffer trace.",
    },
    {
        label: "Design a rate limiter",
        mode: "architecture",
        prompt: "Design a distributed token-bucket rate limiter handling 100k requests/sec with Redis.",
    },
    {
        label: "Debug React context churn",
        mode: "debug",
        prompt: "How do I isolate and fix unnecessary re-renders coming from a shared React Context provider?",
    },
];

function formatInlineText(text: string, keyPrefix: string): React.ReactNode[] {
    const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return tokens.map((token, idx) => {
        const key = `${keyPrefix}-${idx}`;
        if (token.startsWith("`") && token.endsWith("`") && token.length >= 2) {
            return (
                <code
                    key={key}
                    className="px-1.5 py-0.5 rounded bg-ss-dark-roast border hud-border font-mono text-[12px] text-accent-amber"
                >
                    {token.slice(1, -1)}
                </code>
            );
        }
        if (token.startsWith("**") && token.endsWith("**") && token.length >= 4) {
            return (
                <strong key={key} className="font-semibold text-text-primary">
                    {token.slice(2, -2)}
                </strong>
            );
        }
        return <React.Fragment key={key}>{token}</React.Fragment>;
    });
}

function renderMessageContent(text: string): React.ReactNode {
    const segments = text.split(/(```[\s\S]*?```)/g);
    return (
        <div className="flex flex-col gap-2.5">
            {segments.map((segment, segIdx) => {
                if (segment.startsWith("```") && segment.endsWith("```")) {
                    const inner = segment.slice(3, -3);
                    const firstNewline = inner.indexOf("\n");
                    const lang = firstNewline >= 0 ? inner.slice(0, firstNewline).trim() : "";
                    const code = firstNewline >= 0 ? inner.slice(firstNewline + 1) : inner;
                    return (
                        <div
                            key={`code-${segIdx}`}
                            className="rounded-xl bg-ss-dark-roast border hud-border overflow-hidden"
                        >
                            {lang && (
                                <div className="px-3 py-1.5 border-b hud-border font-mono text-[11px] font-semibold uppercase text-text-muted">
                                    {lang}
                                </div>
                            )}
                            <pre className="p-3.5 overflow-x-auto font-mono text-xs text-text-primary leading-relaxed">
                                <code>{code.trimEnd()}</code>
                            </pre>
                        </div>
                    );
                }

                const lines = segment.split("\n");
                return (
                    <div key={`txt-${segIdx}`} className="flex flex-col gap-1.5">
                        {lines.map((line, lineIdx) => {
                            const trimmed = line.trim();
                            if (!trimmed) return <div key={`sp-${segIdx}-${lineIdx}`} className="h-1" />;
                            if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                                return (
                                    <div
                                        key={`li-${segIdx}-${lineIdx}`}
                                        className="flex items-start gap-2 pl-1 font-body text-sm leading-relaxed"
                                    >
                                        <span className="text-primary mt-0.5 select-none">·</span>
                                        <span>{formatInlineText(trimmed.slice(2), `li-${segIdx}-${lineIdx}`)}</span>
                                    </div>
                                );
                            }
                            return (
                                <p
                                    key={`p-${segIdx}-${lineIdx}`}
                                    className="font-body text-sm leading-relaxed whitespace-pre-wrap"
                                >
                                    {formatInlineText(line, `p-${segIdx}-${lineIdx}`)}
                                </p>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
}

export const AiMentorPage: React.FC = () => {
    const {
        mentorMessages,
        appendMentorMessage,
        clearMentorMessages,
        mentorPrefill,
        setMentorPrefill,
        problems,
        activeProblemId,
        codeDrafts,
        pushToast,
    } = useCodeVerse();

    const [mode, setMode] = useState<MentorMode>("general");
    const [input, setInput] = useState("");
    const [attachIdeDraft, setAttachIdeDraft] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorBanner, setErrorBanner] = useState<string | null>(null);

    const endRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const activeProblem = useMemo(
        () => problems.find((p) => p.id === activeProblemId) ?? problems[0],
        [problems, activeProblemId],
    );

    const activeDraft = activeProblem ? (codeDrafts[activeProblem.id] ?? activeProblem.starterCode) : "";
    const draftLineCount = activeDraft ? activeDraft.split("\n").length : 0;

    useEffect(() => {
        if (mentorPrefill) {
            setInput(mentorPrefill);
            setMentorPrefill("");
            textareaRef.current?.focus();
        }
    }, [mentorPrefill, setMentorPrefill]);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [mentorMessages.length, isLoading]);

    const sendMessage = async (overrideText?: string, overrideMode?: MentorMode) => {
        const textToSend = (overrideText ?? input).trim();
        if (!textToSend || isLoading) return;

        const activeMode = overrideMode ?? mode;
        if (overrideMode) setMode(overrideMode);

        setErrorBanner(null);
        const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const historySnapshot = mentorMessages.map((m) => ({ role: m.role, text: m.text }));

        appendMentorMessage({
            id: `u-${Date.now()}`,
            role: "user",
            text: textToSend,
            timestamp: nowLabel,
            mode: activeMode,
        });
        setInput("");
        setIsLoading(true);

        const contextPayload =
            attachIdeDraft && activeProblem
                ? `Problem: ${activeProblem.title} (${activeProblem.stack})\nFile: ${activeProblem.fileName}\n\n${activeDraft}`
                : undefined;

        try {
            const response = await fetch("/api/mentor", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: textToSend,
                    mode: activeMode,
                    history: historySnapshot,
                    context: contextPayload,
                }),
            });

            let payload: { reply?: string; error?: string } = {};
            try {
                payload = (await response.json()) as { reply?: string; error?: string };
            } catch {
                payload = {};
            }

            if (!response.ok) {
                const msg = payload.error || `Request failed with status ${response.status}.`;
                setErrorBanner(msg);
                pushToast("AI Mentor error", msg, "error");
                return;
            }

            if (!payload.reply) {
                const msg = "The mentor returned an empty response. Please try again.";
                setErrorBanner(msg);
                return;
            }

            appendMentorMessage({
                id: `a-${Date.now()}`,
                role: "assistant",
                text: payload.reply,
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                mode: activeMode,
            });
        } catch {
            const msg = "Could not reach the AI Mentor server endpoint. Please try again.";
            setErrorBanner(msg);
            pushToast("Network error", msg, "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void sendMessage();
        }
    };

    const handleClear = () => {
        clearMentorMessages();
        setErrorBanner(null);
        pushToast("Conversation cleared", "Started a fresh AI Mentor session.", "gold");
    };

    return (
        <div className="flex flex-col gap-5">
            {/* Header & Mode Selector */}
            <section className="hud-card rounded-2xl border p-5 lg:p-6 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                            <span className="font-display text-3xl font-bold  tracking-wider text-primary">AI </span>
                            Mentor
                        </h1>
                    </div>

                    <button
                        type="button"
                        onClick={handleClear}
                        className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary hover:border-primary/40 font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                        <Icon name="rotate-ccw" className="w-3.5 h-3.5" />
                        <span>Clear Chat</span>
                    </button>
                </div>

                <div
                    className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
                    role="tablist"
                    aria-label="AI Mentor modes"
                >
                    {MODES.map((m) => {
                        const active = mode === m.id;
                        return (
                            <button
                                key={m.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setMode(m.id)}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                    active
                                        ? "bg-primary text-on-primary border-primary"
                                        : "bg-ss-dark-roast/80 text-text-secondary hud-border hover:text-text-primary hover:border-primary/40"
                                }`}
                            >
                                <Icon name={m.icon} className="w-3.5 h-3.5" />
                                <span>{m.label}</span>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Main Split Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-4 items-start">
                {/* Conversation Panel */}
                <section className="hud-card rounded-2xl border flex flex-col min-h-[540px] max-h-[72vh] overflow-hidden">
                    {errorBanner && (
                        <div
                            role="alert"
                            className="mx-4 mt-4 rounded-xl border border-error/50 bg-error/10 px-4 py-3 flex items-start justify-between gap-3"
                        >
                            <p className="font-body text-xs text-error leading-relaxed">{errorBanner}</p>
                            <button
                                type="button"
                                onClick={() => setErrorBanner(null)}
                                aria-label="Dismiss error"
                                className="text-error/80 hover:text-error cursor-pointer shrink-0"
                            >
                                <Icon name="x" className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    <div className="flex-1 overflow-y-auto p-5 lg:p-6 flex flex-col gap-4">
                        {mentorMessages.map((msg) => {
                            const isUser = msg.role === "user";
                            return (
                                <div key={msg.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                                    <article
                                        className={`max-w-[90%] lg:max-w-[82%] rounded-2xl border p-4 ${
                                            isUser
                                                ? "bg-primary/15 border-primary/40 text-text-primary"
                                                : "bg-ss-dark-roast/85 hud-border text-text-primary"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-4 mb-2 font-mono text-[11px] font-semibold">
                                            <span className={isUser ? "text-highlight" : "text-primary"}>
                                                {isUser ? "YOU" : "AI MENTOR"}
                                                {msg.mode ? ` · ${msg.mode.toUpperCase()}` : ""}
                                            </span>
                                            <span className="text-text-muted">{msg.timestamp}</span>
                                        </div>
                                        {renderMessageContent(msg.text)}
                                    </article>
                                </div>
                            );
                        })}

                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl border hud-border bg-ss-dark-roast/85 px-4 py-3 flex items-center gap-2.5 text-text-secondary font-mono text-xs">
                                    <Icon name="sparkles" className="w-4 h-4 text-accent-amber" />
                                    <span>Thinking...</span>
                                </div>
                            </div>
                        )}
                        <div ref={endRef} />
                    </div>

                    {/* Composer */}
                    <div className="border-t hud-border p-4 bg-ss-charcoal/50 flex flex-col gap-2.5">
                        {attachIdeDraft && activeProblem && (
                            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/35 font-mono text-[11px] text-accent-amber">
                                <span className="truncate">
                                    Attached: {activeProblem.fileName} ({draftLineCount} lines)
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setAttachIdeDraft(false)}
                                    aria-label="Detach IDE draft"
                                    className="hover:text-text-primary cursor-pointer shrink-0"
                                >
                                    <Icon name="x" className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}

                        <div className="flex items-end gap-2.5">
                            <textarea
                                ref={textareaRef}
                                rows={2}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask a question, paste a stack trace, or request a code review..."
                                className="flex-1 rounded-xl bg-ss-dark-roast border hud-border px-3.5 py-2.5 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold focus-visible:ring-2 focus-visible:ring-primary/40 resize-none"
                            />
                            <button
                                type="button"
                                disabled={isLoading || !input.trim()}
                                onClick={() => void sendMessage()}
                                className="h-11 px-4 rounded-xl bg-primary text-on-primary hover:bg-accent-amber disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-2 font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                                <Icon name="send" className="w-4 h-4" />
                                <span>Send</span>
                            </button>
                        </div>
                    </div>
                </section>

                {/* Side Context & Prompts */}
                <aside className="flex flex-col gap-4">
                    {activeProblem && (
                        <section className="hud-card rounded-2xl border p-5 flex flex-col gap-3">
                            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
                                <Icon name="code-2" className="w-4 h-4" />
                                <span>IDE CONTEXT</span>
                            </div>
                            <p className="font-title text-sm font-semibold text-text-primary">{activeProblem.title}</p>
                            <p className="font-mono text-xs text-text-muted tabular-nums">
                                {activeProblem.fileName} · {draftLineCount} lines
                            </p>
                            <button
                                type="button"
                                onClick={() => setAttachIdeDraft((v) => !v)}
                                className={`w-full py-2 px-3 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                    attachIdeDraft
                                        ? "bg-primary/15 border-primary/50 text-highlight"
                                        : "bg-ss-dark-roast hud-border text-text-secondary hover:text-text-primary hover:border-primary/40"
                                }`}
                            >
                                {attachIdeDraft ? "Draft Attached" : "Attach IDE Draft"}
                            </button>
                        </section>
                    )}

                    <section className="hud-card rounded-2xl border p-5 flex flex-col gap-3">
                        <span className="font-mono text-xs font-semibold text-highlight">STARTER PROMPTS</span>
                        <div className="flex flex-col gap-2">
                            {STARTER_PROMPTS.map((item) => (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => {
                                        if (item.mode === "review") setAttachIdeDraft(true);
                                        setMode(item.mode);
                                        setInput(item.prompt);
                                        textareaRef.current?.focus();
                                    }}
                                    className="text-left p-3 rounded-xl bg-ss-dark-roast/80 border hud-border hover:border-primary/50 transition-colors cursor-pointer"
                                >
                                    <p className="font-label text-xs font-semibold text-text-primary">{item.label}</p>
                                    <p className="font-mono text-[11px] text-text-muted mt-0.5 uppercase">
                                        {item.mode}
                                    </p>
                                </button>
                            ))}
                        </div>
                    </section>
                </aside>
            </div>
        </div>
    );
};
