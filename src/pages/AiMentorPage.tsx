import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    AlertCircle,
    BookOpen,
    Bug,
    Check,
    ClipboardCheck,
    Code2,
    Copy,
    FileCode2,
    Menu,
    MessageSquare,
    PanelLeftClose,
    PanelLeftOpen,
    Paperclip,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Send,
    Sparkles,
    Square,
    Trash2,
    Upload,
    Wrench,
    X,
    Zap,
    Clock,
    CheckCircle2,
    History,
    Box,
} from "lucide-react";
import { MarkdownRenderer } from "../components/mentor/MarkdownRenderer";
import { ProposalCard } from "../components/mentor/ProposalCard";
import { useCodeVerse } from "../context/CodeVerseContext";
import {
    buildMentorApiRequest,
    detectLanguageFromFilename,
    isSensitivePath,
    parseMentorProposals,
    streamMentorReply,
} from "../lib/mentorClient";
import type {
    IdeProblem,
    MentorActionKind,
    MentorAttachment,
    MentorConversation,
    MentorFileChange,
    MentorFileProposal,
    MentorMessage,
    MentorMode,
    MentorProjectContext,
    MentorRequestContext,
} from "../types/codeverse";

const MAX_ATTACHMENT_BYTES = 150 * 1024;
const MAX_ATTACHMENT_CHARS = 20000;
const MAX_ATTACHMENTS = 5;

const MODE_LABEL: Record<MentorMode, string> = {
    general: "General",
    review: "Code Review",
    architecture: "Architecture",
    debug: "Debug",
};

type QuickAction = "ask" | "explain" | "build" | "review";

const QUICK_ACTIONS: Array<{
    id: QuickAction;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
}> = [
    {
        id: "ask",
        label: "Ask a Question",
        description: "Get answers to coding questions.",
        icon: MessageSquare,
    },
    {
        id: "explain",
        label: "Explain Code",
        description: "Understand any snippet or concept.",
        icon: Code2,
    },
    {
        id: "build",
        label: "Build a Project",
        description: "Plan the stack, files and architecture.",
        icon: Box,
    },
    {
        id: "review",
        label: "Review My Code",
        description: "Check quality, safety and edge cases.",
        icon: ClipboardCheck,
    },
];

interface SendOptions {
    overrideText?: string;
    overrideContext?: MentorRequestContext;
    overrideAction?: MentorActionKind;
    conversationId?: string;
    newConversation?: MentorConversation;
    attachments?: MentorAttachment[];
}

function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatConversationTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    const now = new Date();
    const sameDay = date.toDateString() === now.toDateString();
    if (sameDay) return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function contextLabel(context: MentorRequestContext | undefined): string | undefined {
    if (!context) return undefined;
    const parts: string[] = [];
    if (context.lesson) parts.push(`Lesson · ${context.lesson.lessonTitle}`);
    if (context.ide) parts.push(`IDE · ${context.ide.fileName}`);
    if (context.mcq) parts.push(`MCQ · ${context.mcq.topic}`);
    if (context.project) parts.push(`Project · ${context.project.title}`);
    return parts.length ? parts.join(" · ") : undefined;
}

function makeIdeContext(problem: IdeProblem, code: string): NonNullable<MentorRequestContext["ide"]> {
    return {
        problemId: problem.id,
        title: problem.title,
        fileName: problem.fileName,
        stack: problem.stack,
        code,
        testResults: problem.defaultTests?.map((t) => ({
            name: t.name,
            status: t.status,
            detail: t.detail,
        })),
    };
}

async function copyText(text: string): Promise<void> {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
    }
}

const MentorMessageItem: React.FC<{
    msg: MentorMessage;
    conversationId: string | null;
    existingFiles: Record<string, string> | null;
    projectTitle?: string;
    changeRecords: MentorFileChange[];
    canRetry: boolean;
    onCopyMessage: (msg: MentorMessage) => void;
    onRetry: (assistantId: string) => void;
    onExplainCode: (code: string, language: string) => void;
    onOpenInIde: (code: string, language: string) => void;
    onApply: (proposals: MentorFileProposal[]) => void;
    onRollback: (changeId: string) => void;
}> = ({
    msg,
    conversationId,
    existingFiles,
    projectTitle,
    changeRecords,
    canRetry,
    onCopyMessage,
    onRetry,
    onExplainCode,
    onOpenInIde,
    onApply,
    onRollback,
}) => {
    const isUser = msg.role === "user";
    const parsed = useMemo(
        () => (msg.role === "assistant" ? parseMentorProposals(msg.text) : null),
        [msg.role, msg.text],
    );

    if (isUser) {
        return (
            <div className="flex justify-end min-w-0">
                <article className="max-w-[92%] lg:max-w-[82%] min-w-0 rounded-2xl border border-primary/35 bg-primary/15 p-3.5 lg:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-[10px] font-semibold">
                        <span className="text-highlight">YOU</span>
                        <span className="text-text-muted">{msg.timestamp}</span>
                    </div>
                    {msg.attachments && msg.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {msg.attachments.map((a) => (
                                <span
                                    key={a.id}
                                    className="inline-flex items-center gap-1 max-w-full rounded-md border hud-border bg-ss-dark-roast/70 px-2 py-1 font-mono text-[10px] text-text-secondary"
                                >
                                    <FileCode2 className="w-3 h-3 text-accent-amber shrink-0" />
                                    <span className="truncate">{a.name}</span>
                                    {a.truncated && <span className="text-text-muted shrink-0">· cut</span>}
                                </span>
                            ))}
                        </div>
                    )}
                    {msg.contextLabel && (
                        <p className="mb-2 font-mono text-[10px] text-accent-amber truncate">{msg.contextLabel}</p>
                    )}
                    <MarkdownRenderer text={msg.text} compact />
                </article>
            </div>
        );
    }

    const cleanText = parsed?.cleanText ?? msg.text;
    const proposals = parsed?.proposals ?? [];

    return (
        <div className="flex justify-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/35 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
            </div>
            <article className="flex-1 min-w-0 max-w-full rounded-2xl border hud-border bg-ss-dark-roast/85 p-3.5 lg:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-[10px] font-semibold">
                    <span className="text-primary">
                        AI MENTOR
                        {msg.action && msg.action !== "general" ? ` · ${msg.action.toUpperCase()}` : ""}
                        {msg.mode && msg.mode !== "general" ? ` · ${MODE_LABEL[msg.mode].toUpperCase()}` : ""}
                    </span>
                    <span className="text-text-muted">{msg.timestamp}</span>
                </div>

                {cleanText && (
                    <MarkdownRenderer
                        text={cleanText}
                        onCopyCode={() => undefined}
                        onExplainCode={onExplainCode}
                        onOpenInIde={onOpenInIde}
                    />
                )}

                {msg.status === "streaming" && (
                    <div className="mt-2 flex items-center gap-2 font-mono text-[11px] text-text-secondary">
                        <span className="inline-flex gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent-amber animate-pulse" />
                            <span className="w-1.5 h-1.5 rounded-full bg-accent-amber animate-pulse [animation-delay:150ms]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-accent-amber animate-pulse [animation-delay:300ms]" />
                        </span>
                        <span>{cleanText ? "Writing response..." : "Thinking..."}</span>
                    </div>
                )}

                {msg.status === "stopped" && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border hud-border bg-ss-charcoal/40 px-3 py-2">
                        <span className="font-mono text-[11px] text-text-muted">Generation stopped.</span>
                        <button
                            type="button"
                            disabled={!canRetry}
                            onClick={() => onRetry(msg.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border hud-border text-text-secondary hover:text-text-primary disabled:opacity-45 font-label text-[11px] font-semibold cursor-pointer"
                        >
                            <RotateCcw className="w-3 h-3" /> Retry
                        </button>
                    </div>
                )}

                {msg.status === "error" && (
                    <div
                        role="alert"
                        className="mt-2 rounded-xl border border-error/40 bg-error/10 px-3 py-2.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                    >
                        <div className="flex items-start gap-2 min-w-0">
                            <AlertCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                            <div className="min-w-0">
                                <p className="font-title text-xs font-semibold text-error">Could not get a response</p>
                                <p className="font-body text-[11px] text-text-secondary leading-relaxed mt-0.5 break-words">
                                    {msg.error || "The mentor request failed. Try again."}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            disabled={!canRetry}
                            onClick={() => onRetry(msg.id)}
                            className="inline-flex items-center gap-1.5 self-start px-2.5 py-1.5 rounded-md border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary disabled:opacity-45 font-label text-[11px] font-semibold cursor-pointer shrink-0"
                        >
                            <RotateCcw className="w-3 h-3" /> Retry
                        </button>
                    </div>
                )}

                {proposals.length > 0 && conversationId && (
                    <div className="mt-3">
                        <ProposalCard
                            proposals={proposals}
                            existingFiles={existingFiles}
                            projectTitle={projectTitle}
                            changeRecords={changeRecords}
                            conversationId={conversationId}
                            onApply={onApply}
                            onRollback={onRollback}
                        />
                    </div>
                )}

                {cleanText && msg.status !== "streaming" && (
                    <div className="mt-3 pt-2 border-t hud-border flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => onCopyMessage(msg)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-text-muted hover:text-text-primary hover:bg-ss-slate/50 font-label text-[10px] font-semibold cursor-pointer transition-colors"
                        >
                            <Copy className="w-3 h-3" /> Copy message
                        </button>
                    </div>
                )}
            </article>
        </div>
    );
};

export const AiMentorPage: React.FC = () => {
    const {
        mentorConversations,
        activeMentorConversationId,
        mentorFileChanges,
        createMentorConversation,
        setActiveMentorConversation,
        renameMentorConversation,
        deleteMentorConversation,
        addMentorMessage,
        updateMentorMessage,
        setMentorConversationProjectContext,
        setMentorConversationContext,
        setMentorConversationMode,
        applyMentorFileChanges,
        rollbackMentorFileChange,
        mentorPrefill,
        setMentorPrefill,
        mentorLaunch,
        clearMentorLaunch,
        projectCatalog,
        projectProgress,
        achievements,
        problems,
        activeProblemId,
        codeDrafts,
        updateCodeDraft,
        openProblem,
        pushToast,
    } = useCodeVerse();

    const [input, setInput] = useState("");
    const [attachments, setAttachments] = useState<MentorAttachment[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [renamingId, setRenamingId] = useState<string | null>(null);
    const [renameValue, setRenameValue] = useState("");
    const [headerRenaming, setHeaderRenaming] = useState(false);
    const [headerRenameValue, setHeaderRenameValue] = useState("");
    const [deleteTarget, setDeleteTarget] = useState<MentorConversation | null>(null);
    const [ideConfirm, setIdeConfirm] = useState<{ code: string; language: string } | null>(null);
    const [contextOpen, setContextOpen] = useState(false);
    const [pendingProjectContext, setPendingProjectContext] = useState<MentorProjectContext | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [activeMode, setActiveMode] = useState<"mentor" | "debug" | "code-review" | "architecture">("mentor");
    const [focusToggles, setFocusToggles] = useState<Record<string, boolean>>({
        "Explain step-by-step": true,
        "Check memory safety": true,
        "Suggest unit tests": false,
        "Optimize time complexity": false,
    });
    const [rightDockOpen, setRightDockOpen] = useState(true);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const abortRef = useRef<AbortController | null>(null);

    const activeConversation =
        mentorConversations.find((c) => c.id === activeMentorConversationId) ?? null;
    const activeMessages = activeConversation?.messages ?? [];

    const activeProblem = useMemo(
        () => problems.find((p) => p.id === activeProblemId) ?? problems[0] ?? null,
        [problems, activeProblemId],
    );
    const activeDraft = activeProblem ? (codeDrafts[activeProblem.id] ?? activeProblem.starterCode) : "";
    const previewFile = activeProblem?.fileName ?? "src/ring_buffer.rs";
    const previewLang = activeProblem?.stack ?? "Rust";
    const previewLines = activeDraft ? activeDraft.split("\n").length : 248;
    const previewSnippet = activeDraft
        ? `${activeDraft.split("\n").slice(0, 3).join("\n")}\n    ...`
        : "pub struct RingBuffer<T> {\n    ...\n}";

    const sortedConversations = useMemo(
        () =>
            [...mentorConversations].sort(
                (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
            ),
        [mentorConversations],
    );

    const filteredConversations = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return sortedConversations;
        return sortedConversations.filter(
            (c) =>
                c.title.toLowerCase().includes(q) ||
                c.messages.some((m) => m.text.toLowerCase().includes(q)),
        );
    }, [sortedConversations, searchQuery]);

    const activeProjectContext = activeConversation?.projectContext ?? pendingProjectContext ?? undefined;

    useEffect(() => {
        if (!activeConversation) return;
        const modeMap: Record<typeof activeMode, MentorMode> = {
            "mentor": "general",
            "debug": "debug",
            "code-review": "review",
            "architecture": "architecture",
        };
        setMentorConversationMode(activeConversation.id, modeMap[activeMode]);
    }, [activeMode, activeConversation?.id, setMentorConversationMode]);
    const connectedProject = activeProjectContext
        ? projectCatalog.find((p) => p.id === activeProjectContext.projectId) ?? null
        : null;
    const connectedFiles = connectedProject
        ? projectProgress[connectedProject.id]?.files ?? connectedProject.starterFiles
        : null;
    const connectedFilePaths = useMemo(
        () =>
            connectedFiles
                ? Object.keys(connectedFiles)
                      .filter((path) => !isSensitivePath(path))
                      .sort((a, b) => a.localeCompare(b))
                : [],
        [connectedFiles],
    );

    const conversationContext = activeConversation?.context;
    const contextCount =
        (activeProjectContext ? 1 : 0) +
        (conversationContext?.lesson ? 1 : 0) +
        (conversationContext?.ide ? 1 : 0) +
        (conversationContext?.mcq ? 1 : 0);

    useEffect(() => {
        if (mentorPrefill) {
            setInput(mentorPrefill);
            setMentorPrefill("");
            textareaRef.current?.focus();
        }
    }, [mentorPrefill, setMentorPrefill]);

    const updateProjectContext = (next: MentorProjectContext | undefined) => {
        if (activeConversation) {
            setMentorConversationProjectContext(activeConversation.id, next);
        } else {
            setPendingProjectContext(next ?? null);
        }
    };

    const handleSelectProject = (projectId: string) => {
        if (!projectId) {
            updateProjectContext(undefined);
            return;
        }
        const project = projectCatalog.find((p) => p.id === projectId);
        if (!project) return;
        updateProjectContext({
            projectId: project.id,
            title: project.title,
            description: project.description,
            technologies: project.technologies,
            selectedFiles: [],
        });
    };

    const toggleProjectFile = (path: string) => {
        if (!activeProjectContext) return;
        const selected = activeProjectContext.selectedFiles.includes(path)
            ? activeProjectContext.selectedFiles.filter((p) => p !== path)
            : [...activeProjectContext.selectedFiles, path];
        updateProjectContext({ ...activeProjectContext, selectedFiles: selected });
    };

    const removeConversationContextPart = (key: "lesson" | "ide" | "mcq") => {
        if (!activeConversation || !activeConversation.context) return;
        const next: MentorRequestContext = { ...activeConversation.context };
        delete next[key];
        if (key === "lesson") next.kind = next.ide ? "debug" : next.mcq ? "mcq" : "general";
        setMentorConversationContext(
            activeConversation.id,
            Object.keys(next).length > 0 ? next : undefined,
        );
    };

    const startNewConversation = () => {
        abortRef.current?.abort();
        const id = createMentorConversation({
            projectContext: pendingProjectContext ?? undefined,
        });
        setActiveMentorConversation(id);
        setInput("");
        setAttachments([]);
        setHeaderRenaming(false);
        setMobileSidebarOpen(false);
        window.requestAnimationFrame(() => textareaRef.current?.focus());
    };

    const startQuickAction = (action: QuickAction) => {
        setMobileSidebarOpen(false);
        setHeaderRenaming(false);
        const ideContext =
            activeProblem && activeDraft ? makeIdeContext(activeProblem, activeDraft) : undefined;

        let mode: MentorMode = "general";
        let title = "New conversation";
        let context: MentorRequestContext | undefined;
        let prompt = "";

        if (action === "ask") {
            title = "Ask a question";
            mode = "general";
            prompt = "";
        } else if (action === "explain") {
            title = "Explain a topic";
            mode = "general";
            prompt = "Explain this topic step by step, starting simple and then going deeper:\n\n";
        } else if (action === "debug") {
            title = "Debug my code";
            mode = "debug";
            context = ideContext ? { kind: "debug", ide: ideContext } : { kind: "debug" };
            prompt = ideContext
                ? "Find and fix the bugs in my current IDE code. Explain each problem and show the corrected code."
                : "Paste your code here or attach a file. Find the bugs, explain each problem, and show the corrected code:\n\n";
        } else if (action === "build") {
            title = "Build a project";
            mode = "architecture";
            context = { kind: "build" };
            prompt =
                "Help me plan and build a project. Ask about my requirements if needed, then propose the stack, folder structure and first files:\n\n";
        } else {
            title = "Review my code";
            mode = "review";
            context = ideContext ? { kind: "review", ide: ideContext } : { kind: "review" };
            prompt = ideContext
                ? "Review my current IDE code for correctness, edge cases, performance and security. Then show the improved version."
                : "Paste your code here or attach a file. Review it for correctness, edge cases, performance and security:\n\n";
        }

        const emptyActive =
            activeConversation && activeConversation.messages.length === 0 ? activeConversation : null;

        if (emptyActive) {
            if (context) {
                setMentorConversationContext(emptyActive.id, {
                    ...(emptyActive.context ?? {}),
                    ...context,
                });
            }
            setInput(prompt);
            setAttachments([]);
        } else {
            createMentorConversation({
                title,
                mode,
                context,
                projectContext: activeProjectContext ?? pendingProjectContext ?? undefined,
            });
            setInput(prompt);
            setAttachments([]);
        }
        window.requestAnimationFrame(() => textareaRef.current?.focus());
    };

    const runStream = async (
        convId: string,
        snapshot: MentorConversation,
        userMessage: MentorMessage,
        assistantId: string,
        projectFiles?: Record<string, string>,
    ) => {
        const controller = new AbortController();
        abortRef.current = controller;
        setIsLoading(true);
        try {
            const payload = buildMentorApiRequest(snapshot, userMessage, projectFiles);
            const finalText = await streamMentorReply(payload, {
                signal: controller.signal,
                onDelta: (full) => {
                    updateMentorMessage(convId, assistantId, {
                        text: full,
                        status: "streaming",
                    });
                },
            });
            if (!finalText.trim()) {
                throw new Error("The mentor returned an empty response. Please try again.");
            }
            updateMentorMessage(convId, assistantId, {
                text: finalText,
                status: "complete",
                error: undefined,
            });
        } catch (error) {
            if (
                controller.signal.aborted ||
                (error instanceof DOMException && error.name === "AbortError")
            ) {
                updateMentorMessage(convId, assistantId, {
                    status: "stopped",
                    error: undefined,
                });
                return;
            }
            const message =
                error instanceof Error
                    ? error.message
                    : "Something went wrong while contacting the AI Mentor.";
            updateMentorMessage(convId, assistantId, {
                status: "error",
                error: message,
            });
        } finally {
            if (abortRef.current === controller) abortRef.current = null;
            setIsLoading(false);
        }
    };

    const sendMessage = (options: SendOptions = {}) => {
        if (isLoading) return;
        const currentAttachments = options.attachments ?? attachments;
        const textToSend =
            (options.overrideText ?? input).trim() ||
            (currentAttachments.length > 0 ? "Review the attached files and help me with them." : "");
        if (!textToSend) return;

        const existing = options.newConversation
            ? options.newConversation
            : mentorConversations.find(
                  (c) => c.id === (options.conversationId ?? activeMentorConversationId),
              ) ?? null;

        let convId: string;
        let baseConv: MentorConversation;
        let createdNow = false;

        if (existing) {
            baseConv = existing;
            convId = existing.id;
        } else {
            createdNow = true;
            const modeMap: Record<typeof activeMode, MentorMode> = {
                "mentor": "general",
                "debug": "debug",
                "code-review": "review",
                "architecture": "architecture",
            };
            const newMode = modeMap[activeMode];
            const title = textToSend.replace(/\s+/g, " ").trim().slice(0, 52) || "New conversation";
            convId = createMentorConversation({
                title,
                mode: newMode,
                context: options.overrideContext,
                projectContext: pendingProjectContext ?? undefined,
            });
            const now = new Date().toISOString();
            baseConv = {
                id: convId,
                title,
                mode: newMode,
                createdAt: now,
                updatedAt: now,
                messages: [],
                context: options.overrideContext,
                projectContext: pendingProjectContext ?? undefined,
            };
        }

        const convProjectCtx = baseConv.projectContext ?? pendingProjectContext ?? undefined;
        const project = convProjectCtx
            ? projectCatalog.find((p) => p.id === convProjectCtx.projectId)
            : undefined;
        const effectiveProject: MentorProjectContext | undefined = convProjectCtx
            ? {
                  ...convProjectCtx,
                  title: project?.title ?? convProjectCtx.title,
                  description: convProjectCtx.description ?? project?.description,
                  technologies: convProjectCtx.technologies ?? project?.technologies,
              }
            : undefined;

        const mergedContext: MentorRequestContext = {
            ...(baseConv.context ?? {}),
            ...(options.overrideContext ?? {}),
        };
        if (effectiveProject && !mergedContext.project) mergedContext.project = effectiveProject;
        const enabledFocus = Object.entries(focusToggles)
            .filter(([, v]) => v)
            .map(([k]) => k);
        if (enabledFocus.length > 0) mergedContext.mentorFocus = enabledFocus;
        const effectiveContext = Object.keys(mergedContext).length > 0 ? mergedContext : undefined;

        const projectFiles = project
            ? projectProgress[project.id]?.files ?? project.starterFiles
            : undefined;
        const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const stamp = Date.now();
        const userMsg: MentorMessage = {
            id: `u-${stamp}-${Math.random().toString(36).slice(2, 6)}`,
            role: "user",
            text: textToSend,
            timestamp: nowLabel,
            mode: baseConv.mode,
            action: options.overrideAction ?? effectiveContext?.kind,
            status: "complete",
            attachments: currentAttachments.length > 0 ? currentAttachments : undefined,
            context: effectiveContext,
            contextLabel: contextLabel(effectiveContext),
        };
        const assistantId = `a-${stamp}-${Math.random().toString(36).slice(2, 6)}`;
        const assistantMsg: MentorMessage = {
            id: assistantId,
            role: "assistant",
            text: "",
            timestamp: nowLabel,
            mode: baseConv.mode,
            action: userMsg.action,
            status: "streaming",
        };

        addMentorMessage(convId, userMsg);
        addMentorMessage(convId, assistantMsg);
        setActiveMentorConversation(convId);
        setInput("");
        setAttachments([]);
        if (createdNow) setPendingProjectContext(null);

        const snapshot: MentorConversation = {
            ...baseConv,
            messages: [...(baseConv.messages ?? []), userMsg],
        };
        void runStream(convId, snapshot, userMsg, assistantId, projectFiles);
    };

    const retryMessage = (assistantId: string) => {
        if (!activeConversation || isLoading) return;
        const messages = activeConversation.messages;
        const idx = messages.findIndex((m) => m.id === assistantId);
        if (idx < 0) return;
        let userIdx = idx - 1;
        while (userIdx >= 0 && messages[userIdx].role !== "user") userIdx -= 1;
        if (userIdx < 0) return;
        const originalUser = messages[userIdx];

        const projectCtx = activeConversation.projectContext ?? pendingProjectContext ?? undefined;
        const project = projectCtx
            ? projectCatalog.find((p) => p.id === projectCtx.projectId)
            : undefined;
        const projectFiles = project
            ? projectProgress[project.id]?.files ?? project.starterFiles
            : undefined;

        const retryContext: MentorRequestContext = {
            ...(activeConversation.context ?? {}),
            ...(originalUser.context ?? {}),
        };
        if (projectCtx && !retryContext.project) retryContext.project = projectCtx;
        const retryUserMessage: MentorMessage = {
            ...originalUser,
            context: Object.keys(retryContext).length > 0 ? retryContext : undefined,
        };
        const snapshot: MentorConversation = {
            ...activeConversation,
            messages: messages.slice(0, idx + 1),
        };

        updateMentorMessage(activeConversation.id, assistantId, {
            text: "",
            status: "streaming",
            error: undefined,
        });
        void runStream(activeConversation.id, snapshot, retryUserMessage, assistantId, projectFiles);
    };

    const stopGeneration = () => {
        abortRef.current?.abort();
    };

    const handleExplainCode = (code: string, language: string) => {
        const label = language || "code";
        sendMessage({
            overrideText: `Explain this ${label} code line by line. Point out key ideas and anything that could go wrong:\n\n\`\`\`${label}\n${code}\n\`\`\``,
            overrideAction: "explain",
        });
    };

    const requestOpenInIde = (code: string, language: string) => {
        if (!activeProblem) {
            pushToast("No IDE file available", "Open Practice Center and select a problem first.", "error");
            return;
        }
        setIdeConfirm({ code, language });
    };

    const confirmOpenInIde = () => {
        if (!ideConfirm || !activeProblem) return;
        updateCodeDraft(activeProblem.id, ideConfirm.code);
        openProblem(activeProblem.id);
        setIdeConfirm(null);
        pushToast(
            "Code opened in IDE",
            `${activeProblem.fileName} updated after your approval.`,
            "success",
        );
    };

    const handleSelectConversation = (id: string) => {
        if (isLoading) abortRef.current?.abort();
        setActiveMentorConversation(id);
        setMobileSidebarOpen(false);
        setHeaderRenaming(false);
    };

    const beginRename = (conversation: MentorConversation, fromHeader = false) => {
        if (fromHeader) {
            setHeaderRenaming(true);
            setHeaderRenameValue(conversation.title);
        } else {
            setRenamingId(conversation.id);
            setRenameValue(conversation.title);
        }
    };

    const commitHeaderRename = () => {
        if (!activeConversation) return;
        const clean = headerRenameValue.trim();
        if (clean) renameMentorConversation(activeConversation.id, clean);
        setHeaderRenaming(false);
    };

    const commitRename = (conversationId: string) => {
        const clean = renameValue.trim();
        if (clean) renameMentorConversation(conversationId, clean);
        setRenamingId(null);
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        if (activeMentorConversationId === deleteTarget.id && isLoading) {
            abortRef.current?.abort();
        }
        deleteMentorConversation(deleteTarget.id);
        pushToast("Conversation deleted", `"${deleteTarget.title}" was removed.`, "gold");
        setDeleteTarget(null);
    };

    const handleFiles = async (fileList: FileList | File[]) => {
        const incoming = Array.from(fileList);
        if (incoming.length === 0) return;
        const room = MAX_ATTACHMENTS - attachments.length;
        if (room <= 0) {
            pushToast("Attachment limit reached", `You can attach up to ${MAX_ATTACHMENTS} files.`, "error");
            return;
        }
        const accepted = incoming.slice(0, room);
        const next: MentorAttachment[] = [];
        for (const file of accepted) {
            if (file.type.startsWith("image/") || file.type.startsWith("video/") || file.type.startsWith("audio/")) {
                pushToast("Unsupported file", `${file.name}: attach text or code files only.`, "error");
                continue;
            }
            if (file.size > MAX_ATTACHMENT_BYTES) {
                pushToast("File too large", `${file.name} is ${formatBytes(file.size)}. The limit is 150 KB.`, "error");
                continue;
            }
            try {
                const raw = await file.text();
                const cut = raw.length > MAX_ATTACHMENT_CHARS;
                next.push({
                    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    name: file.name,
                    size: file.size,
                    mimeType: file.type || "text/plain",
                    content: cut ? `${raw.slice(0, MAX_ATTACHMENT_CHARS)}\n...[truncated]` : raw,
                    language: detectLanguageFromFilename(file.name) ?? "text",
                    truncated: cut,
                });
            } catch {
                pushToast("Could not read file", `${file.name} could not be read as text.`, "error");
            }
        }
        if (next.length > 0) setAttachments((prev) => [...prev, ...next].slice(0, MAX_ATTACHMENTS));
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files?.length) void handleFiles(e.dataTransfer.files);
    };

    const handleCopyMessage = async (msg: MentorMessage) => {
        await copyText(msg.text);
        pushToast("Copied", "Message copied to the clipboard.", "gold");
    };

    const handleApplyProposals = (proposals: MentorFileProposal[]) => {
        if (!activeConversation) return;
        const projectCtx = activeProjectContext;
        if (!projectCtx) {
            pushToast("No project connected", "Select a project in the context panel first.", "error");
            return;
        }
        const recordId = applyMentorFileChanges(activeConversation.id, projectCtx.projectId, proposals);
        if (!recordId) {
            pushToast("Could not apply changes", "The connected project is no longer available.", "error");
        }
    };

    const handleRollback = (changeId: string) => {
        const ok = rollbackMentorFileChange(changeId);
        if (!ok) pushToast("Could not roll back", "This change was already rolled back or is unavailable.", "error");
    };

    useEffect(() => {
        if (!mentorLaunch) return;
        const launch = mentorLaunch;
        clearMentorLaunch();
        const title = launch.prompt.replace(/\s+/g, " ").trim().slice(0, 52) || "New conversation";
        const mode = launch.mode ?? "general";
        const convId = createMentorConversation({
            title,
            mode,
            context: launch.context,
            projectContext: pendingProjectContext ?? undefined,
        });
        if (launch.autoSend) {
            const now = new Date().toISOString();
            const snapshot: MentorConversation = {
                id: convId,
                title,
                mode,
                createdAt: now,
                updatedAt: now,
                messages: [],
                context: launch.context,
                projectContext: pendingProjectContext ?? undefined,
            };
            setMobileSidebarOpen(false);
            setAttachments([]);
            sendMessage({
                overrideText: launch.prompt,
                overrideContext: launch.context,
                overrideAction: launch.action,
                newConversation: snapshot,
                attachments: [],
            });
            setPendingProjectContext(null);
        } else {
            setInput(launch.prompt);
            setAttachments([]);
            setMobileSidebarOpen(false);
            window.requestAnimationFrame(() => textareaRef.current?.focus());
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mentorLaunch]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (!isLoading) sendMessage();
        }
    };

    const insertCodeBlock = () => {
        const template = "\n```\n// paste your code here\n```\n";
        setInput((prev) => prev + template);
        window.requestAnimationFrame(() => textareaRef.current?.focus());
    };

    const renderSidebar = (mobile: boolean) => (
        <>
            <div className="flex items-center justify-between gap-2 p-3 border-b hud-border shrink-0">
                {isHistoryExpanded || mobile ? (
                    <>
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/35 text-primary flex items-center justify-center shrink-0">
                                <Sparkles className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                                <p className="font-headline text-sm font-semibold text-text-primary truncate">AI Mentor</p>
                                <p className="font-mono text-[10px] text-text-muted truncate">Conversations</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => (mobile ? setMobileSidebarOpen(false) : setIsHistoryExpanded(false))}
                            aria-label={mobile ? "Close conversations" : "Collapse sidebar"}
                            className="w-8 h-8 rounded-lg border hud-border bg-ss-charcoal/60 text-text-secondary hover:text-text-primary inline-flex items-center justify-center cursor-pointer shrink-0"
                        >
                            {mobile ? <X className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                                                    onClick={() => setIsHistoryExpanded(true)}
                        aria-label="Expand sidebar"
                        className="w-9 h-9 rounded-lg border hud-border bg-ss-charcoal/60 text-text-secondary hover:text-text-primary inline-flex items-center justify-center cursor-pointer mx-auto"
                    >
                        <PanelLeftOpen className="w-4 h-4" />
                    </button>
                )}
            </div>

            <div className={`p-3 border-b hud-border shrink-0 ${!isHistoryExpanded && !mobile ? "flex justify-center" : ""}`}>
                {!isHistoryExpanded && !mobile ? (
                    <button
                        type="button"
                        onClick={startNewConversation}
                        aria-label="New conversation"
                        title="New conversation"
                        className="w-9 h-9 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber inline-flex items-center justify-center cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={startNewConversation}
                        className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer"
                    >
                        <Plus className="w-4 h-4" /> New conversation
                    </button>
                )}
            </div>

            {isHistoryExpanded || mobile ? (
                <>
                    <div className="p-3 border-b hud-border shrink-0">
                        <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
                                <Search className="w-3.5 h-3.5" />
                            </span>
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search conversations..."
                                aria-label="Search conversations"
                                className="w-full rounded-lg bg-ss-dark-roast border hud-border pl-8 pr-3 py-2 font-body text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1 min-h-0">
                        {filteredConversations.length === 0 ? (
                            <div className="px-3 py-8 text-center">
                                <MessageSquare className="w-6 h-6 text-text-muted mx-auto mb-2" />
                                <p className="font-body text-xs text-text-secondary">
                                    {mentorConversations.length === 0
                                        ? "No conversations yet. Start a new chat."
                                        : "No conversations match your search."}
                                </p>
                            </div>
                        ) : (
                            filteredConversations.map((conv) => {
                                const active = conv.id === activeMentorConversationId;
                                const last = conv.messages[conv.messages.length - 1];
                                const preview = last?.text
                                    ? last.text.replace(/```[\s\S]*?```/g, "[code]").replace(/\s+/g, " ").trim()
                                    : "Empty conversation";
                                const isRenaming = renamingId === conv.id;
                                return (
                                    <div
                                        key={conv.id}
                                        className={`group rounded-xl border transition-colors ${
                                            active
                                                ? "bg-primary/15 border-primary/45"
                                                : "border-transparent hover:bg-ss-charcoal/50 hover:border-outline/60"
                                        }`}
                                    >
                                        {isRenaming ? (
                                            <div className="p-2 flex items-center gap-1.5">
                                                <input
                                                    value={renameValue}
                                                    onChange={(e) => setRenameValue(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            commitRename(conv.id);
                                                        } else if (e.key === "Escape") {
                                                            setRenamingId(null);
                                                        }
                                                    }}
                                                    autoFocus
                                                    aria-label="Conversation title"
                                                    className="flex-1 min-w-0 rounded-md bg-ss-dark-roast border hud-border px-2 py-1.5 font-body text-xs text-text-primary focus:outline-none focus:border-accent-gold"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => commitRename(conv.id)}
                                                    aria-label="Save title"
                                                    className="w-7 h-7 rounded-md border hud-border bg-ss-dark-roast text-success hover:text-text-primary inline-flex items-center justify-center cursor-pointer shrink-0"
                                                >
                                                    <Check className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-start gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelectConversation(conv.id)}
                                                    className="flex-1 min-w-0 text-left px-2.5 py-2.5 cursor-pointer"
                                                >
                                                    <p
                                                        className={`font-label text-xs font-semibold truncate ${
                                                            active ? "text-highlight" : "text-text-primary"
                                                        }`}
                                                    >
                                                        {conv.title}
                                                    </p>
                                                    <p className="font-body text-[11px] text-text-muted truncate mt-0.5">
                                                        {preview}
                                                    </p>
                                                    <p className="font-mono text-[10px] text-text-muted/80 mt-1">
                                                        {formatConversationTime(conv.updatedAt)} · {conv.messages.length} msg
                                                    </p>
                                                </button>
                                                <div className="flex flex-col gap-0.5 pr-1.5 pt-2 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => beginRename(conv)}
                                                        aria-label={`Rename ${conv.title}`}
                                                        className="w-6 h-6 rounded inline-flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-ss-slate/60 cursor-pointer"
                                                    >
                                                        <Pencil className="w-3 h-3" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteTarget(conv)}
                                                        aria-label={`Delete ${conv.title}`}
                                                        className="w-6 h-6 rounded inline-flex items-center justify-center text-text-muted hover:text-error hover:bg-error/10 cursor-pointer"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </>
            ) : (
                <div className="flex-1 flex flex-col items-center gap-2 p-2 min-h-0 overflow-y-auto">
                    {sortedConversations.slice(0, 8).map((conv) => (
                        <button
                            key={conv.id}
                            type="button"
                            title={conv.title}
                            onClick={() => handleSelectConversation(conv.id)}
                            className={`w-9 h-9 rounded-lg border flex items-center justify-center font-mono text-[11px] font-semibold cursor-pointer shrink-0 ${
                                conv.id === activeMentorConversationId
                                    ? "bg-primary/15 border-primary/45 text-highlight"
                                    : "hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary"
                            }`}
                        >
                            {conv.title.slice(0, 1).toUpperCase() || "C"}
                        </button>
                    ))}
                </div>
            )}
        </>
    );

    const showEmptyState = activeMessages.length === 0;

    const recentActivity = useMemo(() => {
        const now = Date.now();
        const rel = (iso: string) => {
            const t = new Date(iso).getTime();
            if (Number.isNaN(t)) return "";
            const diff = Math.max(0, now - t);
            const mins = Math.floor(diff / 60000);
            if (mins < 1) return "just now";
            if (mins < 60) return `${mins}m ago`;
            const hrs = Math.floor(mins / 60);
            if (hrs < 24) return `${hrs}h ago`;
            const days = Math.floor(hrs / 24);
            return `${days}d ago`;
        };
        type Act = { id: string; icon: React.ComponentType<{ className?: string }>; title: string; time: string; color: string; ts: number };
        const items: Act[] = [];
        sortedConversations.slice(0, 4).forEach((c) => {
            items.push({
                id: `conv-${c.id}`,
                icon: MessageSquare,
                title: `Asked about ${c.title}`,
                time: rel(c.updatedAt),
                color: "text-accent-amber",
                ts: new Date(c.updatedAt).getTime() || 0,
            });
        });
        Object.entries(projectProgress).forEach(([pid, prog]) => {
            const proj = projectCatalog.find((p) => p.id === pid);
            if (!proj) return;
            items.push({
                id: `proj-${pid}`,
                icon: Box,
                title: `Built a project: ${proj.title}`,
                time: rel(prog.updatedAt || prog.startedAt),
                color: "text-blue-400",
                ts: new Date(prog.updatedAt || prog.startedAt).getTime() || 0,
            });
        });
        (achievements ?? [])
            .filter((a) => a.unlocked && a.unlockedAt)
            .forEach((a) => {
                items.push({
                    id: `ach-${a.id}`,
                    icon: CheckCircle2,
                    title: `Completed ${a.title}`,
                    time: rel(a.unlockedAt!),
                    color: "text-emerald-400",
                    ts: new Date(a.unlockedAt!).getTime() || 0,
                });
            });
        return items.sort((a, b) => b.ts - a.ts).slice(0, 3);
    }, [sortedConversations, projectProgress, projectCatalog, achievements]);

    const quickPrompts = [
        "Explain React in simple terms.",
        "Help me solve this error.",
        "Create a study plan for BCA.",
        "Build a project idea.",
        "Give me DSA roadmap.",
    ];

    const suggestionChips = ["React Hooks", "DSA Patterns", "Debug an Error", "Project Roadmap"];

    const handleQuickPrompt = (p: string) => {
        sendMessage({ overrideText: p });
    };

    const handleChip = (chip: string) => {
        const map: Record<string, string> = {
            "React Hooks": "Explain React Hooks with examples and common pitfalls.",
            "DSA Patterns": "Give me a roadmap of common DSA patterns with practice problems.",
            "Debug an Error": "Help me debug an error. I will paste the code and error next.",
            "Project Roadmap": "Create a project roadmap for a beginner-friendly full-stack app.",
        };
        sendMessage({ overrideText: map[chip] ?? chip });
    };

    return (
        <div className="hud-card rounded-2xl border overflow-hidden flex min-h-0 h-full max-h-full w-full max-w-full">
            {mobileSidebarOpen && (
                <div className="fixed inset-0 z-[80] md:hidden flex">
                    <button
                        type="button"
                        aria-label="Close conversations"
                        onClick={() => setMobileSidebarOpen(false)}
                        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
                    />
                    <aside className="relative z-10 w-80 max-w-[86vw] h-full bg-ss-dark-roast border-r hud-border flex flex-col">
                        {renderSidebar(true)}
                    </aside>
                </div>
            )}

            {isHistoryExpanded && (
                <div className="fixed inset-0 z-[70] hidden md:flex">
                    <button
                        type="button"
                        aria-label="Close history"
                        onClick={() => setIsHistoryExpanded(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <aside className="relative z-10 w-72 h-full bg-ss-dark-roast border-r hud-border flex flex-col shadow-2xl">
                        {renderSidebar(true)}
                    </aside>
                </div>
            )}

            <div className="flex-1 min-w-0 flex flex-col min-h-0">
                <header className="border-b hud-border bg-ss-charcoal/35 px-4 py-3 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileSidebarOpen(true)}
                            aria-label="Open conversations"
                            className="md:hidden w-8 h-8 rounded-lg border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary inline-flex items-center justify-center cursor-pointer shrink-0"
                        >
                            <Menu className="w-4 h-4" />
                        </button>
                        <span className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/35 text-primary inline-flex items-center justify-center shrink-0">
                            <Sparkles className="w-4 h-4" />
                        </span>
                        <h1 className="font-headline text-base sm:text-lg font-semibold text-text-primary shrink-0">
                            AI Mentor
                        </h1>
                        <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-full border border-accent-gold/35 bg-accent-gold/10 text-accent-amber shrink-0">
                            v2.0
                        </span>
                        <button
                            type="button"
                            onClick={() => setIsHistoryExpanded(true)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary font-label text-xs font-semibold cursor-pointer shrink-0"
                        >
                            <History className="w-3.5 h-3.5" /> History
                        </button>
                        <div className="flex-1" />
                        <div className="hidden sm:flex items-center gap-2 text-xs text-text-muted font-label">
                            <button
                                type="button"
                                onClick={() => setActiveMode("mentor")}
                                className={`cursor-pointer hover:text-text-primary ${activeMode === "mentor" ? "text-accent-amber" : ""}`}
                            >
                                Learn
                            </button>
                            <span>·</span>
                            <button
                                type="button"
                                onClick={() => setActiveMode("debug")}
                                className={`cursor-pointer hover:text-text-primary ${activeMode === "debug" ? "text-accent-amber" : ""}`}
                            >
                                Debug
                            </button>
                            <span>·</span>
                            <button
                                type="button"
                                onClick={() => setActiveMode("architecture")}
                                className={`cursor-pointer hover:text-text-primary ${activeMode === "architecture" ? "text-accent-amber" : ""}`}
                            >
                                Build
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={() => setRightDockOpen((v) => !v)}
                            aria-label="Toggle quick panel"
                            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary font-label text-xs font-semibold cursor-pointer shrink-0"
                        >
                            Panel
                        </button>
                    </div>
                </header>
                {contextOpen && (
                    <section className="border-b hud-border bg-ss-dark-roast/60 px-3 sm:px-4 py-3 shrink-0 max-h-64 overflow-y-auto">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                            <div className="flex flex-col gap-2 min-w-0">
                                <label
                                    htmlFor="mentor-project-select"
                                    className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted"
                                >
                                    Connected CodeVerse project
                                </label>
                                <select
                                    id="mentor-project-select"
                                    value={activeProjectContext?.projectId ?? ""}
                                    onChange={(e) => handleSelectProject(e.target.value)}
                                    className="w-full rounded-lg bg-ss-dark-roast border hud-border px-2.5 py-2 font-body text-xs text-text-primary focus:outline-none focus:border-accent-gold cursor-pointer"
                                >
                                    <option value="">No project connected</option>
                                    {projectCatalog.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.title}
                                            {projectProgress[p.id] ? " · workspace" : ""}
                                        </option>
                                    ))}
                                </select>
                                {connectedProject && connectedFiles && (
                                    <>
                                        <p className="font-body text-[11px] text-text-muted leading-relaxed">
                                            {activeProjectContext?.selectedFiles.length
                                                ? `${activeProjectContext.selectedFiles.length} file(s) pinned. Other relevant files are added automatically.`
                                                : "No files pinned. Relevant files are selected automatically for each question."}
                                        </p>
                                        <div className="max-h-28 overflow-y-auto rounded-lg border hud-border bg-ss-dark-roast/70 p-1.5 flex flex-col gap-0.5">
                                            {connectedFilePaths.length === 0 ? (
                                                <p className="font-body text-[11px] text-text-muted px-1.5 py-1">
                                                    No readable source files in this project yet.
                                                </p>
                                            ) : (
                                                connectedFilePaths.map((path) => {
                                                    const checked =
                                                        activeProjectContext?.selectedFiles.includes(path) ?? false;
                                                    return (
                                                        <label
                                                            key={path}
                                                            className="flex items-center gap-2 px-1.5 py-1 rounded hover:bg-ss-slate/40 cursor-pointer"
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={checked}
                                                                onChange={() => toggleProjectFile(path)}
                                                                className="accent-amber-500"
                                                            />
                                                            <FileCode2 className="w-3 h-3 text-accent-amber shrink-0" />
                                                            <span className="font-mono text-[11px] text-text-secondary truncate">
                                                                {path}
                                                            </span>
                                                        </label>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </>
                                )}
                                <div className="space-y-1.5 mt-2">
                                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                                        Mentor Focus
                                    </p>
                                    {Object.keys(focusToggles).map((label) => (
                                        <div
                                            key={label}
                                            className="flex items-center justify-between gap-2 rounded-lg border hud-border bg-ss-dark-roast/60 px-2.5 py-1"
                                        >
                                            <span className="font-body text-xs text-text-primary">{label}</span>
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={focusToggles[label]}
                                                onClick={() =>
                                                    setFocusToggles((prev) => ({
                                                        ...prev,
                                                        [label]: !prev[label],
                                                    }))
                                                }
                                                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                                                    focusToggles[label] ? "bg-amber-500" : "bg-zinc-700"
                                                }`}
                                            >
                                                <span
                                                    className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                                        focusToggles[label] ? "translate-x-4" : "translate-x-0"
                                                    }`}
                                                />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 min-w-0">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                                    Attached context
                                </span>
                                {conversationContext?.lesson && activeConversation && (
                                    <div className="flex items-center justify-between gap-2 rounded-lg border hud-border bg-ss-dark-roast/70 px-2.5 py-2">
                                        <div className="min-w-0">
                                            <p className="font-label text-xs font-semibold text-text-primary truncate">
                                                Lesson · {conversationContext.lesson.lessonTitle}
                                            </p>
                                   
                                            <p className="font-mono text-[10px] text-text-muted truncate">
                                                {conversationContext.lesson.courseTitle} · Lesson{" "}
                                                {conversationContext.lesson.lessonNumber}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeConversationContextPart("lesson")}
                                            aria-label="Remove lesson context"
                                            className="w-6 h-6 rounded text-text-muted hover:text-text-primary inline-flex items-center justify-center cursor-pointer shrink-0"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                )}
                                {conversationContext?.ide && activeConversation && (
                                    <div className="flex items-center justify-between gap-2 rounded-lg border hud-border bg-ss-dark-roast/70 px-2.5 py-2">
                                        <div className="min-w-0">
                                            <p className="font-label text-xs font-semibold text-text-primary truncate">
                                                IDE · {conversationContext.ide.fileName}
                                            </p>
                                            <p className="font-mono text-[10px] text-text-muted truncate">
                                                {conversationContext.ide.title} · {conversationContext.ide.stack}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeConversationContextPart("ide")}
                                            aria-label="Remove IDE context"
                                            className="w-6 h-6 rounded text-text-muted hover:text-text-primary inline-flex items-center justify-center cursor-pointer shrink-0"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                )}
                                {conversationContext?.mcq && activeConversation && (
                                    <div className="flex items-center justify-between gap-2 rounded-lg border hud-border bg-ss-dark-roast/70 px-2.5 py-2">
                                        <div className="min-w-0">
                                            <p className="font-label text-xs font-semibold text-text-primary truncate">
                                                MCQ · {conversationContext.mcq.topic}
                                            </p>
                                            <p className="font-mono text-[10px] text-text-muted truncate">
                                                {conversationContext.mcq.prompt}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeConversationContextPart("mcq")}
                                            aria-label="Remove MCQ context"
                                            className="w-6 h-6 rounded text-text-muted hover:text-text-primary inline-flex items-center justify-center cursor-pointer shrink-0"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                )}
                                {!conversationContext?.lesson &&
                                    !conversationContext?.ide &&
                                    !conversationContext?.mcq && (
                                        <p className="font-body text-[11px] text-text-muted leading-relaxed">
                                            No lesson, IDE or MCQ context attached. Open AI Mentor from a lesson or the
                                            IDE to add context, or connect a project above.
                                        </p>
                                    )}
                                {activeProjectContext && (
                                    <p className="font-mono text-[10px] text-accent-amber truncate">
                                        Project · {activeProjectContext.title}
                                        {activeProjectContext.selectedFiles.length > 0
                                            ? ` · ${activeProjectContext.selectedFiles.length} pinned`
                                            : ""}
                                    </p>
                                )}
                                <div className="rounded-xl border hud-border bg-ss-dark-roast/60 p-2.5 mt-2">
                                    <div className="flex items-center gap-2 mb-1.5 min-w-0">
                                        <FileCode2 className="w-4 h-4 text-accent-amber shrink-0" />
                                        <span className="font-mono text-xs text-text-primary truncate flex-1">
                                            {previewFile}
                                        </span>
                                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-accent-gold/35 bg-accent-gold/10 text-accent-amber shrink-0">
                                            {previewLang}
                                        </span>
                                    </div>
                                    <p className="font-mono text-[10px] text-text-muted mb-1.5">{previewLines} lines</p>
                                    <pre className="rounded-lg bg-[#12100f] px-2.5 py-1.5 font-mono text-xs text-text-secondary overflow-x-auto whitespace-pre max-h-20">
                                        {previewSnippet}
                                    </pre>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
                <div ref={scrollRef} className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-5 flex flex-col gap-4">
                    {showEmptyState ? (
                        <div className="flex-1 flex flex-col items-center justify-center max-w-4xl w-full mx-auto py-4 gap-5">
                            <div className="flex flex-col items-center text-center gap-2">
                                <span className="w-10 h-10 mb-3 rounded-2xl bg-primary/15 border border-primary/35 text-primary inline-flex items-center justify-center shadow-[0_0_25px_rgba(245,158,11,0.18)]">
                                    <Sparkles className="w-5 h-5" />
                                </span>
                                <h2 className="font-headline text-xl font-bold text-text-primary">
                                    How can I <span className="text-accent-amber">help you</span> today?
                                </h2>
                                <p className="font-body text-xs text-text-secondary max-w-lg leading-relaxed mt-1">
                                    Ask anything, get instant help and level up your skills.
                                </p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                                {QUICK_ACTIONS.map((item) => {
                                    const QuickIcon = item.icon;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => startQuickAction(item.id)}
                                            className="group text-left rounded-xl border hud-border bg-ss-dark-roast/60 hover:border-accent-gold/45 hover:bg-ss-charcoal/60 p-3 transition-colors cursor-pointer flex items-center gap-3"
                                        >
                                            <span className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/30 text-primary inline-flex items-center justify-center shrink-0">
                                                <QuickIcon className="w-4 h-4" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block font-label text-sm font-semibold text-text-primary">
                                                    {item.label}
                                                </span>
                                                <span className="block font-body text-xs text-text-secondary leading-relaxed mt-0.5">
                                                    {item.description}
                                                </span>
                                            </span>
                                            <span className="text-text-muted group-hover:text-accent-amber transition-colors">→</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="w-full rounded-2xl border hud-border bg-ss-dark-roast/40 p-6 flex flex-col items-center text-center gap-3 min-h-[260px] justify-center">
                                <span className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/25 text-primary inline-flex items-center justify-center">
                                    <MessageSquare className="w-5 h-5" />
                                </span>
                                <h3 className="font-headline text-lg font-semibold text-text-primary">
                                    Start a conversation with AI Mentor
                                </h3>
                                <p className="font-body text-xs text-text-secondary">
                                    Ask anything about coding, projects or concepts.
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                                    {suggestionChips.map((chip) => (
                                        <button
                                            key={chip}
                                            type="button"
                                            onClick={() => handleChip(chip)}
                                            className="px-3 py-1.5 rounded-full border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary hover:border-accent-gold/45 font-body text-xs cursor-pointer"
                                        >
                                            {chip}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {activeConversation && activeConversation.messages.length === 0 && (
                                <p className="font-mono text-[10px] text-text-muted text-center">
                                    Context: {contextCount > 0 ? `${contextCount} item(s) attached` : "none attached"}
                                </p>
                            )}
                        </div>
                    ) : (
                        <>
                            {activeMessages.map((msg) => (
                                <MentorMessageItem
                                    key={msg.id}
                                    msg={msg}
                                    conversationId={activeConversation?.id ?? null}
                                    existingFiles={connectedFiles}
                                    projectTitle={connectedProject?.title ?? activeProjectContext?.title}
                                    changeRecords={mentorFileChanges}
                                    canRetry={!isLoading}
                                    onCopyMessage={(m) => void handleCopyMessage(m)}
                                    onRetry={retryMessage}
                                    onExplainCode={handleExplainCode}
                                    onOpenInIde={requestOpenInIde}
                                    onApply={handleApplyProposals}
                                    onRollback={handleRollback}
                                />
                            ))}
                            <div />
                        </>
                    )}
                </div>
                <div className="shrink-0 p-3 sm:p-4 border-t hud-border bg-ss-charcoal/20">
                    <div className="max-w-4xl mx-auto">
                        {attachments.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-2">
                                {attachments.map((a) => (
                                    <span
                                        key={a.id}
                                        className="inline-flex items-center gap-1.5 max-w-full rounded-lg border hud-border bg-ss-dark-roast px-2 py-1 font-mono text-[10px] text-text-secondary"
                                    >
                                        <FileCode2 className="w-3 h-3 text-accent-amber shrink-0" />
                                        <span className="truncate max-w-[150px] sm:max-w-[220px]">{a.name}</span>
                                        <span className="text-text-muted shrink-0">{formatBytes(a.size)}</span>
                                        {a.truncated && <span className="text-accent-amber shrink-0">cut</span>}
                                        <button
                                            type="button"
                                            onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== a.id))}
                                            aria-label={`Remove ${a.name}`}
                                            className="text-text-muted hover:text-text-primary cursor-pointer shrink-0"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                        <div
                            className={`rounded-2xl bg-[#161920] border border-white/10 focus-within:border-amber-500/50 focus-within:shadow-[0_0_25px_rgba(245,158,11,0.12)] transition-shadow ${
                                dragActive ? "ring-2 ring-primary/50 ring-inset" : ""
                            }`}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragActive(true);
                            }}
                            onDragLeave={() => setDragActive(false)}
                            onDrop={handleDrop}
                        >
                            <textarea
                                ref={textareaRef}
                                rows={3}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask a question, paste code, or describe a project..."
                                aria-label="Message to AI Mentor"
                                className="w-full bg-transparent px-4 py-3 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none resize-y min-h-[64px] max-h-56"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        multiple
                                        accept=".txt,.md,.markdown,.js,.jsx,.ts,.tsx,.py,.java,.c,.h,.cpp,.hpp,.cs,.go,.rs,.rb,.php,.html,.htm,.css,.scss,.json,.sql,.sh,.bash,.yml,.yaml,.xml,.csv,.log,.toml"
                                        className="hidden"
                                        onChange={(e) => {
                                            if (e.target.files) void handleFiles(e.target.files);
                                            e.target.value = "";
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={attachments.length >= MAX_ATTACHMENTS}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary disabled:opacity-45 disabled:cursor-not-allowed font-label text-[11px] font-semibold cursor-pointer"
                                    >
                                        <Paperclip className="w-3.5 h-3.5" /> Attach File
                                    </button>
                                    <button
                                        type="button"
                                        onClick={insertCodeBlock}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary font-label text-[11px] font-semibold cursor-pointer"
                                    >
                                        <Code2 className="w-3.5 h-3.5" /> Code Snippet
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setContextOpen((v) => !v)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary font-label text-[11px] font-semibold cursor-pointer"
                                    >
                                        <FileCode2 className="w-3.5 h-3.5" /> Add Context
                                    </button>
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-accent-gold/35 bg-accent-gold/10 text-accent-amber font-label text-[11px] font-semibold">
                                        IDE: {activeProblem?.fileName ?? "src/ring_buffer.rs"}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="hidden xl:inline font-mono text-[11px] text-text-muted whitespace-nowrap">
                                        Enter to send · Shift+Enter for a new line
                                    </span>
                                    {isLoading ? (
                                        <button
                                            type="button"
                                            onClick={stopGeneration}
                                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl border border-error/45 bg-error/10 text-error hover:bg-error/20 font-label text-sm font-semibold transition-colors cursor-pointer shrink-0"
                                        >
                                            <Square className="w-3.5 h-3.5" /> Stop
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={!input.trim() && attachments.length === 0}
                                            onClick={() => sendMessage()}
                                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-accent-gold text-text-on-gold hover:bg-accent-amber disabled:opacity-45 disabled:cursor-not-allowed font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.25)]"
                                        >
    
                                            <Send className="w-4 h-4" /> Send
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                        <p className="text-center text-xs text-zinc-500 mt-2">
                            Saved in this browser. AI replies use the CodeVerse mentor endpoint.
                        </p>
                    </div>
                </div>
            </div>
            <aside
                className={`flex-col w-80 shrink-0 border-l hud-border bg-ss-charcoal/35 min-h-0 ${
                    rightDockOpen ? "flex fixed right-0 top-0 bottom-0 z-[75] lg:static" : "hidden lg:flex"
                }`}
            >
                <div className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-0">
                    <div className="rounded-xl border hud-border bg-ss-dark-roast/60 p-3.5">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Zap className="w-4 h-4 text-accent-amber" />
                                <h2 className="font-headline text-sm font-semibold text-text-primary">
                                    Quick Prompts
                                </h2>
                            </div>
                            <span className="font-mono text-[10px] text-text-muted">See All &gt;</span>
                        </div>
                        <div className="space-y-2">
                            {quickPrompts.map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => handleQuickPrompt(p)}
                                    className="w-full flex items-center justify-between gap-2 rounded-lg border hud-border bg-ss-dark-roast/70 px-3 py-2 text-left hover:border-accent-gold/45 cursor-pointer"
                                >
                                    <span className="font-body text-xs text-text-primary truncate">{p}</span>
                                    <span className="text-text-muted shrink-0">›</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="rounded-xl border hud-border bg-ss-dark-roast/60 p-3.5">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-accent-amber" />
                                <h2 className="font-headline text-sm font-semibold text-text-primary">
                                    Recent Activity
                                </h2>
                            </div>
                            <span className="font-mono text-[10px] text-text-muted">See All &gt;</span>
                        </div>
                        <div className="space-y-2">
                            {recentActivity.length === 0 ? (
                                <p className="font-body text-xs text-text-muted px-1 py-2">
                                    No recent activity yet. Start a conversation.
                                </p>
                            ) : (
                                recentActivity.map((a) => {
                                    const Icon = a.icon;
                                    return (
                                        <div
                                            key={a.id}
                                            className="flex items-center gap-2 rounded-lg border hud-border bg-ss-dark-roast/70 px-3 py-2"
                                        >
                                            <span className={`shrink-0 ${a.color}`}>
                                                <Icon className="w-4 h-4" />
                                            </span>
                                            <span className="font-body text-xs text-text-primary truncate flex-1">
                                                {a.title}
                                            </span>
                                            <span className="font-mono text-[10px] text-text-muted shrink-0">
                                                {a.time}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
                <div className="p-2 border-t hud-border shrink-0 lg:hidden">
                    <button
                        type="button"
                        onClick={() => setRightDockOpen(false)}
                        className="w-full px-3 py-2 rounded-lg border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary font-label text-xs font-semibold cursor-pointer"
                    >
                        Close panel
                    </button>
                </div>
            </aside>
            {deleteTarget && (
                <div
                    className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Delete conversation"
                    onClick={() => setDeleteTarget(null)}
                >
                    <div
                        className="hud-card rounded-2xl border p-5 w-full max-w-md"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start gap-3">
                            <span className="w-9 h-9 rounded-xl bg-error/15 border border-error/40 text-error inline-flex items-center justify-center shrink-0">
                                <Trash2 className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                                <h2 className="font-headline text-base font-semibold text-text-primary">
                                    Delete conversation?
                                </h2>
                                <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">
                                    &ldquo;{deleteTarget.title}&rdquo; and all of its messages will be removed from
                                    this browser. This cannot be undone.
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-5">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="px-3.5 py-2 rounded-lg border hud-border bg-ss-charcoal text-text-secondary hover:text-text-primary font-label text-xs font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                className="px-3.5 py-2 rounded-lg bg-error text-white hover:bg-error/85 font-label text-xs font-semibold cursor-pointer"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {ideConfirm && activeProblem && (
                <div
                    className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Open code in IDE"
                    onClick={() => setIdeConfirm(null)}
                >
                    <div
                        className="hud-card rounded-2xl border p-5 w-full max-w-md"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start gap-3">
                            <span className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/35 text-primary inline-flex items-center justify-center shrink-0">
                                <Code2 className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                                <h2 className="font-headline text-base font-semibold text-text-primary">
                                    Replace your IDE draft?
                                </h2>
                                <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">
                                    This will replace the current code in{" "}
                                    <span className="font-mono text-accent-amber">{activeProblem.fileName}</span> (
                                    {activeProblem.title}) in Practice Center. Your existing draft will be
                                    overwritten.
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-5">
                            <button
                                type="button"
                                onClick={() => setIdeConfirm(null)}
                                className="px-3.5 py-2 rounded-lg border hud-border bg-ss-charcoal text-text-secondary hover:text-text-primary font-label text-xs font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmOpenInIde}
                                className="px-3.5 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-xs font-semibold cursor-pointer"
                            >
                                Replace draft &amp; open IDE
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
