import React, { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { TechLogos } from "../components/TechLogo";
import { useCodeVerse } from "../context/CodeVerseContext";
import Editor from "@monaco-editor/react";
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import { setupMonacoEnvironment } from "../lib/monacoEnvironment";
setupMonacoEnvironment();
loader.config({ monaco });
import { runCode } from "../lib/execution";
import { getCurriculum } from "../data/curriculum";
import { OpenIDEWorkspace } from "../components/OpenIDEWorkspace";

// --- Top-level Hooks (same order on every render) ---
type Lang = { key: string; name: string; desc: string; logo: string; count: number };

const LANGUAGES: Lang[] = [
    { key: "c", name: "C", desc: "Systems-level programming with manual memory control.", logo: "c", count: 40 },
    { key: "cpp", name: "C++", desc: "Performance-critical apps, OOP and STL.", logo: "c-plus", count: 55 },
    { key: "python", name: "Python", desc: "Readable, versatile, great for beginners.", logo: "python", count: 80 },
    { key: "java", name: "Java", desc: "Enterprise, OOP and JVM ecosystem.", logo: "java", count: 60 },
    { key: "javascript", name: "JavaScript", desc: "The language of the web.", logo: "javascript", count: 70 },
    { key: "typescript", name: "TypeScript", desc: "Typed superset of JavaScript.", logo: "typescript", count: 50 },
    { key: "html", name: "HTML", desc: "Structure of web pages.", logo: "html", count: 25 },
    { key: "css", name: "CSS", desc: "Styling and layout for the web.", logo: "css", count: 30 },
    { key: "react", name: "React", desc: "Component-based UI library.", logo: "react", count: 45 },
    { key: "tailwind", name: "Tailwind CSS", desc: "Utility-first CSS framework.", logo: "tailwind", count: 30 },
    { key: "rust", name: "Rust", desc: "Memory safety without GC.", logo: "rust", count: 40 },
    { key: "go", name: "Go", desc: "Simple, concurrent, compiled.", logo: "go", count: 35 },
    { key: "swift", name: "Swift", desc: "Apple platforms development.", logo: "swift", count: 30 },
    { key: "kotlin", name: "Kotlin", desc: "Modern JVM and Android language.", logo: "kotlin", count: 35 },
    { key: "ruby", name: "Ruby", desc: "Elegant, dynamic scripting.", logo: "ruby", count: 30 },
    { key: "mysql", name: "my SQL", desc: "Relational database queries.", logo: "sql", count: 25 },
    { key: "postgresql", name: "Postgre SQL", desc: "Advanced open-source database.", logo: "sql", count: 25 },
];

const TAILWIND_PRACTICE_STARTER = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
  <div class="rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-xl max-w-sm">
    <h1 class="text-2xl font-bold text-sky-400">Hello, Tailwind CSS!</h1>
    <p class="mt-2 text-sm text-slate-300">Edit utility classes and click Run to build your UI.</p>
    <button class="mt-4 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400">Get started</button>
  </div>
</body>
</html>`;

function monacoLangForPractice(key?: string): string {
    switch (key) {
        case "tailwind":
        case "html":
            return "html";
        case "css":
            return "css";
        case "python":
            return "python";
        case "cpp":
            return "cpp";
        case "c":
            return "c";
        case "java":
            return "java";
        case "typescript":
            return "typescript";
        case "rust":
            return "rust";
        case "go":
            return "go";
        case "ruby":
            return "ruby";
        case "swift":
            return "swift";
        case "kotlin":
            return "kotlin";
        case "sql":
        case "mysql":
        case "postgresql":
            return "sql";
        default:
            return "javascript";
    }
}

export const PracticeCenterPage: React.FC = () => {
    // 1. mode — always present
    const [mode, setMode] = useState<"languages" | "experience" | "ide">("languages");
    // 2. selectedLang
    const [selectedLang, setSelectedLang] = useState<Lang | null>(null);
    // 3. practiceType — 'open' for free coding, 'practice' for structured exercises
    const [practiceType, setPracticeType] = useState<"open" | "practice">("open");
    // 4. code
    const [code, setCode] = useState("");
    // 5. hintLevel
    const [hintLevel, setHintLevel] = useState(0);
    // 6. showSolution
    const [showSolution, setShowSolution] = useState(false);
    // 7. output
    const [output, setOutput] = useState("");
    // 8. showHintPopup
    const [showHintPopup, setShowHintPopup] = useState(false);
    // 9. showSolutionPopup
    const [showSolutionPopup, setShowSolutionPopup] = useState(false);
    // 10. mobilePanel — 'question' or 'editor' on mobile stacked view
    const [mobilePanel, setMobilePanel] = useState<"question" | "editor">("editor");
    // 11. resultsCollapsed — execution results panel collapse state
    const [resultsCollapsed, setResultsCollapsed] = useState(false);
    // 12. fullscreen — IDE fullscreen state
    const [fullscreen, setFullscreen] = useState(false);
    // 13. ideRef — IDE card element for native fullscreen
    const ideRef = useRef<HTMLDivElement>(null);

    // useEffect always at hook position 14 — guarded inside so it's a no-op for non-ide modes
    useEffect(() => {
        const handleResize = () => {
            if (monaco) setTimeout(() => monaco.editor.getEditors().forEach((ed) => ed.layout()), 100);
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // --- RESOLVE problem / curriculum per-render (no hooks, just vars) ---
    const ctx = useCodeVerse();
    const ideProblem =
        mode === "ide" && selectedLang
            ? (ctx.problems.find((p) => p.id === ctx.activeProblemId) ?? ctx.problems[0])
            : null;
    const ideCurriculum = selectedLang ? getCurriculum(selectedLang.key) : null;

    // =============================
    // MODE: LANGUAGES
    // =============================
    if (mode === "languages") {
        return (
            <div className="flex flex-col gap-5">
                <header className="flex flex-col gap-1">
                    <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                        <span className="font-display text-3xl font-bold  tracking-wider text-primary">Practice</span>
                        {""} Center
                    </h1>
                    <h1 className="font-headline text-2xl font-semibold text-text-primary"> </h1>
                    <p className="text-sm text-text-secondary">Choose a language to start practicing.</p>
                </header>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {LANGUAGES.map((l) => {
                        const Logo = TechLogos[l.logo];
                        return (
                            <button
                                key={l.key}
                                onClick={() => {
                                    setSelectedLang(l);
                                    setCode(l.key === "tailwind" ? TAILWIND_PRACTICE_STARTER : "");
                                    setOutput("");
                                    setMode("experience");
                                }}
                                className="hud-card rounded-2xl border p-5 flex flex-col gap-3 text-left hover:border-primary/40 transition-colors cursor-pointer"
                            >
                                <div className="w-10 h-10">{Logo && <Logo className="w-10 h-10" />}</div>
                                <div>
                                    <h3 className="font-title text-sm font-semibold text-text-primary">{l.name}</h3>
                                    <p className="text-xs text-text-muted mt-1">{l.desc}</p>
                                </div>
                                <div className="flex items-center justify-between text-xs text-text-secondary mt-auto">
                                    <span>{l.count} exercises</span>
                                    <span>0% done</span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    // =============================
    // MODE: EXPERIENCE
    // =============================
    if (mode === "experience" && selectedLang) {
        const Logo = TechLogos[selectedLang.logo];
        return (
            <div className="flex flex-col gap-5">
                <button
                    onClick={() => setMode("languages")}
                    className="self-start text-sm text-text-secondary hover:text-text-primary"
                >
                    ← Back
                </button>
                <header className="flex items-center gap-3">
                    <div className="w-10 h-10">{Logo && <Logo className="w-10 h-10" />}</div>
                    <div>
                        <h1 className="font-headline text-2xl font-semibold text-text-primary">{selectedLang.name}</h1>
                        <p className="text-sm text-text-secondary">Choose how you want to practice.</p>
                    </div>
                </header>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                        onClick={() => {
                            setPracticeType("open");
                            setMode("ide");
                        }}
                        className="hud-card rounded-2xl border p-6 text-left hover:border-primary/40 transition-colors cursor-pointer"
                    >
                        <Icon name="terminal" className="w-6 h-6 text-accent-amber mb-3" />
                        <h3 className="font-title text-lg font-semibold text-text-primary mb-1">Open IDE</h3>
                        <p className="text-sm text-text-secondary">
                            Write, experiment and execute your own code without predefined exercises.
                        </p>
                    </button>
                    <button
                        onClick={() => {
                            setPracticeType("practice");
                            setMode("ide");
                        }}
                        className="hud-card rounded-2xl border p-6 text-left hover:border-primary/40 transition-colors cursor-pointer"
                    >
                        <Icon name="book-open" className="w-6 h-6 text-accent-amber mb-3" />
                        <h3 className="font-title text-lg font-semibold text-text-primary mb-1">Learn & Practice</h3>
                        <p className="text-sm text-text-secondary">
                            Learn through structured exercises and hands-on coding.
                        </p>
                    </button>
                </div>
            </div>
        );
    }

    // =============================
    // MODE: IDE
    // =============================
    if (mode === "ide") {
        // Open IDE uses the dedicated full-screen IDE workspace layout.
        // Learn & Practice (practiceType === 'practice') keeps its existing 35/65 layout below.
        if (practiceType === "open") {
            return (
                <OpenIDEWorkspace
                    lang={selectedLang}
                    initialCode={code}
                    onCodeChange={setCode}
                    onExit={() => setMode("experience")}
                />
            );
        }

        const isMobile = window.innerWidth < 768;
        const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;

        const isPractice = practiceType === "practice";
        const problem = isPractice && ideProblem ? ideProblem : null;

        const handleRun = async () => {
            if (!selectedLang) return;
            const r = await runCode(selectedLang.key, code, "");
            setOutput(r.stderr || r.stdout || r.status || "");
        };

        const handleReset = () => {
            setCode(isPractice && problem ? problem.starterCode : "");
            setOutput("");
        };

        const toggleFullscreen = () => {
            if (fullscreen) {
                document.exitFullscreen?.();
            } else if (ideRef.current) {
                ideRef.current.requestFullscreen?.();
            }
        };

        return (
            <div className="flex flex-col gap-4 min-h-screen w-full max-w-none">
                <div className="flex items-center justify-between w-full max-w-none">
                    <button
                        onClick={() => setMode("experience")}
                        className="self-start text-sm text-text-secondary hover:text-text-primary"
                    >
                        ← Back
                    </button>
                    <h1 className="font-headline text-xl font-semibold text-text-primary">
                        {isPractice ? "Learn & Practice" : "Open IDE"} — {selectedLang?.name}
                    </h1>
                </div>

                {/* Two-column workspace — full-width 35/65 grid via .learn-practice-workspace.
          Parents (Layout <main>, page root) are width:100% with no max-width. */}
                <div className="learn-practice-workspace">
                    {/* LEFT: Question Panel */}
                    {isPractice ? (
                        <aside className="relative order-2 lg:order-1 md:order-1 lg:col-span-1">
                            <div className="hud-card rounded-2xl border hud-border overflow-hidden flex flex-col h-full min-w-0">
                                <div className="p-4 border-b hud-border bg-ss-dark-roast/90 flex items-center gap-1.5 shrink-0">
                                    <div className="flex items-center gap-2">
                                        <Icon name="file-code-2" className="w-4 h-4 text-accent-amber shrink-0" />
                                        <span className="font-mono text-xs font-medium text-text-primary truncate">
                                            {problem?.title}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-4 space-y-3 text-sm text-text-secondary overflow-y-auto flex-1 min-h-0">
                                    <p className="font-semibold text-text-primary">{problem?.stack}</p>
                                    <p className="text-[12px] font-mono text-accent-amber">{problem?.difficulty}</p>
                                    <p className="font-medium text-text-primary mb-1">Problem Description</p>
                                    <p className="leading-relaxed text-[12px] text-text-secondary break-words">
                                        {problem?.prompt}
                                    </p>
                                    <div className="mt-3 pt-3 border-t hud-border border-accent-gold/20">
                                        <p className="text-xs font-mono text-accent-amber mb-1">Input Format</p>
                                        <p className="text-[11px] leading-relaxed text-text-secondary break-words">
                                            {problem?.prompt}
                                        </p>
                                        <p className="text-xs font-mono text-accent-amber mt-2 mb-1">Output Format</p>
                                        <p className="text-[11px] leading-relaxed text-text-secondary break-words">
                                            {problem?.prompt}
                                        </p>
                                        <p className="text-xs font-mono text-accent-amber mt-2">Example Input</p>
                                        <p className="text-[11px] leading-relaxed text-accent-cream break-words">
                                            {problem?.prompt}
                                        </p>
                                        <p className="text-xs font-mono text-accent-amber mt-2">Expected Output</p>
                                        <p className="text-[11px] leading-relaxed text-accent-cream break-words">
                                            {problem?.prompt}
                                        </p>
                                        <p className="text-xs font-mono text-accent-amber mt-2">Constraints</p>
                                        <p className="text-[11px] leading-relaxed text-text-secondary break-words">
                                            {problem?.prompt}
                                        </p>
                                    </div>
                                </div>

                                <div className="p-4 border-t hud-border bg-ss-charcoal/80 flex justify-between shrink-0 gap-2">
                                    <button className="flex-1 text-xs font-mono text-accent-amber py-2 rounded hover:bg-accent-gold/10">
                                        Prev
                                    </button>
                                    <button className="flex-1 text-xs font-mono text-accent-amber py-2 rounded hover:bg-accent-gold/10">
                                        Next
                                    </button>
                                </div>
                            </div>
                        </aside>
                    ) : null}

                    {/* RIGHT: Large Monaco Editor — fills the full 65% grid column.
            `main` is a grid item (stretches full width/height); the inner
            card is w:full so Monaco + terminal span the entire panel width. */}
                    <main
                        ref={ideRef}
                        className={`relative order-1 order-last lg:order-2 md:order-2 lg:col-span-1 h-full min-w-0 w-full ${fullscreen ? "fixed inset-0 z-[60] bg-ss-dark-roast" : ""}`}
                    >
                        <div className="hud-card rounded-2xl border hud-border flex flex-col overflow-hidden h-full min-h-0 w-full">
                            {/* Compact IDE Toolbar (inside right panel, above editor) */}
                            <div className="p-3 border-b hud-border bg-ss-dark-roast/90 flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                    onClick={handleRun}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-gold text-text-on-gold text-xs font-semibold border border-outline transition-colors hover:bg-accent-amber whitespace-nowrap"
                                >
                                    <Icon name="play" className="w-3 h-3 text-text-on-gold" strokeWidth={2} /> Run
                                </button>
                                <button
                                    onClick={() => {
                                        const isDebug = isPractice;
                                        ctx.launchMentor({
                                            prompt: isDebug
                                                ? `Debug my current ${selectedLang?.name ?? ""} code. Find each error, explain why it happens, and show the corrected code.`
                                                : `Review my current ${selectedLang?.name ?? ""} code for bugs, edge cases, performance and security, then show the improved version.`,
                                            mode: isDebug ? "debug" : "review",
                                            action: isDebug ? "debug" : "review",
                                            autoSend: true,
                                            context: {
                                                kind: isDebug ? "debug" : "review",
                                                ide: {
                                                    problemId: problem?.id ?? `practice-${selectedLang?.key ?? "code"}`,
                                                    title: problem?.title ?? `${selectedLang?.name ?? "Practice"} IDE`,
                                                    fileName: problem?.fileName ?? `main.${selectedLang?.key ?? "js"}`,
                                                    stack: selectedLang?.name ?? problem?.stack ?? "",
                                                    code,
                                                    output: output || undefined,
                                                    testResults: problem?.defaultTests?.map((t: any) => ({
                                                        name: t.name,
                                                        status: t.status,
                                                        detail: t.detail,
                                                    })),
                                                },
                                            },
                                        });
                                    }}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ss-charcoal text-text-primary border border-outline text-xs font-semibold transition-colors hover:bg-ss-slate whitespace-nowrap"
                                >
                                    <Icon name="sparkles" className="w-3 h-3 text-accent-amber" strokeWidth={2} />{" "}
                                    {isPractice ? "Debug with AI" : "Review with AI"}
                                </button>
                                <button
                                    onClick={handleReset}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ss-charcoal text-text-primary border border-outline text-xs font-semibold transition-colors hover:bg-ss-slate whitespace-nowrap"
                                >
                                    <Icon name="sync" className="w-3 h-3" strokeWidth={2} /> Reset
                                </button>
                                {isPractice && (
                                    <button
                                        onClick={() => setShowHintPopup(true)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ss-charcoal text-text-primary border border-outline text-xs font-semibold transition-colors hover:bg-ss-slate whitespace-nowrap"
                                    >
                                        <Icon
                                            name="help-circle"
                                            className="w-3 h-3 text-accent-amber"
                                            strokeWidth={2}
                                        />{" "}
                                        Hint
                                    </button>
                                )}
                                {isPractice && (
                                    <button
                                        onClick={() => setShowSolutionPopup(true)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ss-charcoal text-text-primary border border-outline text-xs font-semibold transition-colors hover:bg-ss-slate whitespace-nowrap"
                                    >
                                        <Icon name="check-circle-2" className="w-3 h-3" strokeWidth={2} /> Solution
                                    </button>
                                )}
                                <button
                                    onClick={toggleFullscreen}
                                    className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ss-charcoal text-text-primary border border-outline text-xs font-semibold transition-colors hover:bg-ss-slate whitespace-nowrap"
                                >
                                    <Icon
                                        name={fullscreen ? "x" : "external-link"}
                                        className="w-3 h-3"
                                        strokeWidth={2}
                                    />
                                    {fullscreen ? "Exit" : "Fullscreen"}
                                </button>
                            </div>

                            {/* Monaco editor fills available width and height */}
                            <Editor
                                height="100%"
                                defaultLanguage={monacoLangForPractice(selectedLang?.key)}
                                language={monacoLangForPractice(selectedLang?.key)}
                                theme="vs-dark"
                                value={code}
                                onChange={(v) => setCode(v ?? "")}
                                onMount={(editor) => {
                                    editor.focus();
                                }}
                                options={{
                                    fontSize: 13,
                                    minimap: { enabled: true },
                                    contextmenu: true,
                                    automaticLayout: true,
                                    roundedSelection: true,
                                }}
                                className="flex-1 w-full min-h-0"
                                loading={<div className="p-4 text-text-muted text-sm">Loading editor…</div>}
                            />

                            {/* Collapsible Execution Results */}
                            <div
                                className={`border-t hud-border bg-ss-dark-roast/80 shrink-0 ${resultsCollapsed ? "hidden" : ""}`}
                            >
                                <div className="flex items-center justify-between px-3 py-2 text-xs font-mono text-text-secondary shrink-0">
                                    <span>Test Runner</span>
                                    <button
                                        onClick={() => setResultsCollapsed((v) => !v)}
                                        className={`text-accent-amber hover:underline transition-colors`}
                                    >
                                        {resultsCollapsed ? "Expand" : "Collapse"}
                                    </button>
                                </div>
                                <div className="p-3 text-[10px] text-text-secondary">
                                    <div className="text-text-muted mb-1">$ output</div>
                                    <div>{output || "No execution yet. Click Run to execute."}</div>
                                    <div className="mt-2">
                                        {isPractice &&
                                            problem?.defaultTests.map((tc: any) => (
                                                <div key={tc.id} className="mb-1 flex justify-between">
                                                    <span>{tc.name}</span>
                                                    <span
                                                        className={
                                                            tc.status === "PASS"
                                                                ? "text-success"
                                                                : tc.status === "FAIL"
                                                                  ? "text-error"
                                                                  : "text-accent-amber"
                                                        }
                                                    >
                                                        {tc.status}
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>

                {/* Floating Hint Popup */}
                {isPractice && showHintPopup && (
                    <div
                        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => setShowHintPopup(false)}
                    >
                        <div
                            className="bg-ss-charcoal rounded-2xl border hud-border p-6 max-w-sm w-full mx-8 text-left animate-in fade-in-0"
                            role="dialog"
                            aria-modal="true"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-title text-lg font-semibold text-text-primary">Hints</h3>
                                <button
                                    onClick={() => setShowHintPopup(false)}
                                    className="text-accent-amber hover:underline"
                                >
                                    Close
                                </button>
                            </div>
                            {isPractice &&
                                problem?.hints.map((h: any, i: number) => (
                                    <div key={i} className="mb-3">
                                        <p className="font-medium text-accent-amber mb-1">Hint {i + 1}</p>
                                        <p className="text-[12px] text-text-secondary leading-relaxed">{h.body}</p>
                                    </div>
                                ))}
                            <div className="mt-4 pt-4 border-t hud-border border-accent-gold/20">
                                <button
                                    onClick={() => setShowHintPopup(false)}
                                    className="w-full py-2 rounded-lg bg-accent-gold text-text-on-gold text-sm font-semibold"
                                >
                                    Got it — close hints
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Floating Solution Popup */}
                {isPractice && showSolutionPopup && (
                    <div
                        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={() => setShowSolutionPopup(false)}
                    >
                        <div
                            className="bg-ss-charcoal rounded-2xl border hud-border p-6 max-w-lg w-full mx-4 text-left animate-in fade-in-0"
                            role="dialog"
                            aria-modal="true"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-title text-lg font-semibold text-text-primary">Solution</h3>
                                <button
                                    onClick={() => setShowSolutionPopup(false)}
                                    className="text-accent-amber hover:underline"
                                >
                                    Close
                                </button>
                            </div>
                            <div className="h-64 rounded-xl bg-ss-dark-roast border hud-border p-4 overflow-auto text-xs font-mono text-accent-cream whitespace-pre-wrap mb-3">
                                {isPractice && problem?.starterCode}
                            </div>
                            <p className="text-[11px] text-text-muted mt-3">{isPractice ? problem?.prompt : ""}</p>
                            <div className="mt-4 pt-4 border-t hud-border border-accent-gold/20">
                                <button
                                    onClick={() => setShowSolutionPopup(false)}
                                    className="w-full py-2 rounded-lg bg-accent-gold text-text-on-gold text-sm font-semibold"
                                >
                                    Copy & close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Fallback
    return null;
};
