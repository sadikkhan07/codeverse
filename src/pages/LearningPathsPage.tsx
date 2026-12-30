import React, { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";
import {
    LEARNING_PATH_BY_ID,
    LEARNING_PATH_DEFS,
    PATH_CATEGORIES,
    getPathProgress,
    getPathStats,
    lessonKey,
} from "../data/learningPaths";
import { LearningPathCard } from "../components/learning-paths/LearningPathCard";
import { LearningPathDetail } from "../components/learning-paths/LearningPathDetail";
import { ModuleView } from "../components/learning-paths/ModuleView";
import { PathIllustration, pathTechLabel } from "../components/learning-paths/PathIllustration";
import type { LearningPathCategory, LearningPathDef } from "../types/codeverse";

type SortMode = "recommended" | "az" | "duration-asc" | "duration-desc" | "level-asc";
type MyTab = "progress" | "completed" | "saved";

type PathView =
    | { kind: "browse" }
    | { kind: "detail"; pathId: string }
    | {
          kind: "module";
          pathId: string;
          moduleId: string;
          lessonKey?: string | null;
          assessment?: boolean;
      };

const SORT_LABELS: Record<SortMode, string> = {
    recommended: "Recommended",
    az: "Title A–Z",
    "duration-asc": "Shortest duration",
    "duration-desc": "Longest duration",
    "level-asc": "Beginner first",
};

const LEVEL_ORDER: Record<LearningPathDef["difficulty"], number> = {
    Beginner: 0,
    Intermediate: 1,
    Advanced: 2,
};

const MY_TABS: Array<{ id: MyTab; label: string; icon: string }> = [
    { id: "progress", label: "In Progress", icon: "play" },
    { id: "completed", label: "Completed", icon: "award" },
    { id: "saved", label: "Saved", icon: "bookmark" },
];

export const LearningPathsPage: React.FC = () => {
    const { learningPathProgress, openLearningPathId, clearOpenLearningPath, toggleLearningPathSaved } = useCodeVerse();

    const [view, setView] = useState<PathView>({ kind: "browse" });
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState<"All Paths" | LearningPathCategory>("All Paths");
    const [sort, setSort] = useState<SortMode>("recommended");
    const [myTab, setMyTab] = useState<MyTab>("progress");
    const [featuredPathId, setFeaturedPathId] = useState<string | null>(null);
    const exploreRef = useRef<HTMLDivElement>(null);

    const goBrowse = () => {
        setView({ kind: "browse" });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const goDetail = (pathId: string) => {
        if (!LEARNING_PATH_BY_ID[pathId]) return;
        setView({ kind: "detail", pathId });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const scrollToExplore = () => {
        exploreRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    // Deep link from global Layout search.
    useEffect(() => {
        if (openLearningPathId && LEARNING_PATH_BY_ID[openLearningPathId]) {
            setView({ kind: "detail", pathId: openLearningPathId });
            clearOpenLearningPath();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }, [openLearningPathId, clearOpenLearningPath]);

    const progressOf = (pathId: string) => getPathProgress(learningPathProgress, pathId);

    const inProgressPaths = useMemo(
        () =>
            LEARNING_PATH_DEFS.filter((p) => {
                const prog = getPathProgress(learningPathProgress, p.id);
                if (!prog.enrolled) return false;
                return !getPathStats(p, prog).isComplete;
            }).sort((a, b) => {
                const pa = getPathStats(a, getPathProgress(learningPathProgress, a.id));
                const pb = getPathStats(b, getPathProgress(learningPathProgress, b.id));
                return pb.pct - pa.pct;
            }),
        [learningPathProgress],
    );

    const completedPaths = useMemo(
        () =>
            LEARNING_PATH_DEFS.filter((p) => {
                const prog = getPathProgress(learningPathProgress, p.id);
                return getPathStats(p, prog).isComplete;
            }),
        [learningPathProgress],
    );

    const savedPaths = useMemo(
        () => LEARNING_PATH_DEFS.filter((p) => getPathProgress(learningPathProgress, p.id).saved),
        [learningPathProgress],
    );

    const categoryCounts = useMemo(() => {
        const counts: Record<string, number> = { "All Paths": LEARNING_PATH_DEFS.length };
        LEARNING_PATH_DEFS.forEach((p) => {
            counts[p.category] = (counts[p.category] ?? 0) + 1;
        });
        return counts;
    }, []);

    const filteredPaths = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = LEARNING_PATH_DEFS.filter((p) => {
            if (category !== "All Paths" && p.category !== category) return false;
            if (!q) return true;
            const haystack = [
                p.title,
                p.description,
                p.category,
                p.difficulty,
                ...p.technologies.map(pathTechLabel),
                ...p.skills,
            ]
                .join(" ")
                .toLowerCase();
            return haystack.includes(q);
        });

        const sorted = [...list];
        switch (sort) {
            case "az":
                sorted.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case "duration-asc":
                sorted.sort((a, b) => a.durationHours - b.durationHours);
                break;
            case "duration-desc":
                sorted.sort((a, b) => b.durationHours - a.durationHours);
                break;
            case "level-asc":
                sorted.sort(
                    (a, b) => LEVEL_ORDER[a.difficulty] - LEVEL_ORDER[b.difficulty] || a.title.localeCompare(b.title),
                );
                break;
            default:
                break;
        }
        return sorted;
    }, [category, query, sort]);

    const myPaths = useMemo(() => {
        if (myTab === "progress") return inProgressPaths;
        if (myTab === "completed") return completedPaths;
        return savedPaths;
    }, [myTab, inProgressPaths, completedPaths, savedPaths]);

    /* ---------------- Module view ---------------- */
    if (view.kind === "module") {
        const path = LEARNING_PATH_BY_ID[view.pathId];
        const moduleIndex = path?.modules.findIndex((m) => m.id === view.moduleId) ?? -1;
        const moduleDef = moduleIndex >= 0 ? path.modules[moduleIndex] : null;
        if (!path || !moduleDef) {
            return (
                <div className="hud-card rounded-2xl border p-6">
                    <p className="font-body text-sm text-text-secondary">This module could not be found.</p>
                    <button
                        type="button"
                        onClick={goBrowse}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-sm font-semibold cursor-pointer hover:bg-accent-amber"
                    >
                        <Icon name="arrow-left" className="w-4 h-4" /> Back to learning paths
                    </button>
                </div>
            );
        }
        return (
            <ModuleView
                key={`${path.id}-${moduleDef.id}-${view.lessonKey ?? "start"}`}
                path={path}
                module={moduleDef}
                moduleIndex={moduleIndex}
                initialLessonKey={view.lessonKey}
                initialAssessment={view.assessment}
                onBackToPath={() => goDetail(path.id)}
            />
        );
    }

    /* ---------------- Detail view ---------------- */
    if (view.kind === "detail") {
        const path = LEARNING_PATH_BY_ID[view.pathId];
        if (!path) {
            return (
                <div className="hud-card rounded-2xl border p-6">
                    <p className="font-body text-sm text-text-secondary">This learning path could not be found.</p>
                    <button
                        type="button"
                        onClick={goBrowse}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-sm font-semibold cursor-pointer hover:bg-accent-amber"
                    >
                        <Icon name="arrow-left" className="w-4 h-4" /> Back to learning paths
                    </button>
                </div>
            );
        }
        return (
            <LearningPathDetail
                path={path}
                onBack={goBrowse}
                onOpenModule={(moduleId, opts) => {
                    setView({
                        kind: "module",
                        pathId: path.id,
                        moduleId,
                        lessonKey: opts?.lessonKey ?? undefined,
                        assessment: opts?.assessment,
                    });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                }}
            />
        );
    }

    /* ---------------- Browse view ---------------- */
    const featured =
        (featuredPathId ? inProgressPaths.find((p) => p.id === featuredPathId) : null) ?? inProgressPaths[0] ?? null;

    const continuePath = (path: LearningPathDef) => {
        const prog = progressOf(path.id);
        const stats = getPathStats(path, prog);
        const moduleDef = path.modules.find((m) => m.id === stats.resumeModuleId) ?? path.modules[0];
        if (!moduleDef) return;
        setView({
            kind: "module",
            pathId: path.id,
            moduleId: moduleDef.id,
            lessonKey: stats.resumeLessonKey ?? lessonKey(moduleDef.id, moduleDef.courseId, moduleDef.lessonNumbers[0]),
            assessment: stats.resumeLessonNumber === null,
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const featuredStats = featured ? getPathStats(featured, progressOf(featured.id)) : null;
    const featuredModule =
        featured && featuredStats
            ? (featured.modules.find((m) => m.id === featuredStats.resumeModuleId) ??
              featured.modules[featuredStats.currentModuleIndex])
            : null;

    return (
        <div className="flex flex-col gap-7">
            {/* Header */}
            <section className="hud-card rounded-2xl border p-6 lg:p-7 flex flex-col gap-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex flex-col gap-1.5 max-w-2xl">
                        <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                            <span className="font-display text-3xl font-bold  tracking-wider text-primary">
                                Learning
                            </span>
                            {""} Paths
                        </h1>

                        <p className="font-body text-sm text-text-secondary leading-relaxed">
                            Follow structured roadmaps and master development skills.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 shrink-0">
                        <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
                            <span className="font-mono text-[11px] font-semibold text-text-muted block">PATHS</span>
                            <span className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
                                {LEARNING_PATH_DEFS.length}
                            </span>
                        </div>
                        <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
                            <span className="font-mono text-[11px] font-semibold text-text-muted block">ACTIVE</span>
                            <span className="font-headline text-2xl font-semibold text-highlight tabular-nums">
                                {inProgressPaths.length}
                            </span>
                        </div>
                        <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
                            <span className="font-mono text-[11px] font-semibold text-text-muted block">DONE</span>
                            <span className="font-headline text-2xl font-semibold text-success tabular-nums">
                                {completedPaths.length}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Search + Sort */}
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <div className="relative flex-1 min-w-0">
                        <label htmlFor="path-search" className="sr-only">
                            Search learning paths
                        </label>
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none flex items-center">
                            <Icon name="search" className="w-4 h-4" />
                        </span>
                        <input
                            id="path-search"
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search learning paths, skills, technologies…"
                            className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-ss-dark-roast/80 border hud-border text-sm font-body text-text-primary placeholder:text-text-muted outline-none focus:border-primary/50"
                        />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <label htmlFor="path-sort" className="sr-only">
                            Sort learning paths
                        </label>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-text-muted tracking-wider">
                            <Icon name="arrow-up-down" className="w-3.5 h-3.5" />
                            SORT
                        </span>
                        <select
                            id="path-sort"
                            value={sort}
                            onChange={(e) => setSort(e.target.value as SortMode)}
                            className="px-3 py-2.5 rounded-lg bg-ss-dark-roast/80 border hud-border font-label text-xs font-semibold text-text-primary outline-none focus:border-primary/50 cursor-pointer"
                        >
                            {(Object.keys(SORT_LABELS) as SortMode[]).map((mode) => (
                                <option key={mode} value={mode} className="bg-ss-dark-roast text-text-primary">
                                    {SORT_LABELS[mode]}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Horizontal category filters */}
                <div
                    className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
                    role="tablist"
                    aria-label="Learning path categories"
                >
                    {PATH_CATEGORIES.map((cat) => {
                        const active = category === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setCategory(cat)}
                                className={`px-3.5 py-2 rounded-lg font-label text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
                                    active
                                        ? "bg-primary text-on-primary border-primary"
                                        : "bg-ss-charcoal/80 text-text-secondary hud-border hover:text-text-primary hover:border-primary/40"
                                }`}
                            >
                                <span>{cat}</span>
                                <span
                                    className={`font-mono text-[10px] tabular-nums ${
                                        active ? "text-on-primary/75" : "text-text-muted"
                                    }`}
                                >
                                    {categoryCounts[cat] ?? 0}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Continue Learning */}
            <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                        <span className="font-mono text-[11px] font-semibold text-primary tracking-wider">
                            CONTINUE LEARNING
                        </span>
                        <h2 className="font-headline text-xl font-semibold text-text-primary mt-0.5">
                            Pick up where you left off
                        </h2>
                    </div>
                    {inProgressPaths.length > 1 ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-[10px] text-text-muted mr-1">ACTIVE PATHS</span>
                            {inProgressPaths.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setFeaturedPathId(p.id)}
                                    className={`px-2.5 py-1 rounded-lg border font-label text-[11px] font-semibold transition-colors cursor-pointer ${
                                        featured?.id === p.id
                                            ? "border-primary/60 bg-primary/10 text-highlight"
                                            : "border hud-border bg-ss-dark-roast/60 text-text-secondary hover:text-text-primary"
                                    }`}
                                >
                                    {p.title}
                                </button>
                            ))}
                        </div>
                    ) : null}
                </div>

                {featured && featuredStats && featuredModule ? (
                    <article className="hud-card hud-card-hover rounded-2xl border p-4 md:p-5 grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-5 items-stretch">
                        <PathIllustration path={featured} size="md" className="md:h-full md:min-h-[168px]" />
                        <div className="min-w-0 flex flex-col gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded-md border border-primary/35 bg-primary/10 font-mono text-[10px] font-semibold text-highlight">
                                    {featured.category}
                                </span>
                                <span className="px-2 py-0.5 rounded-md border hud-border bg-ss-dark-roast/60 font-mono text-[10px] text-text-muted">
                                    {featured.difficulty}
                                </span>
                                <span className="font-mono text-[10px] text-text-muted">
                                    {featuredStats.totalModules} modules · {featured.durationHours}h
                                </span>
                            </div>
                            <h3 className="font-headline text-xl md:text-2xl font-semibold text-text-primary leading-snug">
                                {featured.title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 font-body text-sm text-text-secondary">
                                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-ss-dark-roast/70 border hud-border font-mono text-[10px] text-text-secondary">
                                    <Icon name="layers" className="w-3.5 h-3.5 text-primary" />
                                    Module{" "}
                                    {String(featured.modules.findIndex((m) => m.id === featuredModule.id) + 1).padStart(
                                        2,
                                        "0",
                                    )}{" "}
                                    — {featuredModule.title}
                                </span>
                                <span className="font-mono text-[11px] text-text-muted">
                                    {featuredStats.completedLessons}/{featuredStats.totalLessons} lessons completed
                                </span>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between font-mono text-[11px]">
                                    <span className="text-text-muted">Overall progress</span>
                                    <span className="text-highlight font-semibold tabular-nums">
                                        {featuredStats.pct}%
                                    </span>
                                </div>
                                <div className="h-2 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-primary transition-all duration-500"
                                        style={{ width: `${featuredStats.pct}%` }}
                                    />
                                </div>
                            </div>

                            <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => continuePath(featured)}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                                >
                                    <Icon name="play" className="w-4 h-4" />
                                    <span>Continue Learning</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => goDetail(featured.id)}
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border hud-border bg-ss-dark-roast/70 text-text-secondary hover:text-text-primary hover:border-primary/40 font-label text-sm font-semibold transition-colors cursor-pointer"
                                >
                                    View roadmap
                                    <Icon name="chevron-right" className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </article>
                ) : (
                    <article className="hud-card rounded-2xl border p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl border border-primary/30 bg-primary/10 flex items-center justify-center text-highlight shrink-0">
                            <Icon name="compass" className="w-7 h-7" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-headline text-lg font-semibold text-text-primary">
                                No active learning paths yet
                            </h3>
                            <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed max-w-2xl">
                                Explore a roadmap below and start your first path. Your progress, rewards, and next
                                lesson are saved automatically so you can resume anytime.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={scrollToExplore}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer shrink-0"
                        >
                            Explore learning paths
                            <Icon name="arrow-right" className="w-4 h-4" />
                        </button>
                    </article>
                )}
            </section>

            {/* Explore Learning Paths */}
            <section ref={exploreRef} className="flex flex-col gap-4 scroll-mt-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                        <span className="font-mono text-[11px] font-semibold text-primary tracking-wider">
                            EXPLORE LEARNING PATHS
                        </span>
                        <h2 className="font-headline text-xl font-semibold text-text-primary mt-0.5">
                            {category === "All Paths" ? "All roadmaps" : category}
                        </h2>
                    </div>
                    <p className="font-mono text-[11px] text-text-muted">
                        Showing {filteredPaths.length} of {LEARNING_PATH_DEFS.length} paths
                    </p>
                </div>

                {filteredPaths.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
                        {filteredPaths.map((path) => (
                            <LearningPathCard
                                key={path.id}
                                path={path}
                                progress={progressOf(path.id)}
                                onExplore={() => goDetail(path.id)}
                                onToggleSave={() => toggleLearningPathSaved(path.id)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="hud-card rounded-2xl border p-6 md:p-8 flex flex-col items-center text-center gap-3">
                        <span className="w-12 h-12 rounded-2xl border hud-border bg-ss-dark-roast/70 flex items-center justify-center text-text-muted">
                            <Icon name="search" className="w-5 h-5" />
                        </span>
                        <h3 className="font-headline text-lg font-semibold text-text-primary">
                            No learning paths match
                        </h3>
                        <p className="font-body text-sm text-text-secondary max-w-md">
                            Try a different search term or clear the category filter to see all{" "}
                            {LEARNING_PATH_DEFS.length} learning paths.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setQuery("");
                                setCategory("All Paths");
                                setSort("recommended");
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/40 bg-ss-dark-roast text-primary font-label text-sm font-semibold hover:bg-ss-charcoal/60 cursor-pointer"
                        >
                            <Icon name="rotate-ccw" className="w-4 h-4" />
                            Clear filters
                        </button>
                    </div>
                )}
            </section>

            {/* My Learning Paths */}
            <section className="hud-card rounded-2xl border p-5 md:p-7 flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <span className="font-mono text-[11px] font-semibold text-primary tracking-wider">
                            MY LEARNING PATHS
                        </span>
                        <h2 className="font-headline text-xl font-semibold text-text-primary mt-0.5">
                            Your learning library
                        </h2>
                    </div>
                    <div
                        role="tablist"
                        aria-label="My learning paths tabs"
                        className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
                    >
                        {MY_TABS.map((tab) => {
                            const active = myTab === tab.id;
                            const count =
                                tab.id === "progress"
                                    ? inProgressPaths.length
                                    : tab.id === "completed"
                                      ? completedPaths.length
                                      : savedPaths.length;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setMyTab(tab.id)}
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                        active
                                            ? "bg-primary text-on-primary border-primary"
                                            : "bg-ss-charcoal/80 text-text-secondary hud-border hover:text-text-primary hover:border-primary/40"
                                    }`}
                                >
                                    <Icon name={tab.icon} className="w-3.5 h-3.5" />
                                    {tab.label}
                                    <span
                                        className={`font-mono text-[10px] tabular-nums ${
                                            active ? "text-on-primary/75" : "text-text-muted"
                                        }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {myPaths.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
                        {myPaths.map((path) => (
                            <LearningPathCard
                                key={`${myTab}-${path.id}`}
                                path={path}
                                progress={progressOf(path.id)}
                                onExplore={() => goDetail(path.id)}
                                onToggleSave={() => toggleLearningPathSaved(path.id)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border hud-border bg-ss-dark-roast/40 p-6 flex flex-col md:flex-row md:items-center gap-4">
                        <span className="w-11 h-11 rounded-xl border hud-border bg-ss-dark-roast flex items-center justify-center text-text-muted shrink-0">
                            <Icon
                                name={myTab === "saved" ? "bookmark" : myTab === "completed" ? "award" : "compass"}
                                className="w-5 h-5"
                            />
                        </span>
                        <div className="flex-1 min-w-0">
                            <p className="font-label text-sm font-semibold text-text-primary">
                                {myTab === "saved"
                                    ? "No saved paths yet"
                                    : myTab === "completed"
                                      ? "No completed paths yet"
                                      : "No paths in progress"}
                            </p>
                            <p className="font-body text-sm text-text-secondary mt-1">
                                {myTab === "saved"
                                    ? "Tap the bookmark icon on any path card to save it for later."
                                    : myTab === "completed"
                                      ? "Finish every module in a path to earn its certificate here."
                                      : "Enroll in a learning path and your active roadmap will appear here."}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={scrollToExplore}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-primary/40 bg-ss-dark-roast text-primary font-label text-sm font-semibold hover:bg-ss-charcoal/60 cursor-pointer shrink-0"
                        >
                            Browse paths
                            <Icon name="arrow-right" className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
};
