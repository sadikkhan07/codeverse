import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import {
    AlignLeft,
    Bell,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Circle,
    Code2,
    Coins,
    Download,
    Eye,
    File,
    FilePlus,
    Folder,
    FolderOpen,
    FolderPlus,
    FolderTree,
    ListChecks,
    Maximize,
    Minimize,
    PanelBottomClose,
    PanelBottomOpen,
    PanelLeftClose,
    PanelLeftOpen,
    Play,
    PlayCircle,
    RotateCcw,
    Save,
    Search,
    Square,
    Terminal,
    Trash2,
    Upload,
    X,
} from "lucide-react";
import { Icon } from "./Icon";
import { useCodeVerse } from "../context/CodeVerseContext";
import { runCode } from "../lib/execution";
import { runProjectTests, type ProjectTestResult } from "../lib/projectTests";
import { setupMonacoEnvironment } from "../lib/monacoEnvironment";
import { ViewId, ProjectStep, ProjectTestCase, ProjectUserProgress } from "../types/codeverse";

setupMonacoEnvironment();
loader.config({ monaco });

type LangInfo = { key: string; name: string; logo?: string } | null;

export interface ProjectWorkspaceConfig {
    projectId: string;
    title: string;
    steps: ProjectStep[];
    requirements: string[];
    completedSteps: string[];
    completedRequirements: string[];
    starterFiles: Record<string, string>;
    savedFiles: Record<string, string>;
    savedActivePath: string | null;
    testCases: ProjectTestCase[];
    status: ProjectUserProgress["status"];
    onToggleStep: (stepId: string) => void;
    onToggleRequirement: (requirement: string) => void;
    onPersistFiles: (files: Record<string, string>, activePath: string) => void;
    onSubmit: () => void;
}

interface OpenIDEWorkspaceProps {
    lang: LangInfo;
    initialCode?: string;
    onCodeChange?: (code: string) => void;
    onExit: () => void;
    /** When set, the IDE runs in project mode with instructions, steps and tests. */
    project?: ProjectWorkspaceConfig;
}

interface TermLine {
    id: string;
    kind: "cmd" | "stdout" | "stderr" | "info" | "input";
    text: string;
    time: string;
}

const STORAGE_KEY = "codeverse_open_ide_project_v1";
const MAX_FILE_SIZE = 512 * 1024;

const EXT_TO_MONACO: Record<string, string> = {
    js: "javascript",
    mjs: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    java: "java",
    c: "c",
    h: "c",
    cpp: "cpp",
    cc: "cpp",
    cxx: "cpp",
    hpp: "cpp",
    cs: "csharp",
    rs: "rust",
    go: "go",
    rb: "ruby",
    swift: "swift",
    kt: "kotlin",
    html: "html",
    htm: "html",
    css: "css",
    scss: "scss",
    json: "json",
    md: "markdown",
    sql: "sql",
    xml: "xml",
    sh: "shell",
    bash: "shell",
    yml: "yaml",
    yaml: "yaml",
};

const EXT_TO_EXEC: Record<string, string> = {
    js: "javascript",
    mjs: "javascript",
    ts: "javascript",
    py: "python",
    c: "c",
    h: "c",
    cpp: "cpp",
    cc: "cpp",
    java: "java",
    rs: "rust",
    go: "go",
    rb: "ruby",
    swift: "swift",
    kt: "kotlin",
    sql: "sql",
};

function getExt(path: string): string {
    const base = path.split("/").pop() ?? path;
    const idx = base.lastIndexOf(".");
    return idx >= 0 ? base.slice(idx + 1).toLowerCase() : "";
}

function monacoLangFor(path: string, fallbackKey?: string): string {
    const ext = getExt(path);
    if (EXT_TO_MONACO[ext]) return EXT_TO_MONACO[ext];
    if (fallbackKey === "tailwind") return "html";
    return fallbackKey === "react" ? "javascript" : fallbackKey || "plaintext";
}

function execLangFor(path: string, fallbackKey?: string): string {
    const ext = getExt(path);
    if (EXT_TO_EXEC[ext]) return EXT_TO_EXEC[ext];
    if (ext === "html" || ext === "htm") return "html";
    if (ext === "css") return "css";
    if (fallbackKey === "tailwind") return "html";
    if (fallbackKey === "react") return "javascript";
    return fallbackKey || "javascript";
}

function extForLang(key?: string): string {
    switch (key) {
        case "c":
            return "c";
        case "cpp":
            return "cpp";
        case "python":
            return "py";
        case "java":
            return "java";
        case "rust":
            return "rs";
        case "go":
            return "go";
        case "ruby":
            return "rb";
        case "swift":
            return "swift";
        case "kotlin":
            return "kt";
        case "typescript":
            return "ts";
        case "mysql":
        case "postgresql":
            return "sql";
        default:
            return "js";
    }
}

function isWebLang(key?: string): boolean {
    return (
        key === "html" ||
        key === "css" ||
        key === "javascript" ||
        key === "typescript" ||
        key === "react" ||
        key === "tailwind"
    );
}

function starterProject(langKey?: string): Record<string, string> {
    if (langKey === "tailwind") {
        return {
            "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tailwind CSS — CodeVerse</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
  <main class="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
    <span class="inline-flex items-center rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-400">Tailwind CSS</span>
    <h1 class="mt-4 text-2xl font-bold tracking-tight text-white">Hello, Tailwind!</h1>
    <p class="mt-2 text-sm leading-relaxed text-slate-400">Style directly in markup with utility classes. Edit index.html and open Preview to see changes.</p>
    <div class="mt-5 grid grid-cols-3 gap-3 text-center">
      <div class="rounded-xl bg-slate-800 p-3"><p class="text-lg font-bold text-sky-400">Flex</p><p class="text-[11px] text-slate-400">Layout</p></div>
      <div class="rounded-xl bg-slate-800 p-3"><p class="text-lg font-bold text-teal-300">100%</p><p class="text-[11px] text-slate-400">Responsive</p></div>
      <div class="rounded-xl bg-slate-800 p-3"><p class="text-lg font-bold text-amber-300">Dark</p><p class="text-[11px] text-slate-400">First-class</p></div>
    </div>
    <button id="btn" type="button" class="mt-6 w-full rounded-xl bg-sky-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-300">Click me</button>
    <p id="count" class="mt-3 text-center font-mono text-xs text-slate-400">Clicks: 0</p>
  </main>
</body>
</html>`,
            "styles.css": `/* Custom CSS complements Tailwind utility classes. */
body {
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
}`,
            "script.js": `let clicks = 0;
const btn = document.getElementById('btn');
if (btn) {
  btn.addEventListener('click', () => {
    clicks += 1;
    const counter = document.getElementById('count');
    if (counter) counter.textContent = 'Clicks: ' + clicks;
  });
}`,
        };
    }

    if (langKey === "html" || langKey === "css") {
        return {
            "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CodeVerse Preview</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <main class="app">
    <h1>Hello, CodeVerse!</h1>
    <p>Build something great in Open IDE.</p>
    <button id="btn">Click me</button>
    <p id="count">Clicks: 0</p>
  </main>
  <script src="script.js"></script>
</body>
</html>`,
            "styles.css": `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #191513;
  color: #f8fafc;
  display: grid;
  place-items: center;
  min-height: 100vh;
}
.app { text-align: center; }
h1 { color: #f59e0b; }
button {
  background: #f59e0b;
  color: #1f1a17;
  border: 0;
  border-radius: 6px;
  padding: 8px 14px;
  font-weight: 600;
  cursor: pointer;
}`,
            "script.js": `let clicks = 0;
document.getElementById('btn').addEventListener('click', () => {
  clicks += 1;
  document.getElementById('count').textContent = 'Clicks: ' + clicks;
});`,
        };
    }

    const ext = extForLang(langKey);
    const mainName = langKey === "java" ? "Main.java" : `main.${ext}`;
    const snippets: Record<string, string> = {
        c: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, CodeVerse!\\n");\n    return 0;\n}\n',
        cpp: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, CodeVerse!" << std::endl;\n    return 0;\n}\n',
        python: 'def greet(name: str) -> str:\n    return f"Hello, {name}!"\n\n\nif __name__ == "__main__":\n    print(greet("CodeVerse"))\n',
        java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, CodeVerse!");\n    }\n}\n',
        rust: 'fn main() {\n    println!("Hello, CodeVerse!");\n}\n',
        go: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, CodeVerse!")\n}\n',
        ruby: 'puts "Hello, CodeVerse!"\n',
        swift: 'print("Hello, CodeVerse!")\n',
        kotlin: 'fun main() {\n    println("Hello, CodeVerse!")\n}\n',
        sql: 'SELECT "Hello, CodeVerse!" AS greeting;\n',
        ts: 'const message: string = "Hello, CodeVerse!";\nconsole.log(message);\n',
        js: 'function greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("CodeVerse"));\n',
    };
    return { [mainName]: snippets[ext] ?? "" };
}

function nowTime(): string {
    return new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

const CodeVerseLogo: React.FC<{ onClick: () => void }> = ({ onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-2 min-w-0 cursor-pointer shrink-0"
        title="CodeVerse Dashboard"
    >
        <span className="w-7 h-7 rounded bg-ss-charcoal border border-outline flex items-center justify-center shrink-0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                    d="M8 7L3 12L8 17"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d="M16 7L21 12L16 17"
                    stroke="#fbbf24"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path d="M13.5 5L10.5 19" stroke="#f8fafc" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
        </span>
        <span className="font-headline text-[16px] font-semibold text-text-primary tracking-tight whitespace-nowrap hidden sm:inline">
            Code<span className="text-primary">Verse</span>
        </span>
    </button>
);

export const OpenIDEWorkspace: React.FC<OpenIDEWorkspaceProps> = ({
    lang,
    initialCode = "",
    onCodeChange,
    onExit,
    project,
}) => {
    const projectMode = Boolean(project);
    const ctx = useCodeVerse();
    const { user, navigate, pushToast, notifications, unreadNotificationsCount, markAllNotificationsRead } = ctx;

    const askMentorWithIde = () => {
        const activeContent = files[activePath] ?? "";
        if (projectMode && project) {
            ctx.launchMentor({
                prompt: `Review my "${project.title}" project. Check the current files for bugs, missing requirements, readability and security, then suggest improvements.`,
                mode: "review",
                action: "project",
                autoSend: true,
                context: {
                    kind: "project",
                    project: {
                        projectId: project.projectId,
                        title: project.title,
                        selectedFiles: activePath ? [activePath] : [],
                    },
                },
            });
            return;
        }
        ctx.launchMentor({
            prompt: `Review this ${lang?.name ?? "code"} file (${activePath}). Find bugs, edge cases and improvements, then show the corrected code.`,
            mode: "review",
            action: "review",
            autoSend: true,
            context: {
                kind: "review",
                ide: {
                    problemId: `open-ide-${activePath}`,
                    title: `${lang?.name ?? "Open"} IDE`,
                    fileName: activePath,
                    stack: lang?.name ?? "",
                    code: activeContent,
                    output: output
                        ? [output.stdout, output.stderr, output.status].filter(Boolean).join("\n")
                        : undefined,
                },
            },
        });
    };

    // --- File / Project state ---
    const [files, setFiles] = useState<Record<string, string>>(() => {
        if (project) {
            const merged = { ...project.starterFiles };
            for (const [p, content] of Object.entries(project.savedFiles ?? {})) {
                merged[p] = content;
            }
            return merged;
        }
        const base = starterProject(lang?.key);
        if (initialCode && !isWebLang(lang?.key)) {
            const first = Object.keys(base)[0];
            if (first) return { ...base, [first]: initialCode };
        }
        return base;
    });
    const [activePath, setActivePath] = useState<string>(() => {
        if (project?.savedActivePath && files[project.savedActivePath] !== undefined) {
            return project.savedActivePath;
        }
        return Object.keys(files)[0] ?? "main.js";
    });
    const [openTabs, setOpenTabs] = useState<string[]>(() => {
        const keys = Object.keys(files).slice(0, 2);
        if (
            project?.savedActivePath &&
            files[project.savedActivePath] !== undefined &&
            !keys.includes(project.savedActivePath)
        ) {
            keys.unshift(project.savedActivePath);
        }
        return keys;
    });
    const [expandedDirs, setExpandedDirs] = useState<Record<string, boolean>>({ "": true, src: true });
    const [selectedDir, setSelectedDir] = useState<string>("");
    const [creating, setCreating] = useState<"file" | "folder" | null>(null);
    const [newItemName, setNewItemName] = useState("");
    const [unsavedPaths, setUnsavedPaths] = useState<Record<string, boolean>>({});

    // --- Panel visibility & sizing ---
    const [explorerOpen, setExplorerOpen] = useState(true);
    const [outputOpen, setOutputOpen] = useState(true);
    const [explorerPct, setExplorerPct] = useState(project ? 24 : 17);
    const [outputPct, setOutputPct] = useState(project ? 24 : 18);
    const [termPct, setTermPct] = useState(20);
    const [termCollapsed, setTermCollapsed] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // --- Responsive state ---
    const [viewportWidth, setViewportWidth] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth : 1440,
    );
    const [mobilePanel, setMobilePanel] = useState<"editor" | "explorer" | "output" | "terminal" | "project">("editor");

    // --- Project mode state ---
    const [leftTab, setLeftTab] = useState<"project" | "explorer">(project ? "project" : "explorer");
    const [activeStepIndex, setActiveStepIndex] = useState(0);
    const [testResults, setTestResults] = useState<ProjectTestResult[] | null>(null);
    const projectRef = useRef(project);
    projectRef.current = project;

    // --- Run / Output / Terminal state ---
    const [output, setOutput] = useState<{ stdout: string; stderr: string; status: string; timeMs?: number } | null>(
        null,
    );
    const [isRunning, setIsRunning] = useState(false);
    const [rightTab, setRightTab] = useState<"output" | "preview" | "tests">("output");
    const [stdinValue, setStdinValue] = useState("");
    const [termInput, setTermInput] = useState("");
    const [termLines, setTermLines] = useState<TermLine[]>([
        {
            id: "init",
            kind: "info",
            text: "CodeVerse Open IDE terminal ready. Run a file or type stdin below.",
            time: nowTime(),
        },
    ]);
    const [previewHtml, setPreviewHtml] = useState("");

    // --- Top nav UI state ---
    const [searchQuery, setSearchQuery] = useState("");
    const [searchFocused, setSearchFocused] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    // --- Refs ---
    const rootRef = useRef<HTMLDivElement>(null);
    const workspaceRef = useRef<HTMLDivElement>(null);
    const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
    const abortRef = useRef<AbortController | null>(null);
    const openFileInputRef = useRef<HTMLInputElement>(null);
    const importInputRef = useRef<HTMLInputElement>(null);
    const newItemInputRef = useRef<HTMLInputElement>(null);
    const termScrollRef = useRef<HTMLDivElement>(null);
    const searchWrapRef = useRef<HTMLDivElement>(null);
    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{
        type: "explorer" | "output" | "terminal";
        startX: number;
        startY: number;
        startVal: number;
    } | null>(null);

    const langKey = lang?.key;
    const isMobile = viewportWidth < 768;
    const isTablet = viewportWidth >= 768 && viewportWidth < 1024;
    const isWebProject = isWebLang(langKey) || Object.keys(files).some((p) => p.toLowerCase().endsWith(".html"));

    const appendTerm = useCallback((kind: TermLine["kind"], text: string) => {
        setTermLines((prev) => [
            ...prev.slice(-499),
            { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, kind, text, time: nowTime() },
        ]);
    }, []);

    // Keep initialCode synced outward for non-web (preserves PracticeCenterPage code state)
    useEffect(() => {
        onCodeChange?.(files[activePath] ?? "");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activePath]);

    // Project mode: persist workspace changes back to the project progress store.
    useEffect(() => {
        if (!projectMode) return;
        const t = setTimeout(() => {
            projectRef.current?.onPersistFiles(files, activePath);
        }, 400);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [files, activePath, projectMode, project?.projectId]);

    // Scroll terminal to bottom when lines change
    useEffect(() => {
        if (termScrollRef.current) {
            termScrollRef.current.scrollTop = termScrollRef.current.scrollHeight;
        }
    }, [termLines, termCollapsed, termPct]);

    // Monaco relayout on container/resize/fullscreen changes
    useEffect(() => {
        const t = setTimeout(() => editorRef.current?.layout(), 60);
        return () => clearTimeout(t);
    }, [
        explorerOpen,
        outputOpen,
        explorerPct,
        outputPct,
        termPct,
        termCollapsed,
        viewportWidth,
        isFullscreen,
        mobilePanel,
        activePath,
        rightTab,
    ]);

    // Native fullscreen tracking
    useEffect(() => {
        const onFsChange = () => {
            const fs = Boolean(document.fullscreenElement);
            setIsFullscreen(fs);
            setTimeout(() => editorRef.current?.layout(), 80);
        };
        document.addEventListener("fullscreenchange", onFsChange);
        return () => document.removeEventListener("fullscreenchange", onFsChange);
    }, []);

    // Window resize + divider drag handling
    useEffect(() => {
        const onResize = () => {
            const w = window.innerWidth;
            setViewportWidth(w);
            setTimeout(() => editorRef.current?.layout(), 80);
        };
        const onMouseMove = (e: MouseEvent) => {
            const drag = dragRef.current;
            if (!drag || !workspaceRef.current) return;
            const rect = workspaceRef.current.getBoundingClientRect();
            if (drag.type === "explorer") {
                const pct = ((e.clientX - rect.left) / rect.width) * 100;
                const clamped = Math.min(35, Math.max(10, pct));
                setExplorerPct(Math.round(clamped * 10) / 10);
            } else if (drag.type === "output") {
                const pct = ((rect.right - e.clientX) / rect.width) * 100;
                const clamped = Math.min(40, Math.max(12, pct));
                setOutputPct(Math.round(clamped * 10) / 10);
            } else if (drag.type === "terminal") {
                const deltaY = drag.startY - e.clientY;
                const pctDelta = (deltaY / rect.height) * 100;
                const next = Math.min(60, Math.max(8, drag.startVal + pctDelta));
                setTermPct(Math.round(next * 10) / 10);
                if (termCollapsed) setTermCollapsed(false);
            }
        };
        const onMouseUp = () => {
            if (dragRef.current) {
                dragRef.current = null;
                document.body.style.cursor = "";
                document.body.style.userSelect = "";
                setTimeout(() => editorRef.current?.layout(), 30);
            }
        };
        window.addEventListener("resize", onResize);
        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);
        return () => {
            window.removeEventListener("resize", onResize);
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
        };
    }, [termCollapsed]);

    // Outside click closes top nav dropdowns
    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            const target = e.target as Node;
            if (!notifRef.current?.contains(target)) setNotifOpen(false);
            if (!profileRef.current?.contains(target)) setProfileOpen(false);
            if (!searchWrapRef.current?.contains(target)) setSearchFocused(false);
        };
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, []);

    // Global keyboard shortcuts (Ctrl+S save project, Ctrl+Enter run)
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
                e.preventDefault();
                handleSaveProject();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleRun();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [files, activePath, isRunning, stdinValue]);

    // --- File tree helpers ---
    interface TreeDir {
        path: string;
        name: string;
        dirs: Map<string, TreeDir>;
        files: string[];
    }

    const fileTree = useMemo(() => {
        const root: TreeDir = { path: "", name: "Project", dirs: new Map(), files: [] };
        const ensureDir = (dirPath: string): TreeDir => {
            if (!dirPath) return root;
            const parts = dirPath.split("/");
            let node = root;
            let acc = "";
            for (const part of parts) {
                acc = acc ? `${acc}/${part}` : part;
                if (!node.dirs.has(acc)) {
                    node.dirs.set(acc, { path: acc, name: part, dirs: new Map(), files: [] });
                }
                node = node.dirs.get(acc)!;
            }
            return node;
        };
        for (const p of Object.keys(files)) {
            const idx = p.lastIndexOf("/");
            const dirPath = idx >= 0 ? p.slice(0, idx) : "";
            const dir = ensureDir(dirPath);
            dir.files.push(p);
        }
        return root;
    }, [files]);

    const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return [];
        return Object.keys(files)
            .filter((p) => p.toLowerCase().includes(q))
            .slice(0, 8);
    }, [searchQuery, files]);

    const openFileInTab = useCallback(
        (path: string) => {
            setOpenTabs((prev) => (prev.includes(path) ? prev : [...prev, path]));
            setActivePath(path);
            if (isMobile) setMobilePanel("editor");
            setSearchFocused(false);
            setSearchQuery("");
            setTimeout(() => editorRef.current?.layout(), 50);
        },
        [isMobile],
    );

    const closeTab = (path: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setOpenTabs((prev) => {
            const next = prev.filter((p) => p !== path);
            if (activePath === path) {
                const fallback = next[next.length - 1] ?? Object.keys(files).find((p) => p !== path) ?? "";
                setActivePath(fallback);
            }
            return next;
        });
    };

    const deleteItem = (path: string) => {
        const prefix = `${path}/`;
        const remaining = Object.entries(files).filter(([p]) => p !== path && !p.startsWith(prefix));
        const nextFiles = Object.fromEntries(remaining);
        setFiles(nextFiles);
        const deletedPaths = new Set(Object.keys(files).filter((p) => p === path || p.startsWith(prefix)));
        setOpenTabs((prev) => {
            const next = prev.filter((p) => !deletedPaths.has(p));
            if (deletedPaths.has(activePath)) setActivePath(next[next.length - 1] ?? Object.keys(nextFiles)[0] ?? "");
            return next;
        });
        pushToast("Deleted from project", path, "gold");
    };

    const commitCreate = () => {
        const raw = newItemName.trim().replace(/^\/+|\/+$/g, "");
        if (!raw || !creating) {
            setCreating(null);
            setNewItemName("");
            return;
        }
        const path = selectedDir ? `${selectedDir}/${raw}` : raw;
        if (creating === "folder") {
            setExpandedDirs((prev) => ({ ...prev, [selectedDir]: true, [path]: true }));
            if (!files[path]) {
                // Keep an empty folder by creating a placeholder-free marker in expandedDirs only;
                // create a README inside so folders are visible & persisted in exports.
                const keepPath = `${path}/README.md`;
                if (!files[keepPath]) {
                    setFiles((prev) => ({ ...prev, [keepPath]: `# ${raw}\n` }));
                }
            }
            pushToast("Folder created", path, "success");
        } else {
            if (Object.prototype.hasOwnProperty.call(files, path)) {
                pushToast("File already exists", path, "error");
                return;
            }
            setFiles((prev) => ({ ...prev, [path]: "" }));
            setExpandedDirs((prev) => ({ ...prev, [selectedDir]: true }));
            openFileInTab(path);
            pushToast("File created", path, "success");
        }
        setCreating(null);
        setNewItemName("");
    };

    // --- Project persistence: save / open / import / export ---
    const handleSaveProject = useCallback(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ files, activePath, savedAt: Date.now() }));
            if (projectRef.current) {
                projectRef.current.onPersistFiles(files, activePath);
            }
            setUnsavedPaths({});
            pushToast(
                "Project saved",
                projectRef.current
                    ? `${Object.keys(files).length} file(s) saved to your project. Ctrl+S to save again.`
                    : `${Object.keys(files).length} file(s) saved locally. Ctrl+S to save again.`,
                "success",
            );
        } catch {
            pushToast("Save failed", "Local storage is unavailable or full.", "error");
        }
    }, [files, activePath, pushToast]);

    const handleOpenFilePicker = () => {
        openFileInputRef.current?.click();
    };

    const handleLocalFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const list = Array.from(e.target.files ?? []);
        e.target.value = "";
        if (!list.length) return;
        const loaded: Record<string, string> = {};
        for (const f of list) {
            if (f.size > MAX_FILE_SIZE) {
                pushToast("File too large", `${f.name} exceeds 512 KB limit.`, "error");
                continue;
            }
            try {
                loaded[f.name] = await f.text();
            } catch {
                pushToast("Could not read file", f.name, "error");
            }
        }
        const entries = Object.entries(loaded);
        if (!entries.length) return;
        setFiles((prev) => ({ ...prev, ...loaded }));
        setOpenTabs((prev) => {
            const next = [...prev];
            for (const [p] of entries) if (!next.includes(p)) next.push(p);
            return next;
        });
        openFileInTab(entries[0][0]);
        pushToast("Files opened", `${entries.length} file(s) added to Explorer.`, "success");
    };

    const handleImportProject = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target;
        const file = input.files?.[0];
        input.value = "";
        if (!file) return;
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            const imported: Record<string, string> =
                data &&
                typeof data === "object" &&
                data.files &&
                typeof data.files === "object" &&
                !Array.isArray(data.files)
                    ? data.files
                    : typeof data === "object" && data !== null && !Array.isArray(data)
                      ? Object.fromEntries(Object.entries(data).filter(([, v]) => typeof v === "string"))
                      : {};
            const keys = Object.keys(imported).filter((k) => typeof imported[k] === "string");
            if (!keys.length) {
                pushToast("Invalid project file", "Expected a JSON project with a files map.", "error");
                return;
            }
            const clean: Record<string, string> = {};
            for (const k of keys) clean[k] = imported[k];
            setFiles(clean);
            setOpenTabs(keys.slice(0, 3));
            setActivePath(keys[0]);
            setUnsavedPaths({});
            pushToast("Project imported", `${keys.length} file(s) loaded.`, "success");
        } catch {
            pushToast("Import failed", "Could not parse project JSON file.", "error");
        }
    };

    const handleExportProject = () => {
        const payload = JSON.stringify(
            { name: `codeverse-${langKey || "open"}-project`, files, exportedAt: new Date().toISOString() },
            null,
            2,
        );
        const blob = new Blob([payload], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${langKey || "codeverse"}-project.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        pushToast("Project exported", "Project archive (.json) downloaded.", "success");
    };

    const handleRefreshExplorer = () => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const data = JSON.parse(saved);
                if (data && data.files && typeof data.files === "object") {
                    setFiles(data.files);
                    pushToast("Workspace restored", "Reloaded last saved project from local storage.", "success");
                    return;
                }
            }
            pushToast("Explorer refreshed", "No saved snapshot — showing current project files.", "gold");
        } catch {
            pushToast("Refresh failed", "Saved project snapshot could not be read.", "error");
        }
    };

    // --- Preview builder (real project HTML/CSS/JS, no fake output) ---
    const buildPreviewHtml = useCallback((): string => {
        const htmlEntry = Object.entries(files).find(([p]) => p.toLowerCase().endsWith(".html"));
        const cssText = Object.entries(files)
            .filter(([p]) => p.toLowerCase().endsWith(".css"))
            .map(([, c]) => c)
            .join("\n");
        const jsText = Object.entries(files)
            .filter(([p]) => /\.(js|mjs)$/i.test(p))
            .map(([, c]) => c)
            .join("\n");

        if (!htmlEntry) {
            return `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;padding:16px;font-family:system-ui,sans-serif;background:#191513;color:#cbd5e1;}code{color:#f59e0b;}</style></head><body><p>No <code>.html</code> file in this project yet.</p><p>Add an <code>index.html</code> file to see live browser output.</p></body></html>`;
        }

        let html = htmlEntry[1];
        const styleTag = cssText ? `<style>\n${cssText}\n</style>` : "";
        const scriptTag = jsText ? `<script>\n${jsText}\n<\/script>` : "";

        if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, `${styleTag}</head>`);
        else html = `<!doctype html><html><head>${styleTag}</head><body>${html}</body></html>`;

        if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, `${scriptTag}</body>`);
        else html += scriptTag;

        return html;
    }, [files]);

    const refreshPreview = useCallback(() => {
        setPreviewHtml(buildPreviewHtml());
    }, [buildPreviewHtml]);

    useEffect(() => {
        if (rightTab === "preview") refreshPreview();
    }, [rightTab, refreshPreview]);

    // --- Run / Stop / Format / Fullscreen ---
    const handleRun = useCallback(async () => {
        if (isRunning) return;
        const source = files[activePath] ?? editorRef.current?.getValue() ?? "";
        if (!activePath) {
            pushToast("No active file", "Create or select a file to run.", "error");
            return;
        }
        const execLang = execLangFor(activePath, langKey);
        const controller = new AbortController();
        abortRef.current = controller;
        setIsRunning(true);
        setRightTab("output");
        if (isMobile) setMobilePanel("output");
        appendTerm("cmd", `$ ${execLang} ${activePath}`);

        const r = await runCode(execLang, source, stdinValue, controller.signal);
        setOutput({ stdout: r.stdout, stderr: r.stderr, status: r.status, timeMs: r.timeMs });

        if (r.stdout) appendTerm("stdout", r.stdout);
        if (r.stderr) appendTerm(r.status === "OK" ? "stderr" : "stderr", r.stderr);
        const exitLabel =
            r.status === "ABORTED"
                ? "Stopped"
                : `Exit status: ${r.status}${typeof r.timeMs === "number" ? ` · ${r.timeMs} ms` : ""}`;
        appendTerm(r.status === "OK" ? "info" : r.status === "ABORTED" ? "info" : "stderr", exitLabel);

        if (r.status === "OK")
            pushToast("Execution complete", r.timeMs ? `Finished in ${r.timeMs} ms.` : "Program finished.", "success");
        else if (r.status !== "ABORTED")
            pushToast(`Execution: ${r.status}`, "See Output and Terminal for details.", "error");

        if (isWebProject) refreshPreview();
        abortRef.current = null;
        setIsRunning(false);
    }, [
        isRunning,
        files,
        activePath,
        langKey,
        stdinValue,
        isMobile,
        appendTerm,
        pushToast,
        isWebProject,
        refreshPreview,
    ]);

    const handleStop = useCallback(() => {
        if (!isRunning) return;
        abortRef.current?.abort();
        appendTerm("info", "Stop requested by user.");
    }, [isRunning, appendTerm]);

    const handleFormat = useCallback(async () => {
        const editor = editorRef.current;
        if (!editor) return;
        const action = editor.getAction("editor.action.formatDocument");
        if (action) {
            await action.run();
            pushToast("Format document", "Formatted with Monaco formatter.", "success");
        } else {
            pushToast("Formatter unavailable", "No formatter registered for this language.", "gold");
        }
        editor.focus();
    }, [pushToast]);

    const toggleFullscreen = useCallback(async () => {
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            } else if (rootRef.current) {
                await rootRef.current.requestFullscreen();
            }
        } catch {
            setIsFullscreen((v) => !v);
        }
        setTimeout(() => editorRef.current?.layout(), 100);
    }, []);

    const handleResetFile = () => {
        if (projectRef.current) {
            const starterContent = projectRef.current.starterFiles[activePath];
            if (starterContent !== undefined) {
                setFiles((prev) => ({ ...prev, [activePath]: starterContent }));
                pushToast("Reset file", `${activePath} restored to the project starter code.`, "gold");
            }
            return;
        }
        const starter = starterProject(langKey);
        if (Object.prototype.hasOwnProperty.call(starter, activePath)) {
            setFiles((prev) => ({ ...prev, [activePath]: starter[activePath] }));
            pushToast("Reset file", `${activePath} restored to starter code.`, "gold");
        } else {
            setFiles((prev) => ({ ...prev, [activePath]: "" }));
        }
    };

    // --- Project mode: run test cases against workspace files ---
    const handleRunProjectTests = useCallback(() => {
        const p = projectRef.current;
        if (!p) return;
        const results = runProjectTests(p.testCases, files);
        setTestResults(results);
        setRightTab("tests");
        if (isMobile) setMobilePanel("output");
        appendTerm("cmd", `$ test ${p.projectId}`);
        results.forEach((r) => {
            appendTerm(r.passed ? "stdout" : "stderr", `${r.passed ? "PASS" : "FAIL"} · ${r.label} — ${r.detail}`);
        });
        const passed = results.filter((r) => r.passed).length;
        appendTerm("info", `Project tests: ${passed}/${results.length} passed`);
        pushToast(
            passed === results.length ? "All project tests passed" : "Some project tests failed",
            `${passed}/${results.length} checks passed. See the Tests tab.`,
            passed === results.length ? "success" : "error",
        );
    }, [files, isMobile, appendTerm, pushToast]);

    // --- Explorer tree rendering ---
    const renderTree = (node: TreeDir, depth: number): React.ReactNode => {
        const dirs = Array.from(node.dirs.values()).sort((a, b) => a.name.localeCompare(b.name));
        return (
            <div>
                {dirs.map((dir) => {
                    const open = expandedDirs[dir.path] !== false;
                    return (
                        <div key={dir.path}>
                            <div
                                className={`group flex items-center gap-1 px-2 py-1 rounded cursor-pointer text-xs transition-colors ${
                                    selectedDir === dir.path
                                        ? "bg-accent-gold/10 text-accent-amber"
                                        : "text-text-secondary hover:bg-ss-slate/60 hover:text-text-primary"
                                }`}
                                style={{ paddingLeft: `${6 + depth * 12}px` }}
                                onClick={() => {
                                    setSelectedDir(dir.path);
                                    setExpandedDirs((prev) => ({ ...prev, [dir.path]: !open }));
                                }}
                            >
                                {open ? (
                                    <ChevronDown className="w-3 h-3 shrink-0" />
                                ) : (
                                    <ChevronRight className="w-3 h-3 shrink-0" />
                                )}
                                {open ? (
                                    <FolderOpen className="w-3.5 h-3.5 text-accent-amber shrink-0" />
                                ) : (
                                    <Folder className="w-3.5 h-3.5 text-accent-amber shrink-0" />
                                )}
                                <span className="truncate flex-1 font-mono text-[11px]">{dir.name}</span>
                                <button
                                    type="button"
                                    title={`Delete folder ${dir.name}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteItem(dir.path);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-error p-0.5"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                            {open && renderTree(dir, depth + 1)}
                        </div>
                    );
                })}
                {node.files
                    .slice()
                    .sort((a, b) => a.localeCompare(b))
                    .map((p) => {
                        const name = p.split("/").pop() ?? p;
                        const isActive = activePath === p;
                        return (
                            <div
                                key={p}
                                onClick={() => {
                                    setSelectedDir(node.path);
                                    openFileInTab(p);
                                }}
                                onContextMenu={(e) => {
                                    e.preventDefault();
                                    openFileInTab(p);
                                }}
                                className={`group flex items-center gap-1.5 py-1 pr-2 rounded cursor-pointer text-xs transition-colors ${
                                    isActive
                                        ? "bg-accent-gold/12 text-accent-amber"
                                        : "text-text-secondary hover:bg-ss-slate/60 hover:text-text-primary"
                                }`}
                                style={{ paddingLeft: `${20 + depth * 12}px` }}
                                title={p}
                            >
                                <File
                                    className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-accent-amber" : "text-text-muted"}`}
                                />
                                <span className="truncate flex-1 font-mono text-[11px]">{name}</span>
                                {unsavedPaths[p] && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-accent-amber shrink-0" />
                                )}
                                <button
                                    type="button"
                                    title={`Delete ${name}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deleteItem(p);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-error p-0.5"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        );
                    })}
            </div>
        );
    };

    // --- Grid proportions: Explorer 17% / Editor 65% / Output 18% ---
    const expCol = explorerOpen ? explorerPct : 0;
    const outCol = outputOpen ? outputPct : 0;
    const editorCol = Math.max(30, 100 - expCol - outCol);

    const desktopBodyGridStyle: React.CSSProperties = {
        display: "grid",
        gridTemplateColumns: `${expCol}fr ${editorCol}fr ${outCol}fr`,
        gridTemplateRows: "minmax(0, 1fr) auto",
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
    };

    // Terminal height expressed in px from pct of body height (clamped sensibly)
    const workspaceBodyRef = useRef<HTMLDivElement>(null);
    const bodyHeight = workspaceBodyRef.current?.clientHeight || 600;
    const termHeightPx = termCollapsed ? 34 : Math.max(90, Math.round((bodyHeight * termPct) / 100));

    const renderProjectPanel = () => {
        if (!project) return null;
        const p = project;
        const totalSteps = p.steps.length;
        const doneSteps = p.steps.filter((s) => p.completedSteps.includes(s.id)).length;
        const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
        const activeIndex = Math.min(Math.max(activeStepIndex, 0), Math.max(totalSteps - 1, 0));
        const activeStep = p.steps[activeIndex];
        const allDone = totalSteps > 0 && doneSteps === totalSteps;
        const submitted = p.status === "submitted";
        const passedTests = testResults?.filter((r) => r.passed).length ?? 0;

        return (
            <div className="flex flex-col h-full min-h-0">
                <div className="px-3 py-2 border-b hud-border bg-ss-dark-roast/90 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                        <ListChecks className="w-3.5 h-3.5 text-accent-amber shrink-0" />
                        <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-text-primary truncate">
                            Project
                        </span>
                    </div>
                    <span
                        className={`font-mono text-[9px] font-semibold uppercase tracking-wider rounded px-1.5 py-0.5 border shrink-0 ${
                            submitted
                                ? "text-success border-success/40 bg-success/10"
                                : allDone
                                  ? "text-accent-amber border-accent-gold/40 bg-accent-gold/10"
                                  : "text-text-muted border-outline bg-ss-charcoal"
                        }`}
                    >
                        {submitted ? "Submitted" : allDone ? "Ready" : `${doneSteps}/${totalSteps} steps`}
                    </span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-4">
                    <div>
                        <h2 className="font-headline text-sm font-semibold text-text-primary leading-snug">
                            {p.title}
                        </h2>
                        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-text-muted">
                            <span>Progress</span>
                            <span className="tabular-nums text-text-secondary">{pct}%</span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-ss-dark-roast overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${submitted ? "bg-success" : "bg-accent-gold"}`}
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                    </div>

                    {totalSteps > 0 && activeStep && (
                        <div className="space-y-2">
                            <div className="font-mono text-[10px] font-semibold tracking-wider uppercase text-text-muted">
                                Steps
                            </div>
                            <div className="space-y-1">
                                {p.steps.map((step, idx) => {
                                    const done = p.completedSteps.includes(step.id);
                                    const isActive = idx === activeIndex;
                                    return (
                                        <button
                                            key={step.id}
                                            type="button"
                                            onClick={() => setActiveStepIndex(idx)}
                                            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-[11px] transition-colors cursor-pointer border ${
                                                isActive
                                                    ? "bg-accent-gold/10 text-accent-amber border-accent-gold/40"
                                                    : "text-text-secondary border-transparent hover:bg-ss-slate/60 hover:text-text-primary"
                                            }`}
                                        >
                                            {done ? (
                                                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                                            ) : (
                                                <Circle className="w-3.5 h-3.5 text-text-muted shrink-0" />
                                            )}
                                            <span className="font-mono text-[10px] text-text-muted shrink-0">
                                                {idx + 1}.
                                            </span>
                                            <span className="truncate font-title font-semibold">{step.title}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="rounded-lg border hud-border bg-ss-dark-roast/70 p-2.5 space-y-2">
                                <div>
                                    <p className="font-title text-xs font-semibold text-text-primary">
                                        {activeStep.title}
                                    </p>
                                    <p className="font-body text-[11px] text-text-secondary leading-relaxed mt-0.5">
                                        {activeStep.description}
                                    </p>
                                </div>
                                {activeStep.instructions.length > 0 && (
                                    <ol className="list-decimal list-inside space-y-1 font-body text-[11px] text-text-secondary">
                                        {activeStep.instructions.map((ins, i) => (
                                            <li key={i} className="leading-relaxed">
                                                {ins}
                                            </li>
                                        ))}
                                    </ol>
                                )}
                                <div className="flex items-center gap-1.5 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setActiveStepIndex((i) => Math.max(0, i - 1))}
                                        disabled={activeIndex === 0}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-ss-charcoal border hud-border text-[10px] font-mono text-text-secondary hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <ChevronLeft className="w-3 h-3" /> Prev
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveStepIndex((i) => Math.min(totalSteps - 1, i + 1))}
                                        disabled={activeIndex >= totalSteps - 1}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-ss-charcoal border hud-border text-[10px] font-mono text-text-secondary hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        Next <ChevronRight className="w-3 h-3" />
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const wasDone = p.completedSteps.includes(activeStep.id);
                                        p.onToggleStep(activeStep.id);
                                        if (!wasDone && activeIndex < totalSteps - 1)
                                            setActiveStepIndex(activeIndex + 1);
                                    }}
                                    className={`w-full inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                                        p.completedSteps.includes(activeStep.id)
                                            ? "bg-success/15 text-success border border-success/40 hover:bg-success/25"
                                            : "bg-accent-gold text-text-on-gold hover:bg-accent-amber"
                                    }`}
                                >
                                    {p.completedSteps.includes(activeStep.id) ? (
                                        <>
                                            <CheckCircle2 className="w-3.5 h-3.5" /> Step completed
                                        </>
                                    ) : (
                                        <>
                                            <Circle className="w-3.5 h-3.5" /> Mark step complete
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}

                    {p.requirements.length > 0 && (
                        <div className="space-y-1.5">
                            <div className="font-mono text-[10px] font-semibold tracking-wider uppercase text-text-muted">
                                Requirements checklist
                            </div>
                            {p.requirements.map((req) => {
                                const done = p.completedRequirements.includes(req);
                                return (
                                    <button
                                        key={req}
                                        type="button"
                                        onClick={() => p.onToggleRequirement(req)}
                                        className="w-full flex items-start gap-2 text-left rounded px-1.5 py-1 hover:bg-ss-slate/50 transition-colors cursor-pointer"
                                    >
                                        {done ? (
                                            <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                                        ) : (
                                            <Circle className="w-3.5 h-3.5 text-text-muted shrink-0 mt-0.5" />
                                        )}
                                        <span
                                            className={`font-body text-[11px] leading-relaxed ${done ? "text-text-muted line-through" : "text-text-secondary"}`}
                                        >
                                            {req}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    <div className="space-y-2 border-t hud-border pt-3">
                        <div className="flex items-center justify-between font-mono text-[10px] text-text-muted">
                            <span>Tests</span>
                            <span className="tabular-nums text-text-secondary">
                                {testResults ? `${passedTests}/${testResults.length} passed` : "Not run"}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleRunProjectTests}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded bg-ss-charcoal border hud-border text-[11px] font-semibold text-text-primary hover:bg-ss-slate transition-colors cursor-pointer"
                        >
                            <PlayCircle className="w-3.5 h-3.5 text-accent-amber" /> Run project tests
                        </button>
                        {submitted ? (
                            <div className="w-full inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded bg-success/15 text-success border border-success/40 text-[11px] font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Project submitted
                            </div>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => p.onSubmit()}
                                    disabled={!allDone}
                                    className={`w-full inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                        allDone
                                            ? "bg-accent-gold text-text-on-gold hover:bg-accent-amber cursor-pointer"
                                            : "bg-ss-slate/60 text-text-muted cursor-not-allowed"
                                    }`}
                                >
                                    Submit project
                                </button>
                                {!allDone && (
                                    <p className="font-mono text-[10px] text-text-muted leading-relaxed">
                                        Complete every step to unlock submission.
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderTestsPanel = () => {
        if (!project) return null;
        const results = testResults;
        const passed = results?.filter((r) => r.passed).length ?? 0;
        return (
            <div className="flex-1 min-h-0 flex flex-col">
                <div className="px-2 py-1.5 border-b hud-border bg-ss-dark-roast/60 flex items-center justify-between shrink-0">
                    <span className="font-mono text-[10px] text-text-muted">
                        {results ? `${passed}/${results.length} tests passed` : "Project test results"}
                    </span>
                    <button
                        type="button"
                        onClick={handleRunProjectTests}
                        className="font-mono text-[10px] text-accent-amber hover:underline cursor-pointer flex items-center gap-1"
                    >
                        <RotateCcw className="w-3 h-3" /> Run tests
                    </button>
                </div>
                {!results ? (
                    <div className="flex-1 flex flex-col items-center justify-center gap-2 p-4 text-center">
                        <ListChecks className="w-6 h-6 text-accent-amber/80" />
                        <p className="font-body text-xs text-text-muted leading-relaxed">
                            Run the project checks to verify your work.
                        </p>
                        <button
                            type="button"
                            onClick={handleRunProjectTests}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-gold text-text-on-gold text-xs font-semibold hover:bg-accent-amber cursor-pointer"
                        >
                            <PlayCircle className="w-3.5 h-3.5" /> Run Tests
                        </button>
                    </div>
                ) : results.length === 0 ? (
                    <div className="flex-1 p-3">
                        <p className="font-body text-xs text-text-muted">This project has no test cases.</p>
                    </div>
                ) : (
                    <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1.5">
                        {results.map((r) => (
                            <div
                                key={r.id}
                                className={`rounded border px-2 py-1.5 ${
                                    r.passed ? "border-success/30 bg-success/5" : "border-error/30 bg-error/5"
                                }`}
                            >
                                <div className="flex items-start gap-1.5">
                                    {r.passed ? (
                                        <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                                    ) : (
                                        <X className="w-3.5 h-3.5 text-error shrink-0 mt-0.5" />
                                    )}
                                    <div className="min-w-0">
                                        <p
                                            className={`font-mono text-[11px] font-semibold break-words ${r.passed ? "text-success" : "text-error"}`}
                                        >
                                            {r.label}
                                        </p>
                                        <p className="font-mono text-[10px] text-text-muted break-words mt-0.5">
                                            {r.detail}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const renderLeftPanel = () => {
        if (!projectMode) return renderExplorerContent();
        return (
            <div className="flex flex-col h-full min-h-0 bg-bg-secondary/95">
                <div className="flex items-center border-b hud-border bg-ss-dark-roast/90 shrink-0">
                    <button
                        type="button"
                        onClick={() => setLeftTab("project")}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2 py-2 text-[11px] font-mono font-semibold border-b-2 transition-colors cursor-pointer ${
                            leftTab === "project"
                                ? "text-accent-amber border-accent-gold bg-ss-charcoal/60"
                                : "text-text-muted border-transparent hover:text-text-primary"
                        }`}
                    >
                        <ListChecks className="w-3.5 h-3.5" /> Project
                    </button>
                    <button
                        type="button"
                        onClick={() => setLeftTab("explorer")}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2 py-2 text-[11px] font-mono font-semibold border-b-2 transition-colors cursor-pointer ${
                            leftTab === "explorer"
                                ? "text-accent-amber border-accent-gold bg-ss-charcoal/60"
                                : "text-text-muted border-transparent hover:text-text-primary"
                        }`}
                    >
                        <FolderTree className="w-3.5 h-3.5" /> Explorer
                    </button>
                </div>
                <div className="flex-1 min-h-0 overflow-hidden">
                    {leftTab === "project" ? renderProjectPanel() : renderExplorerContent()}
                </div>
            </div>
        );
    };

    const renderExplorerContent = () => (
        <div className="flex flex-col h-full min-h-0 bg-bg-secondary/95">
            {/* Explorer heading + icon actions */}
            <div className="px-3 py-2 border-b hud-border flex items-center justify-between shrink-0 bg-ss-dark-roast/90">
                <div className="flex items-center gap-1.5 min-w-0">
                    <FolderTree className="w-3.5 h-3.5 text-accent-amber shrink-0" />
                    <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-text-primary truncate">
                        Explorer
                    </span>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                    <button
                        type="button"
                        title="New File"
                        onClick={() => {
                            setCreating("file");
                            setNewItemName("");
                            setTimeout(() => newItemInputRef.current?.focus(), 20);
                        }}
                        className="w-6 h-6 inline-flex items-center justify-center rounded text-text-secondary hover:text-accent-amber hover:bg-ss-slate/70 cursor-pointer"
                    >
                        <FilePlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        title="New Folder"
                        onClick={() => {
                            setCreating("folder");
                            setNewItemName("");
                            setTimeout(() => newItemInputRef.current?.focus(), 20);
                        }}
                        className="w-6 h-6 inline-flex items-center justify-center rounded text-text-secondary hover:text-accent-amber hover:bg-ss-slate/70 cursor-pointer"
                    >
                        <FolderPlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        title="Refresh Explorer"
                        onClick={handleRefreshExplorer}
                        className="w-6 h-6 inline-flex items-center justify-center rounded text-text-secondary hover:text-accent-amber hover:bg-ss-slate/70 cursor-pointer"
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    {isTablet && (
                        <button
                            type="button"
                            title="Close Explorer"
                            onClick={() => setExplorerOpen(false)}
                            className="w-6 h-6 inline-flex items-center justify-center rounded text-text-muted hover:text-text-primary cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* File tree */}
            <div className="flex-1 min-h-0 overflow-y-auto px-1.5 py-2">
                <div className="px-2 pb-1.5 flex items-center justify-between">
                    <span className="font-mono text-[10px] font-semibold tracking-wider uppercase text-text-muted truncate">
                        {lang?.name ? `${lang.name} Project` : "Project"}
                    </span>
                    <button
                        type="button"
                        title="New file at root"
                        onClick={() => {
                            setSelectedDir("");
                            setCreating("file");
                            setNewItemName("");
                            setTimeout(() => newItemInputRef.current?.focus(), 20);
                        }}
                        className="text-text-muted hover:text-accent-amber cursor-pointer"
                    >
                        <FilePlus className="w-3 h-3" />
                    </button>
                </div>

                {creating && (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            commitCreate();
                        }}
                        className="px-2 mb-1.5"
                    >
                        <input
                            ref={newItemInputRef}
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            onBlur={commitCreate}
                            onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                    setCreating(null);
                                    setNewItemName("");
                                }
                            }}
                            placeholder={creating === "folder" ? "folder-name" : "filename.ext"}
                            className="w-full rounded bg-ss-dark-roast border border-accent-gold/60 px-2 py-1 font-mono text-[11px] text-text-primary placeholder:text-text-muted focus:outline-none"
                        />
                    </form>
                )}

                {renderTree(fileTree, 0)}
            </div>

            {/* Quick Actions */}
            <div className="border-t hud-border bg-ss-dark-roast/90 shrink-0">
                <div className="px-3 pt-2 pb-1 font-mono text-[10px] font-semibold tracking-wider uppercase text-text-muted">
                    Quick Actions
                </div>
                <div className="px-1.5 pb-2 flex flex-col gap-0.5">
                    {[
                        {
                            label: "New File",
                            icon: <FilePlus className="w-3.5 h-3.5 text-accent-amber shrink-0" />,
                            action: () => {
                                setCreating("file");
                                setNewItemName("");
                                setTimeout(() => newItemInputRef.current?.focus(), 20);
                            },
                        },
                        {
                            label: "Open File",
                            icon: <FolderOpen className="w-3.5 h-3.5 text-accent-amber shrink-0" />,
                            action: handleOpenFilePicker,
                        },
                        {
                            label: "Save Project",
                            icon: <Save className="w-3.5 h-3.5 text-accent-amber shrink-0" />,
                            action: handleSaveProject,
                        },
                        {
                            label: "Import Project",
                            icon: <Upload className="w-3.5 h-3.5 text-accent-amber shrink-0" />,
                            action: () => importInputRef.current?.click(),
                        },
                        {
                            label: "Export Project",
                            icon: <Download className="w-3.5 h-3.5 text-accent-amber shrink-0" />,
                            action: handleExportProject,
                        },
                    ].map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            onClick={item.action}
                            className="w-full flex items-center gap-2 px-2 py-1 rounded text-left text-[12px] text-text-secondary hover:text-text-primary hover:bg-ss-slate/70 transition-colors cursor-pointer"
                        >
                            {item.icon}
                            <span className="truncate">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderEditorPanel = () => (
        <div className="hud-card border-x hud-border flex flex-col min-w-0 min-h-0 h-full bg-bg-secondary overflow-hidden">
            {/* File Tabs */}
            <div className="flex items-center border-b hud-border bg-ss-dark-roast overflow-x-auto shrink-0 min-h-[35px]">
                {openTabs.map((p) => {
                    const name = p.split("/").pop() ?? p;
                    const active = p === activePath;
                    return (
                        <div
                            key={p}
                            onClick={() => openFileInTab(p)}
                            title={p}
                            className={`group flex items-center gap-2 px-3 py-2 border-r hud-border text-xs cursor-pointer shrink-0 select-none max-w-[180px] transition-colors ${
                                active
                                    ? "bg-ss-charcoal text-text-primary border-t-2 border-t-accent-gold"
                                    : "text-text-muted hover:text-text-secondary hover:bg-ss-charcoal/50 border-t-2 border-t-transparent"
                            }`}
                        >
                            <Icon
                                name="file-code-2"
                                className={`w-3 h-3 shrink-0 ${active ? "text-accent-amber" : "text-text-muted"}`}
                            />
                            <span className="font-mono text-[11px] truncate">{name}</span>
                            {unsavedPaths[p] && <span className="w-1.5 h-1.5 rounded-full bg-accent-amber shrink-0" />}
                            <button
                                type="button"
                                aria-label={`Close ${name}`}
                                onClick={(e) => closeTab(p, e)}
                                className="text-text-muted hover:text-text-primary rounded p-0.5 hover:bg-ss-slate/70"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    );
                })}
                <button
                    type="button"
                    title="New file tab"
                    onClick={() => {
                        setCreating("file");
                        setNewItemName("");
                        if (!explorerOpen && !isMobile) setExplorerOpen(true);
                        setTimeout(() => newItemInputRef.current?.focus(), 50);
                    }}
                    className="ml-1 px-2 text-text-muted hover:text-accent-amber shrink-0 cursor-pointer"
                >
                    <FilePlus className="w-3.5 h-3.5" />
                </button>
                <div className="ml-auto px-2 flex items-center gap-1.5 shrink-0">
                    {!explorerOpen && (
                        <button
                            type="button"
                            title="Open Explorer"
                            onClick={() => setExplorerOpen(true)}
                            className="text-text-muted hover:text-accent-amber cursor-pointer p-1"
                        >
                            <PanelLeftOpen className="w-3.5 h-3.5" />
                        </button>
                    )}
                    <button
                        type="button"
                        title="Find and replace (Ctrl+F / Ctrl+H)"
                        onClick={() => editorRef.current?.getAction("actions.find")?.run()}
                        className="text-text-muted hover:text-accent-amber cursor-pointer p-1"
                    >
                        <Search className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        title={outputOpen ? "Hide Output panel" : "Show Output panel"}
                        onClick={() => {
                            setOutputOpen((v) => !v);
                            setTimeout(() => editorRef.current?.layout(), 50);
                        }}
                        className={`cursor-pointer p-1 ${outputOpen ? "text-accent-amber" : "text-text-muted hover:text-accent-amber"}`}
                    >
                        <ChevronsRight className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Compact Editor Toolbar: Run, Stop, Format, Fullscreen */}
            <div className="px-3 py-2 border-b hud-border bg-ss-dark-roast/90 flex flex-wrap items-center gap-2 shrink-0">
                <button
                    type="button"
                    onClick={handleRun}
                    disabled={isRunning}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                        isRunning
                            ? "bg-ss-charcoal text-text-muted border-outline cursor-not-allowed"
                            : "bg-accent-gold text-text-on-gold border-outline hover:bg-accent-amber cursor-pointer"
                    }`}
                >
                    <Icon name="play" className="w-3 h-3" strokeWidth={2} /> {isRunning ? "Running…" : "Run"}
                </button>
                <button
                    type="button"
                    onClick={handleStop}
                    disabled={!isRunning}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                        isRunning
                            ? "bg-ss-charcoal text-error border-outline hover:bg-ss-slate cursor-pointer"
                            : "bg-ss-charcoal text-text-muted border-outline/60 cursor-not-allowed opacity-60"
                    }`}
                >
                    <Square className="w-3 h-3" strokeWidth={2.2} /> Stop
                </button>
                <button
                    type="button"
                    onClick={handleFormat}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ss-charcoal text-text-primary border border-outline text-xs font-semibold transition-colors hover:bg-ss-slate whitespace-nowrap cursor-pointer"
                >
                    <AlignLeft className="w-3 h-3" strokeWidth={2} /> Format
                </button>
                <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ss-charcoal text-text-primary border border-outline text-xs font-semibold transition-colors hover:bg-ss-slate whitespace-nowrap cursor-pointer"
                >
                    {isFullscreen ? (
                        <Minimize className="w-3 h-3" strokeWidth={2} />
                    ) : (
                        <Maximize className="w-3 h-3" strokeWidth={2} />
                    )}
                    {isFullscreen ? "Exit" : "Fullscreen"}
                </button>
                <div className="ml-auto flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleResetFile}
                        className="text-[11px] font-mono text-text-muted hover:text-accent-amber transition-colors cursor-pointer hidden xl:inline"
                    >
                        Reset
                    </button>
                    <span className="font-mono text-[10px] text-text-muted hidden md:inline truncate max-w-[180px]">
                        {activePath || "untitled"}
                    </span>
                </div>
            </div>

            {/* Monaco Editor — dominant area */}
            <div className="flex-1 min-h-0 min-w-0 w-full relative">
                {activePath ? (
                    <Editor
                        key={activePath}
                        path={activePath}
                        height="100%"
                        width="100%"
                        language={monacoLangFor(activePath, langKey)}
                        theme="vs-dark"
                        value={files[activePath] ?? ""}
                        onChange={(val) => {
                            const next = val ?? "";
                            setFiles((prev) => ({ ...prev, [activePath]: next }));
                            setUnsavedPaths((prev) => (prev[activePath] ? prev : { ...prev, [activePath]: true }));
                        }}
                        onMount={(editor) => {
                            editorRef.current = editor;
                            setTimeout(() => editor.layout(), 60);
                        }}
                        options={{
                            minimap: { enabled: true },
                            fontSize: 13,
                            lineHeight: 20,
                            lineNumbers: "on",
                            automaticLayout: true,
                            scrollBeyondLastLine: false,
                            wordWrap: "off",
                            tabSize: 2,
                            fontFamily: "JetBrains Mono, ui-monospace, monospace",
                            smoothScrolling: true,
                            cursorBlinking: "smooth",
                            padding: { top: 10 },
                            find: { addExtraSpaceOnTop: true },
                            quickSuggestions: { other: true, comments: false, strings: true },
                            suggestOnTriggerCharacters: true,
                            acceptSuggestionOnEnter: "on",
                            renderLineHighlight: "all",
                        }}
                        loading={<div className="p-4 text-text-muted text-sm">Loading editor…</div>}
                    />
                ) : (
                    <div className="h-full flex flex-col items-center justify-center gap-3 text-text-muted">
                        <Code2 className="w-8 h-8 text-accent-amber/70" />
                        <p className="text-sm">Select a file from Explorer or create a new file to start coding.</p>
                        <button
                            type="button"
                            onClick={() => {
                                setCreating("file");
                                setNewItemName("");
                                setTimeout(() => newItemInputRef.current?.focus(), 50);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-accent-gold text-text-on-gold text-xs font-semibold cursor-pointer hover:bg-accent-amber"
                        >
                            New File
                        </button>
                    </div>
                )}
            </div>
        </div>
    );

    const renderOutputPanel = () => (
        <div className="hud-card border-l hud-border flex flex-col min-w-0 min-h-0 h-full bg-bg-secondary overflow-hidden">
            {/* Tabs */}
            <div className="flex items-center border-b hud-border bg-ss-dark-roast shrink-0">
                <button
                    type="button"
                    onClick={() => {
                        setRightTab("output");
                        refreshPreview();
                    }}
                    className={`flex-1 px-3 py-2 text-xs font-semibold font-mono transition-colors cursor-pointer border-b-2 ${
                        rightTab === "output"
                            ? "text-accent-amber border-accent-gold bg-ss-charcoal/60"
                            : "text-text-muted border-transparent hover:text-text-primary"
                    }`}
                >
                    Output
                </button>
                <button
                    type="button"
                    onClick={() => setRightTab("preview")}
                    className={`flex-1 px-3 py-2 text-xs font-semibold font-mono transition-colors cursor-pointer border-b-2 flex items-center justify-center gap-1.5 ${
                        rightTab === "preview"
                            ? "text-accent-amber border-accent-gold bg-ss-charcoal/60"
                            : "text-text-muted border-transparent hover:text-text-primary"
                    }`}
                >
                    <Eye className="w-3 h-3" /> Preview
                </button>
                {projectMode && (
                    <button
                        type="button"
                        onClick={() => setRightTab("tests")}
                        className={`flex-1 px-3 py-2 text-xs font-semibold font-mono transition-colors cursor-pointer border-b-2 flex items-center justify-center gap-1.5 ${
                            rightTab === "tests"
                                ? "text-accent-amber border-accent-gold bg-ss-charcoal/60"
                                : "text-text-muted border-transparent hover:text-text-primary"
                        }`}
                    >
                        <ListChecks className="w-3 h-3" /> Tests
                    </button>
                )}
                <button
                    type="button"
                    title="Close Output panel"
                    onClick={() => {
                        setOutputOpen(false);
                        setTimeout(() => editorRef.current?.layout(), 50);
                    }}
                    className="px-2 text-text-muted hover:text-text-primary cursor-pointer hidden lg:block"
                >
                    <X className="w-3.5 h-3.5" />
                </button>
            </div>

            {/* Tab content */}
            {rightTab === "tests" && project ? (
                renderTestsPanel()
            ) : rightTab === "output" ? (
                <div className="flex-1 min-h-0 overflow-y-auto p-3 font-mono text-[11px] text-text-secondary space-y-2.5">
                    {output ? (
                        <>
                            <div className="flex items-center justify-between gap-2">
                                <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                                        output.status === "OK"
                                            ? "bg-success/10 text-success border-success/30"
                                            : output.status === "ABORTED"
                                              ? "bg-ss-slate text-text-secondary border-outline"
                                              : "bg-error/10 text-error border-error/30"
                                    }`}
                                >
                                    {output.status}
                                </span>
                                {typeof output.timeMs === "number" && (
                                    <span className="text-[10px] text-text-muted tabular-nums">{output.timeMs} ms</span>
                                )}
                            </div>
                            {output.stdout && (
                                <div>
                                    <div className="text-[10px] uppercase tracking-wider text-text-muted mb-1">
                                        stdout
                                    </div>
                                    <pre className="whitespace-pre-wrap break-words text-text-primary bg-ss-dark-roast rounded p-2 border hud-border m-0">
                                        {output.stdout}
                                    </pre>
                                </div>
                            )}
                            {output.stderr && (
                                <div>
                                    <div className="text-[10px] uppercase tracking-wider text-error/80 mb-1">
                                        stderr
                                    </div>
                                    <pre className="whitespace-pre-wrap break-words text-error bg-ss-dark-roast rounded p-2 border hud-border m-0">
                                        {output.stderr}
                                    </pre>
                                </div>
                            )}
                            {!output.stdout && !output.stderr && (
                                <p className="text-text-muted m-0">
                                    Finished with status {output.status}. Check Terminal for logs.
                                </p>
                            )}
                        </>
                    ) : (
                        <p className="text-text-muted leading-relaxed m-0">
                            No execution yet. Click Run to execute the active file and see results, errors and logs
                            here.
                        </p>
                    )}
                </div>
            ) : (
                <div className="flex-1 min-h-0 flex flex-col">
                    <div className="px-2 py-1.5 border-b hud-border bg-ss-dark-roast/60 flex items-center justify-between shrink-0">
                        <span className="font-mono text-[10px] text-text-muted">Live browser output</span>
                        <button
                            type="button"
                            onClick={refreshPreview}
                            className="font-mono text-[10px] text-accent-amber hover:underline cursor-pointer flex items-center gap-1"
                        >
                            <RotateCcw className="w-3 h-3" /> Refresh
                        </button>
                    </div>
                    {isWebProject || rightTab === "preview" ? (
                        <iframe
                            title="Preview"
                            sandbox="allow-scripts"
                            srcDoc={previewHtml || buildPreviewHtml()}
                            className="flex-1 w-full min-h-0 border-0 bg-white"
                        />
                    ) : null}
                </div>
            )}
        </div>
    );

    const renderTerminalPanel = () => (
        <div
            className="relative flex flex-col min-w-0 bg-bg-secondary border-t border-r hud-border overflow-hidden"
            style={{ height: termHeightPx }}
        >
            {/* Resize handle */}
            {!termCollapsed && (
                <div
                    role="separator"
                    aria-orientation="horizontal"
                    title="Drag to resize terminal"
                    onMouseDown={(e) => {
                        e.preventDefault();
                        dragRef.current = { type: "terminal", startX: e.clientX, startY: e.clientY, startVal: termPct };
                        document.body.style.cursor = "ns-resize";
                        document.body.style.userSelect = "none";
                    }}
                    className="absolute top-0 left-0 right-0 h-1.5 cursor-ns-resize hover:bg-accent-gold/30 z-10"
                />
            )}
            {/* Header */}
            <div className="h-[34px] px-3 border-b hud-border bg-ss-dark-roast/95 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                    <Terminal className="w-3.5 h-3.5 text-accent-amber shrink-0" />
                    <span className="font-mono text-[11px] font-semibold tracking-wider uppercase text-text-primary">
                        Terminal
                    </span>
                    {isRunning && (
                        <span className="font-mono text-[10px] text-accent-amber animate-pulse">running…</span>
                    )}
                    <span className="font-mono text-[10px] text-text-muted hidden md:inline">
                        ({termLines.length} lines)
                    </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                    <button
                        type="button"
                        onClick={() => setTermLines([])}
                        className="px-2 py-0.5 rounded text-[11px] font-mono text-text-secondary hover:text-text-primary hover:bg-ss-slate/70 transition-colors cursor-pointer"
                    >
                        Clear
                    </button>
                    <button
                        type="button"
                        title={termCollapsed ? "Expand terminal" : "Collapse terminal"}
                        onClick={() => {
                            setTermCollapsed((v) => !v);
                            setTimeout(() => editorRef.current?.layout(), 60);
                        }}
                        className="w-6 h-6 inline-flex items-center justify-center rounded text-text-secondary hover:text-accent-amber hover:bg-ss-slate/70 cursor-pointer"
                    >
                        {termCollapsed ? (
                            <PanelBottomOpen className="w-3.5 h-3.5" />
                        ) : (
                            <PanelBottomClose className="w-3.5 h-3.5" />
                        )}
                    </button>
                    {isMobile && (
                        <button
                            type="button"
                            title="Close terminal panel"
                            onClick={() => setMobilePanel("editor")}
                            className="w-6 h-6 inline-flex items-center justify-center rounded text-text-muted hover:text-text-primary cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Body */}
            {!termCollapsed && (
                <>
                    <div
                        ref={termScrollRef}
                        className="flex-1 min-h-0 overflow-y-auto px-3 py-2 font-mono text-[11px] leading-relaxed space-y-0.5"
                    >
                        {termLines.map((l) => (
                            <div key={l.id} className="flex items-start gap-2 break-words whitespace-pre-wrap">
                                <span className="text-text-muted shrink-0 select-none">[{l.time}]</span>
                                <span
                                    className={
                                        l.kind === "stderr"
                                            ? "text-error"
                                            : l.kind === "stdout"
                                              ? "text-accent-cream"
                                              : l.kind === "cmd"
                                                ? "text-accent-amber font-semibold"
                                                : l.kind === "input"
                                                  ? "text-text-primary"
                                                  : "text-text-secondary"
                                    }
                                >
                                    {l.text}
                                </span>
                            </div>
                        ))}
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            const v = termInput.trim();
                            setTermInput("");
                            if (!v) {
                                setStdinValue("");
                                appendTerm("info", "Cleared stdin buffer.");
                                return;
                            }
                            setStdinValue((prev) => (prev ? `${prev}\n${v}` : v));
                            appendTerm("input", `stdin ← ${v}`);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 border-t hud-border bg-ss-dark-roast shrink-0"
                    >
                        <span className="font-mono text-xs text-accent-amber shrink-0">$</span>
                        <input
                            value={termInput}
                            onChange={(e) => setTermInput(e.target.value)}
                            placeholder="Type stdin input and press Enter (used on next Run)…"
                            className="flex-1 min-w-0 bg-transparent font-mono text-[11px] text-text-primary placeholder:text-text-muted focus:outline-none"
                        />
                        {stdinValue && (
                            <span className="font-mono text-[10px] text-accent-amber shrink-0" title={stdinValue}>
                                stdin: {stdinValue.length} ch
                            </span>
                        )}
                    </form>
                </>
            )}
        </div>
    );

    // --- Top Navigation (compact) ---
    const topNav = (
        <header className="h-12 px-3 lg:px-4 border-b hud-border hud-glass flex items-center justify-between gap-3 shrink-0 relative z-40">
            <div className="flex items-center gap-3 min-w-0">
                {/* Explorer toggle for tablet/mobile */}
                {isTablet || isMobile ? (
                    <button
                        type="button"
                        title={explorerOpen ? "Collapse Explorer" : "Expand Explorer"}
                        onClick={() => {
                            if (isMobile) {
                                setMobilePanel((p) => (p === "explorer" ? "editor" : "explorer"));
                                setExplorerOpen(true);
                            } else {
                                setExplorerOpen((v) => !v);
                                setTimeout(() => editorRef.current?.layout(), 50);
                            }
                        }}
                        className="w-8 h-8 inline-flex items-center justify-center rounded bg-ss-charcoal border hud-border text-text-secondary hover:text-accent-amber cursor-pointer shrink-0"
                    >
                        {explorerOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
                    </button>
                ) : null}

                <CodeVerseLogo
                    onClick={() => {
                        onExit();
                        navigate("dashboard");
                    }}
                />

                <nav
                    aria-label="IDE Breadcrumb"
                    className="hidden md:flex items-center gap-1.5 text-xs shrink-0 min-w-0"
                >
                    <span className="text-text-muted">/</span>
                    <button
                        type="button"
                        onClick={onExit}
                        className="font-title text-xs font-semibold text-text-secondary hover:text-accent-amber transition-colors cursor-pointer whitespace-nowrap"
                    >
                        {projectMode ? "Project Hub" : "Practice Center"}
                    </button>
                    <span className="text-text-muted">›</span>
                    <span className="font-title text-xs font-semibold text-text-primary whitespace-nowrap truncate max-w-[220px]">
                        {projectMode ? project?.title : "Open IDE"}
                    </span>
                    {projectMode ? (
                        <span className="font-mono text-[10px] text-accent-amber bg-accent-gold/10 border border-accent-gold/30 rounded px-1.5 py-0.5 ml-1 shrink-0">
                            Project Workspace
                        </span>
                    ) : (
                        lang?.name && (
                            <span className="font-mono text-[10px] text-accent-amber bg-accent-gold/10 border border-accent-gold/30 rounded px-1.5 py-0.5 ml-1">
                                {lang.name}
                            </span>
                        )
                    )}
                </nav>
            </div>

            {/* Search */}
            <div ref={searchWrapRef} className="relative flex-1 max-w-sm min-w-0 hidden sm:block">
                <div className="relative flex items-center">
                    <span className="absolute left-2.5 text-text-muted pointer-events-none">
                        <Search className="w-3.5 h-3.5" />
                    </span>
                    <input
                        type="search"
                        value={searchQuery}
                        onFocus={() => setSearchFocused(true)}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setSearchFocused(true);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && searchResults[0]) openFileInTab(searchResults[0]);
                        }}
                        placeholder="Search project files…"
                        aria-label="Search project files"
                        className="w-full rounded bg-ss-dark-roast/90 border border-outline/80 pl-8 pr-3 py-1 text-xs font-body text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                    />
                </div>
                {searchFocused && searchQuery.trim() && (
                    <div className="absolute left-0 right-0 mt-1.5 rounded-xl hud-glass border hud-border p-1 shadow-2xl z-50 max-h-64 overflow-y-auto">
                        {searchResults.length === 0 ? (
                            <p className="px-3 py-2 text-center text-xs text-text-muted">
                                No files matching “{searchQuery}”
                            </p>
                        ) : (
                            searchResults.map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => openFileInTab(p)}
                                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-left hover:bg-ss-slate/60 cursor-pointer"
                                >
                                    <span className="font-mono text-xs text-text-primary truncate">
                                        {p.split("/").pop()}
                                    </span>
                                    <span className="font-mono text-[10px] text-text-muted truncate">{p}</span>
                                </button>
                            ))
                        )}
                    </div>
                )}
            </div>

            {/* Right side: Code Coins, Notifications, Profile */}
            <div className="flex items-center gap-2 shrink-0">
                <button
                    type="button"
                    onClick={askMentorWithIde}
                    aria-label={projectMode ? "Ask AI to review this project" : "Ask AI to review this code"}
                    title={projectMode ? "Ask AI to review this project" : "Ask AI to review this code"}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary hover:border-accent-gold/40 font-label text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                >
                    <Icon name="sparkles" className="w-3.5 h-3.5 text-accent-amber" />
                    <span className="hidden lg:inline">{projectMode ? "Ask AI" : "Review with AI"}</span>
                </button>
                <button
                    type="button"
                    onClick={() => {
                        onExit();
                        navigate("code-coins");
                    }}
                    aria-label="Open Code Coins wallet"
                    className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-ss-charcoal border hud-border hover:border-accent-gold/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                    <Icon name="coins" className="w-3.5 h-3.5 text-accent-amber" />
                    <span className="font-mono text-xs font-medium text-text-primary tabular-nums">
                        {user.coins.toLocaleString()}
                    </span>
                </button>

                {/* Notifications */}
                <div ref={notifRef} className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setNotifOpen((v) => !v);
                            setProfileOpen(false);
                        }}
                        aria-label="Notifications"
                        className="relative inline-flex items-center justify-center w-8 h-8 rounded bg-ss-charcoal text-text-secondary border border-outline/80 hover:bg-ss-slate hover:text-text-primary transition-colors cursor-pointer"
                    >
                        <Bell className="w-4 h-4" />
                        {unreadNotificationsCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-amber" />
                        )}
                    </button>
                    {notifOpen && (
                        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl hud-glass border hud-border shadow-2xl z-50 overflow-hidden">
                            <div className="px-4 py-2.5 border-b hud-border flex items-center justify-between">
                                <span className="font-title text-sm font-semibold text-text-primary">
                                    Notifications
                                </span>
                                {unreadNotificationsCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={markAllNotificationsRead}
                                        className="font-mono text-[11px] text-accent-amber hover:underline cursor-pointer"
                                    >
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            <div className="divide-y divide-outline/30 max-h-72 overflow-y-auto">
                                {notifications.map((n) => (
                                    <button
                                        key={n.id}
                                        type="button"
                                        onClick={() => {
                                            setNotifOpen(false);
                                            onExit();
                                            navigate(n.targetView as ViewId);
                                        }}
                                        className={`w-full text-left px-4 py-2.5 hover:bg-ss-slate/50 transition-colors cursor-pointer ${!n.read ? "bg-accent-gold/5" : ""}`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-semibold text-text-primary truncate">
                                                {n.title}
                                            </span>
                                            <span className="font-mono text-[10px] text-text-muted shrink-0">
                                                {n.time}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-text-secondary mt-0.5">{n.detail}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Profile */}
                <div ref={profileRef} className="relative">
                    <button
                        type="button"
                        onClick={() => {
                            setProfileOpen((v) => !v);
                            setNotifOpen(false);
                        }}
                        aria-label="Account menu"
                        className="inline-flex items-center gap-2 pl-1 pr-2 py-0.5 rounded bg-ss-charcoal border border-outline/80 hover:bg-ss-slate transition-colors cursor-pointer"
                    >
                        <span className="w-6 h-6 rounded bg-accent-gold text-text-on-gold font-mono text-[11px] flex items-center justify-center font-semibold shrink-0">
                            {user.initials}
                        </span>
                        <span className="hidden lg:inline font-label text-xs font-semibold text-text-primary whitespace-nowrap">
                            {user.fname}
                        </span>
                        <span className="hidden lg:inline font-label text-xs font-semibold text-text-primary whitespace-nowrap">
                            {user.lname}
                        </span>
                        <Icon name="chevron-down" className="w-3 h-3 text-text-muted shrink-0" />
                    </button>
                    {profileOpen && (
                        <div className="absolute right-0 mt-2 w-56 rounded-xl hud-glass border hud-border shadow-2xl z-50 p-1.5">
                            <div className="px-3 py-2 border-b hud-border mb-1">
                                <p className="text-xs font-semibold text-text-primary truncate">{user.fname}</p>
                                <p className="text-xs font-semibold text-text-primary truncate">{user.lname}</p>
                                <p className="font-mono text-[11px] text-accent-amber truncate">
                                    {user.handle} · Rank #{user.rank}
                                </p>
                            </div>
                            {(
                                [
                                    { id: "profile", label: "Profile", icon: "user-check" },
                                    { id: "practice-center", label: "Practice Center", icon: "code-2" },
                                    { id: "code-coins", label: "Code Coins", icon: "coins" },
                                    { id: "settings", label: "Settings", icon: "sliders-horizontal" },
                                ] as { id: ViewId; label: string; icon: string }[]
                            ).map((entry) => (
                                <button
                                    key={entry.id}
                                    type="button"
                                    onClick={() => {
                                        setProfileOpen(false);
                                        onExit();
                                        navigate(entry.id);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-ss-slate/60 transition-colors cursor-pointer"
                                >
                                    <Icon name={entry.icon} className="w-3.5 h-3.5 text-accent-amber" />
                                    <span>{entry.label}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );

    // Hidden inputs for Open File / Import Project
    const hiddenInputs = (
        <>
            <input ref={openFileInputRef} type="file" multiple className="hidden" onChange={handleLocalFilesSelected} />
            <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleImportProject}
            />
        </>
    );

    // --- Mobile layout: collapsible panels, prioritize Editor ---
    if (isMobile) {
        return (
            <div
                ref={rootRef}
                className={`fixed inset-0 z-[70] flex flex-col bg-bg-primary text-text-primary overflow-hidden ${isFullscreen ? "" : ""}`}
            >
                {topNav}
                {/* Mobile collapsible panel bar */}
                <div className="flex items-center border-b hud-border bg-ss-dark-roast shrink-0 px-1 py-1 gap-1 overflow-x-auto">
                    {[
                        ...(projectMode
                            ? [{ id: "project" as const, label: "Project", icon: <ListChecks className="w-3 h-3" /> }]
                            : []),
                        { id: "editor" as const, label: "Editor", icon: <Code2 className="w-3 h-3" /> },
                        { id: "explorer" as const, label: "Explorer", icon: <FolderTree className="w-3 h-3" /> },
                        { id: "output" as const, label: "Output", icon: <Eye className="w-3 h-3" /> },
                        { id: "terminal" as const, label: "Terminal", icon: <Terminal className="w-3 h-3" /> },
                    ].map((p) => (
                        <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                                setMobilePanel(p.id);
                                if (p.id === "explorer") setExplorerOpen(true);
                            }}
                            className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                                mobilePanel === p.id
                                    ? "bg-accent-gold text-text-on-gold"
                                    : "text-text-secondary hover:bg-ss-slate/60"
                            }`}
                        >
                            {p.icon} {p.label}
                        </button>
                    ))}
                </div>
                <div className="flex-1 min-h-0 w-full relative">
                    {mobilePanel === "project" && projectMode && renderProjectPanel()}
                    {mobilePanel === "explorer" && renderExplorerContent()}
                    {mobilePanel === "editor" && renderEditorPanel()}
                    {mobilePanel === "output" && renderOutputPanel()}
                    {mobilePanel === "terminal" && (
                        <div className="h-full flex flex-col justify-end">{renderTerminalPanel()}</div>
                    )}
                </div>
                {hiddenInputs}
            </div>
        );
    }

    // --- Tablet layout: collapsible explorer overlay, editor + output + terminal ---
    if (isTablet) {
        return (
            <div
                ref={rootRef}
                className="fixed inset-0 z-[70] flex flex-col bg-bg-primary text-text-primary overflow-hidden"
            >
                {topNav}
                <div className="flex-1 min-h-0 w-full relative flex">
                    {/* Explorer collapsible drawer on tablet */}
                    {explorerOpen && (
                        <div
                            className={`absolute left-0 top-0 bottom-0 ${projectMode ? "w-80" : "w-64"} max-w-[80vw] z-30 shadow-2xl border-r hud-border`}
                        >
                            {renderLeftPanel()}
                        </div>
                    )}
                    <div
                        className="flex-1 min-w-0 min-h-0 h-full"
                        style={{
                            display: "grid",
                            gridTemplateColumns: `${outputOpen ? 76 : 100}fr ${outputOpen ? 24 : 0}fr`,
                            gridTemplateRows: "minmax(0, 1fr) auto",
                        }}
                    >
                        <div className="min-w-0 min-h-0 h-full" style={{ gridColumn: "1", gridRow: "1" }}>
                            {renderEditorPanel()}
                        </div>
                        <div className="min-w-0 min-h-0 h-full" style={{ gridColumn: "2", gridRow: "1" }}>
                            {outputOpen ? renderOutputPanel() : <div />}
                        </div>
                        <div className="min-w-0" style={{ gridColumn: "1 / -1", gridRow: "2" }}>
                            {renderTerminalPanel()}
                        </div>
                    </div>
                </div>
                {hiddenInputs}
            </div>
        );
    }

    // --- Desktop layout: Explorer 17% / Editor 65% / Output 18%, terminal below editor + output ---
    return (
        <div
            ref={rootRef}
            className="fixed inset-0 z-[70] flex flex-col bg-bg-primary text-text-primary overflow-hidden"
        >
            {topNav}
            <div ref={workspaceBodyRef} className="flex-1 min-h-0 min-w-0 w-full relative">
                <div ref={workspaceRef} className="w-full h-full" style={desktopBodyGridStyle}>
                    {/* Explorer — column 1, spans full height on left */}
                    <div
                        className="min-w-0 min-h-0 h-full relative overflow-hidden"
                        style={{ gridColumn: "1", gridRow: "1 / -1", visibility: explorerOpen ? "visible" : "hidden" }}
                    >
                        {explorerOpen && renderLeftPanel()}
                        {/* Explorer resize handle */}
                        {explorerOpen && (
                            <div
                                role="separator"
                                aria-orientation="vertical"
                                title="Drag to resize Explorer"
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    dragRef.current = {
                                        type: "explorer",
                                        startX: e.clientX,
                                        startY: e.clientY,
                                        startVal: explorerPct,
                                    };
                                    document.body.style.cursor = "col-resize";
                                    document.body.style.userSelect = "none";
                                }}
                                className="absolute top-0 right-0 bottom-0 w-1.5 cursor-col-resize hover:bg-accent-gold/40 z-20"
                            />
                        )}
                    </div>

                    {/* Central Editor — column 2, row 1 */}
                    <div className="min-w-0 min-h-0 h-full relative">
                        {renderEditorPanel()}
                        {/* Output resize handle sits on right edge of editor */}
                        {outputOpen && (
                            <div
                                role="separator"
                                aria-orientation="vertical"
                                title="Drag to resize Output panel"
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    dragRef.current = {
                                        type: "output",
                                        startX: e.clientX,
                                        startY: e.clientY,
                                        startVal: outputPct,
                                    };
                                    document.body.style.cursor = "col-resize";
                                    document.body.style.userSelect = "none";
                                }}
                                className="absolute top-0 right-0 bottom-0 w-1.5 cursor-col-resize hover:bg-accent-gold/40 z-20"
                            />
                        )}
                    </div>

                    {/* Output / Preview — column 3, row 1 */}
                    <div
                        className="min-w-0 min-h-0 h-full"
                        style={{ gridColumn: "3", gridRow: "1", visibility: outputOpen ? "visible" : "hidden" }}
                    >
                        {outputOpen && renderOutputPanel()}
                    </div>

                    {/* Terminal — spans columns 2 & 3 (underneath central editor and right-side panel) */}
                    <div className="min-w-0" style={{ gridColumn: "2 / 4", gridRow: "2" }}>
                        {renderTerminalPanel()}
                    </div>
                </div>

                {/* Floating buttons to reopen hidden panels */}
                {(!explorerOpen || !outputOpen) && (
                    <div className="absolute top-12 right-3 z-30 flex flex-col gap-1.5 items-end pointer-events-none">
                        {!explorerOpen && (
                            <button
                                type="button"
                                onClick={() => {
                                    setExplorerOpen(true);
                                    setTimeout(() => editorRef.current?.layout(), 50);
                                }}
                                className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-ss-charcoal border hud-border text-[11px] font-mono text-text-primary hover:text-accent-amber cursor-pointer"
                            >
                                <ChevronsLeft className="w-3 h-3 text-accent-amber" /> Explorer
                            </button>
                        )}
                        {!outputOpen && (
                            <button
                                type="button"
                                onClick={() => {
                                    setOutputOpen(true);
                                    setTimeout(() => editorRef.current?.layout(), 50);
                                }}
                                className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-ss-charcoal border hud-border text-[11px] font-mono text-text-primary hover:text-accent-amber cursor-pointer"
                            >
                                Output <Eye className="w-3 h-3 text-accent-amber" />
                            </button>
                        )}
                    </div>
                )}
            </div>
            {hiddenInputs}
        </div>
    );
};
