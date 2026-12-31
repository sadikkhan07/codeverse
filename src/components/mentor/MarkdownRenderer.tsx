import React from "react";
import { Check, Copy, ExternalLink, Lightbulb } from "lucide-react";

interface MarkdownRendererProps {
    text: string;
    onCopyCode?: (code: string) => void;
    onExplainCode?: (code: string, language: string) => void;
    onOpenInIde?: (code: string, language: string) => void;
    compact?: boolean;
}

const KEYWORDS = new Set(
    (
        "const let var function return if else for while do switch case break continue new class extends implements interface type enum " +
        "import from export default async await try catch finally throw typeof instanceof in of as public private protected static readonly " +
        "def elif pass lambda with yield None True False self print struct fn mut pub use mod match impl trait crate loop crate " +
        "int float double char void bool string long short unsigned signed package func go defer chan map range select " +
        "SELECT FROM WHERE INSERT UPDATE DELETE JOIN CREATE TABLE INTO VALUES NULL TRUE FALSE AND OR NOT ORDER BY GROUP LIMIT"
    ).split(/\s+/),
);

const HASH_COMMENT_LANGS = new Set([
    "python",
    "py",
    "ruby",
    "rb",
    "bash",
    "sh",
    "shell",
    "zsh",
    "yaml",
    "yml",
    "toml",
    "r",
    "perl",
    "powershell",
]);

const tokenClass: Record<string, string> = {
    comment: "text-text-muted italic",
    string: "text-success",
    number: "text-accent-cream",
    keyword: "text-primary font-semibold",
    fn: "text-highlight",
    plain: "text-text-primary",
};

interface Token {
    kind: keyof typeof tokenClass;
    value: string;
}

function tokenizeLine(line: string, language: string): Token[] {
    const lang = language.toLowerCase();
    const hashComments = HASH_COMMENT_LANGS.has(lang) || lang === "";
    const commentPattern = hashComments
        ? "#[^\\n]*"
        : lang === "html" || lang === "xml"
          ? "<!--[\\s\\S]*?-->"
          : "//[^\\n]*|/\\*[\\s\\S]*?\\*/";
    const pattern = new RegExp(
        `(${commentPattern})|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|\\b(\\d+(?:\\.\\d+)?)\\b|\\b([A-Za-z_$][\\w$]*)\\b`,
        "g",
    );
    const tokens: Token[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(line)) !== null) {
        if (match.index > lastIndex) {
            tokens.push({ kind: "plain", value: line.slice(lastIndex, match.index) });
        }
        const value = match[0];
        if (match[1] !== undefined) {
            tokens.push({ kind: "comment", value });
        } else if (match[2] !== undefined) {
            tokens.push({ kind: "string", value });
        } else if (match[3] !== undefined) {
            tokens.push({ kind: "number", value });
        } else if (KEYWORDS.has(value.toUpperCase()) || KEYWORDS.has(value)) {
            tokens.push({ kind: "keyword", value });
        } else {
            const rest = line.slice(match.index + value.length);
            if (/^\s*\(/.test(rest)) tokens.push({ kind: "fn", value });
            else tokens.push({ kind: "plain", value });
        }
        lastIndex = match.index + value.length;
    }
    if (lastIndex < line.length) tokens.push({ kind: "plain", value: line.slice(lastIndex) });
    return tokens.length ? tokens : [{ kind: "plain", value: line }];
}

const CodeBlock: React.FC<{
    language: string;
    code: string;
    onCopyCode?: (code: string) => void;
    onExplainCode?: (code: string, language: string) => void;
    onOpenInIde?: (code: string, language: string) => void;
}> = ({ language, code, onCopyCode, onExplainCode, onOpenInIde }) => {
    const [copied, setCopied] = React.useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
        } catch {
            const ta = document.createElement("textarea");
            ta.value = code;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
        }
        setCopied(true);
        onCopyCode?.(code);
        window.setTimeout(() => setCopied(false), 1500);
    };

    const lines = code.replace(/\r\n/g, "\n").split("\n");

    return (
        <div className="rounded-xl bg-ss-dark-roast border hud-border overflow-hidden my-2">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b hud-border bg-ss-charcoal/60">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                    {language || "code"}
                </span>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => void handleCopy()}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-label font-semibold text-text-secondary hover:text-text-primary hover:bg-ss-slate/60 cursor-pointer transition-colors"
                    >
                        {copied ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
                        {copied ? "Copied" : "Copy"}
                    </button>
                    {onExplainCode && (
                        <button
                            type="button"
                            onClick={() => onExplainCode(code, language)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-label font-semibold text-text-secondary hover:text-text-primary hover:bg-ss-slate/60 cursor-pointer transition-colors"
                        >
                            <Lightbulb className="w-3 h-3" />
                            Explain
                        </button>
                    )}
                    {onOpenInIde && (
                        <button
                            type="button"
                            onClick={() => onOpenInIde(code, language)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-label font-semibold text-text-secondary hover:text-text-primary hover:bg-ss-slate/60 cursor-pointer transition-colors"
                        >
                            <ExternalLink className="w-3 h-3" />
                            Open in IDE
                        </button>
                    )}
                </div>
            </div>
            <pre className="p-3.5 overflow-x-auto font-mono text-xs leading-relaxed max-w-full">
                <code>
                    {lines.map((line, li) => (
                        <div key={li} className="whitespace-pre">
                            {line === "" ? (
                                <span> </span>
                            ) : (
                                tokenizeLine(line, language).map((tok, ti) => (
                                    <span key={ti} className={tokenClass[tok.kind]}>
                                        {tok.value}
                                    </span>
                                ))
                            )}
                        </div>
                    ))}
                </code>
            </pre>
        </div>
    );
};

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
    const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\((https?:\/\/[^\s)]+)\)|\*[^*\n]+\*)/g);
    return tokens.map((token, i) => {
        const key = `${keyPrefix}-${i}`;
        if (!token) return null;
        if (token.startsWith("`") && token.endsWith("`") && token.length >= 2) {
            return (
                <code
                    key={key}
                    className="px-1.5 py-0.5 rounded bg-ss-dark-roast border hud-border font-mono text-[12px] text-accent-amber break-words"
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
        const link = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
        if (link) {
            return (
                <a
                    key={key}
                    href={link[2]}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-accent-amber underline underline-offset-2 hover:text-accent-cream break-all"
                >
                    {link[1]}
                </a>
            );
        }
        if (token.startsWith("*") && token.endsWith("*") && token.length >= 3) {
            return (
                <em key={key} className="italic text-text-secondary">
                    {token.slice(1, -1)}
                </em>
            );
        }
        return <React.Fragment key={key}>{token}</React.Fragment>;
    });
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
    text,
    onCopyCode,
    onExplainCode,
    onOpenInIde,
    compact = false,
}) => {
    const segments = text.split(/(```[\s\S]*?```)/g);
    return (
        <div className={`flex flex-col ${compact ? "gap-1.5" : "gap-2.5"} min-w-0 max-w-full`}>
            {segments.map((segment, segIdx) => {
                if (segment.startsWith("```") && segment.endsWith("```")) {
                    const inner = segment.slice(3, -3);
                    const firstNewline = inner.indexOf("\n");
                    const lang = firstNewline >= 0 ? inner.slice(0, firstNewline).trim() : "";
                    const code = firstNewline >= 0 ? inner.slice(firstNewline + 1) : inner;
                    return (
                        <CodeBlock
                            key={`code-${segIdx}`}
                            language={lang}
                            code={code.replace(/\n$/, "")}
                            onCopyCode={onCopyCode}
                            onExplainCode={onExplainCode}
                            onOpenInIde={onOpenInIde}
                        />
                    );
                }

                const lines = segment.split(/\r?\n/);
                const blocks: React.ReactNode[] = [];
                let listItems: React.ReactNode[] = [];
                let listOrdered = false;
                const flushList = () => {
                    if (listItems.length === 0) return;
                    const Tag = listOrdered ? "ol" : "ul";
                    blocks.push(
                        <Tag
                            key={`list-${segIdx}-${blocks.length}`}
                            className={`${listOrdered ? "list-decimal" : "list-disc"} pl-5 space-y-1 font-body text-sm leading-relaxed text-text-primary`}
                        >
                            {listItems}
                        </Tag>,
                    );
                    listItems = [];
                };

                lines.forEach((line, lineIdx) => {
                    const key = `l-${segIdx}-${lineIdx}`;
                    const trimmed = line.trim();
                    if (!trimmed) {
                        flushList();
                        return;
                    }
                    const heading = /^(#{1,4})\s+(.+)$/.exec(trimmed);
                    if (heading) {
                        flushList();
                        const level = heading[1].length;
                        const cls =
                            level <= 1
                                ? "font-headline text-lg font-semibold text-text-primary"
                                : level === 2
                                  ? "font-headline text-base font-semibold text-text-primary"
                                  : "font-title text-sm font-semibold text-text-primary";
                        blocks.push(
                            <p key={key} className={`${cls} mt-1`}>
                                {renderInline(heading[2], key)}
                            </p>,
                        );
                        return;
                    }
                    const bullet = /^[-*+]\s+(.+)$/.exec(trimmed);
                    if (bullet) {
                        if (listItems.length > 0 && listOrdered) flushList();
                        listOrdered = false;
                        listItems.push(
                            <li key={key} className="marker:text-primary">
                                {renderInline(bullet[1], key)}
                            </li>,
                        );
                        return;
                    }
                    const ordered = /^(\d+)[.)]\s+(.+)$/.exec(trimmed);
                    if (ordered) {
                        if (listItems.length > 0 && !listOrdered) flushList();
                        listOrdered = true;
                        listItems.push(
                            <li key={key} className="marker:text-primary">
                                {renderInline(ordered[2], key)}
                            </li>,
                        );
                        return;
                    }
                    flushList();
                    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
                        blocks.push(<hr key={key} className="border-t hud-border my-1" />);
                        return;
                    }
                    if (trimmed.startsWith(">")) {
                        blocks.push(
                            <blockquote
                                key={key}
                                className="border-l-2 border-primary/60 pl-3 font-body text-sm text-text-secondary leading-relaxed"
                            >
                                {renderInline(trimmed.replace(/^>\s?/, ""), key)}
                            </blockquote>,
                        );
                        return;
                    }
                    blocks.push(
                        <p key={key} className="font-body text-sm leading-relaxed text-text-primary whitespace-pre-wrap break-words">
                            {renderInline(line, key)}
                        </p>,
                    );
                });
                flushList();
                return (
                    <React.Fragment key={`txt-${segIdx}`}>
                        {blocks.length ? blocks : null}
                    </React.Fragment>
                );
            })}
        </div>
    );
};
