import React, { useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Bookmark,
    BookmarkCheck,
    CheckCircle2,
    ChevronRight,
    Clock,
    Eye,
    EyeOff,
    FolderGit2,
    GraduationCap,
    Image as ImageIcon,
    Layers,
    ListChecks,
    Pencil,
    Play,
    PlayCircle,
    Plus,
    Rocket,
    Search,
    Shield,
    SlidersHorizontal,
    Sparkles,
    Star,
    Target,
    Trash2,
    TrendingUp,
    Upload,
    X,
} from "lucide-react";
import { Icon } from "../components/Icon";
import { OpenIDEWorkspace } from "../components/OpenIDEWorkspace";
import { ProjectCard, difficultyClass } from "../components/projects/ProjectCard";
import { ProjectThumbnail } from "../components/projects/ProjectThumbnail";
import { useCodeVerse } from "../context/CodeVerseContext";
import { LEARNING_PATH_BY_ID, getPathProgress, getPathStats } from "../data/learningPaths";
import {
    PROJECT_CATEGORIES,
    PROJECT_DIFFICULTIES,
    PROJECT_LEARNING_PATHS,
    PROJECT_TECHNOLOGIES,
    PROJECT_TECH_ICONS,
} from "../data/projectCatalog";
import type {
    ProjectCatalogItem,
    ProjectDifficulty,
    ProjectStep,
    ProjectTech,
    ProjectTestCase,
} from "../types/codeverse";

type ProjectView =
    | { kind: "dashboard" }
    | { kind: "detail"; projectId: string }
    | { kind: "workspace"; projectId: string };

type MyProjectTab = "in-progress" | "completed" | "saved" | "submitted";

const MY_TABS: Array<{ id: MyProjectTab; label: string; icon: string }> = [
    { id: "in-progress", label: "In Progress", icon: "play" },
    { id: "completed", label: "Completed", icon: "check-circle-2" },
    { id: "saved", label: "Saved Projects", icon: "bookmark" },
    { id: "submitted", label: "Submitted Projects", icon: "rocket" },
];

const TECH_LANG: Record<ProjectTech, { key: string; name: string }> = {
    "HTML & CSS": { key: "html", name: "HTML" },
    JavaScript: { key: "javascript", name: "JavaScript" },
    React: { key: "react", name: "React" },
    TypeScript: { key: "typescript", name: "TypeScript" },
    "Tailwind CSS": { key: "tailwind", name: "Tailwind CSS" },
    Python: { key: "python", name: "Python" },
    C: { key: "c", name: "C" },
    "Full Stack": { key: "html", name: "Full Stack" },
    "AI & Automation": { key: "python", name: "AI & Automation" },
};

function projectLang(project: ProjectCatalogItem) {
    if (project.starterFiles["main.py"]) return { key: "python", name: "Python" };
    if (project.starterFiles["main.c"]) return { key: "c", name: "C" };
    const first = project.technologies[0];
    return (first && TECH_LANG[first]) || { key: "javascript", name: "JavaScript" };
}

function formatDate(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function splitLines(text: string): string[] {
    return text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
}

function slugify(text: string): string {
    return (
        text
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 40) || "step"
    );
}

function projectRewards(difficulty: ProjectDifficulty): { xp: number; coins: number } {
    if (difficulty === "Beginner") return { xp: 200, coins: 80 };
    if (difficulty === "Intermediate") return { xp: 300, coins: 120 };
    return { xp: 450, coins: 180 };
}

interface AdminFormState {
    id?: string;
    title: string;
    description: string;
    thumbnail: string;
    technologies: ProjectTech[];
    difficulty: ProjectDifficulty;
    duration: string;
    category: string;
    learningObjectives: string;
    features: string;
    requirements: string;
    steps: string;
    existingStepIds?: string[];
    starterFiles: string;
    testCases: string;
    featured: boolean;
    published: boolean;
    createdAt: string;
    trendScore: number;
}

function formatStepsText(steps: ProjectStep[]): string {
    return steps.map((s) => [s.title, s.description, ...s.instructions].filter(Boolean).join("\n")).join("\n---\n");
}

function parseStepsText(text: string, existingIds?: string[]): ProjectStep[] {
    return text
        .split(/\n-{3,}\n/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block, idx) => {
            const lines = block
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean);
            const title = lines[0] ?? `Step ${idx + 1}`;
            const description = lines[1] ?? "";
            const instructions = lines.slice(2);
            return {
                id: existingIds?.[idx] ?? `step-${idx + 1}-${slugify(title)}`,
                title,
                description,
                instructions,
            };
        });
}

function emptyAdminForm(): AdminFormState {
    return {
        title: "",
        description: "",
        thumbnail: "",
        technologies: ["HTML & CSS"],
        difficulty: "Beginner",
        duration: "4–6 hours",
        category: "Web Development",
        learningObjectives: "",
        features: "",
        requirements: "",
        steps: "Plan the project\nList the core features and files.\nWrite down the main screens or functions.\n---\nBuild the core logic\nImplement the main behaviour.\nReplace the starter code with your implementation.\n---\nTest and finish\nRun the project checks and fix failures.\nSubmit the completed project.",
        starterFiles: JSON.stringify(
            {
                "index.html":
                    '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>New Project</title>\n</head>\n<body>\n  <main id="app">Starter</main>\n</body>\n</html>\n',
            },
            null,
            2,
        ),
        testCases: JSON.stringify(
            [
                {
                    id: "test-1",
                    label: "index.html has a main landmark",
                    kind: "contains",
                    file: "index.html",
                    pattern: "<main",
                },
            ],
            null,
            2,
        ),
        featured: false,
        published: true,
        createdAt: new Date().toISOString(),
        trendScore: 50,
    };
}

function toAdminForm(project: ProjectCatalogItem): AdminFormState {
    return {
        id: project.id,
        title: project.title,
        description: project.description,
        thumbnail: project.thumbnail,
        technologies: [...project.technologies],
        difficulty: project.difficulty,
        duration: project.duration,
        category: project.category,
        learningObjectives: project.learningObjectives.join("\n"),
        features: project.features.join("\n"),
        requirements: project.requirements.join("\n"),
        steps: formatStepsText(project.steps),
        existingStepIds: project.steps.map((s) => s.id),
        starterFiles: JSON.stringify(project.starterFiles, null, 2),
        testCases: JSON.stringify(project.testCases, null, 2),
        featured: project.featured,
        published: project.published,
        createdAt: project.createdAt,
        trendScore: project.trendScore,
    };
}

function buildProjectFromForm(form: AdminFormState): { item?: ProjectCatalogItem; error?: string } {
    const title = form.title.trim();
    if (!title) return { error: "Project title is required." };
    if (form.technologies.length === 0) return { error: "Choose at least one technology tag." };
    const description = form.description.trim();
    if (!description) return { error: "Project description is required." };

    let starterFiles: Record<string, string>;
    try {
        const parsed = JSON.parse(form.starterFiles);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid");
        const entries = Object.entries(parsed);
        if (entries.length === 0 || entries.some(([, v]) => typeof v !== "string")) throw new Error("invalid");
        starterFiles = Object.fromEntries(entries.map(([k, v]) => [k, v as string]));
    } catch {
        return { error: "Starter files must be valid JSON: an object mapping file paths to file contents." };
    }

    let testCases: ProjectTestCase[];
    try {
        const parsed = JSON.parse(form.testCases);
        if (!Array.isArray(parsed)) throw new Error("invalid");
        testCases = parsed.map((t: Record<string, unknown>, i: number) => {
            const kind =
                t.kind === "file-exists" || t.kind === "non-empty" || t.kind === "contains" || t.kind === "regex"
                    ? t.kind
                    : "contains";
            return {
                id: typeof t.id === "string" && t.id ? t.id : `test-${i + 1}`,
                label: typeof t.label === "string" && t.label ? t.label : `Test ${i + 1}`,
                kind,
                file: typeof t.file === "string" ? t.file : undefined,
                pattern: typeof t.pattern === "string" ? t.pattern : undefined,
            } as ProjectTestCase;
        });
    } catch {
        return { error: "Test cases must be a valid JSON array." };
    }

    const steps = parseStepsText(form.steps, form.existingStepIds);
    if (steps.length === 0) return { error: "Add at least one project step." };

    const item: ProjectCatalogItem = {
        id: form.id ?? `proj-${Date.now()}`,
        title,
        description,
        thumbnail: form.thumbnail.trim(),
        technologies: form.technologies,
        difficulty: form.difficulty,
        duration: form.duration.trim() || "Self-paced",
        category: form.category.trim() || "Web Development",
        learningObjectives: splitLines(form.learningObjectives),
        features: splitLines(form.features),
        requirements: splitLines(form.requirements),
        steps,
        starterFiles,
        testCases,
        featured: form.featured,
        published: form.published,
        createdAt: form.createdAt,
        trendScore: form.trendScore,
    };
    return { item };
}

export const ProjectsPage: React.FC = () => {
    const {
        projectCatalog,
        projectProgress,
        projectBookmarks,
        learningPathProgress,
        user,
        activeView,
        navigate,
        openProjectId,
        clearOpenProject,
        openLearningPath,
        startProject,
        saveProjectWorkspace,
        toggleProjectStep,
        toggleProjectRequirement,
        submitProject,
        toggleProjectBookmark,
        createUserProject,
        createCatalogProject,
        updateCatalogProject,
        deleteCatalogProject,
        launchMentor,
        pushToast,
    } = useCodeVerse();

    // --- Shared view state ---
    const [view, setView] = useState<ProjectView>({ kind: "dashboard" });

    // --- Dashboard state ---
    const [query, setQuery] = useState("");
    const [activeTech, setActiveTech] = useState<ProjectTech | "All">("All");
    const [difficulty, setDifficulty] = useState<ProjectDifficulty | "All">("All");
    const [category, setCategory] = useState<string>("All");
    const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [showAllTrending, setShowAllTrending] = useState(false);
    const [myTab, setMyTab] = useState<MyProjectTab>("in-progress");

    // --- Create (user) modal ---
    const [createOpen, setCreateOpen] = useState(false);
    const [createTitle, setCreateTitle] = useState("");
    const [createDescription, setCreateDescription] = useState("");
    const [createTech, setCreateTech] = useState<ProjectTech>("JavaScript");
    const [createDifficulty, setCreateDifficulty] = useState<ProjectDifficulty>("Beginner");
    const [createError, setCreateError] = useState("");

    // --- Admin management ---
    const isAdmin = user.role === "admin";
    const [manageOpen, setManageOpen] = useState(false);
    const [adminForm, setAdminForm] = useState<AdminFormState | null>(null);
    const [adminError, setAdminError] = useState("");

    // Deep link from global search.
    useEffect(() => {
        if (openProjectId && projectCatalog.some((p) => p.id === openProjectId)) {
            setView({ kind: "detail", projectId: openProjectId });
            clearOpenProject();
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }, [openProjectId, projectCatalog, clearOpenProject]);

    // Leaving the page should not leave a stale admin/create modal behind.
    useEffect(() => {
        if (activeView !== "projects") {
            setView({ kind: "dashboard" });
            setManageOpen(false);
            setAdminForm(null);
            setCreateOpen(false);
        }
    }, [activeView]);

    const catalogById = useMemo(() => {
        const map: Record<string, ProjectCatalogItem> = {};
        projectCatalog.forEach((p) => {
            map[p.id] = p;
        });
        return map;
    }, [projectCatalog]);

    const publishedProjects = useMemo(() => projectCatalog.filter((p) => p.published), [projectCatalog]);

    const activeFilterCount =
        (activeTech !== "All" ? 1 : 0) +
        (difficulty !== "All" ? 1 : 0) +
        (category !== "All" ? 1 : 0) +
        (bookmarkedOnly ? 1 : 0);

    const filteredProjects = useMemo(() => {
        const q = query.trim().toLowerCase();
        return publishedProjects.filter((p) => {
            if (activeTech !== "All" && !p.technologies.includes(activeTech)) return false;
            if (difficulty !== "All" && p.difficulty !== difficulty) return false;
            if (category !== "All" && p.category !== category) return false;
            if (bookmarkedOnly && !projectBookmarks.includes(p.id)) return false;
            if (q) {
                const haystack = [
                    p.title,
                    p.description,
                    p.category,
                    p.difficulty,
                    ...p.technologies,
                    ...p.learningObjectives,
                ]
                    .join(" ")
                    .toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }, [publishedProjects, activeTech, difficulty, category, bookmarkedOnly, projectBookmarks, query]);

    const trendingProjects = useMemo(() => {
        const sorted = [...filteredProjects].sort((a, b) => b.trendScore - a.trendScore);
        return showAllTrending ? sorted : sorted.slice(0, 6);
    }, [filteredProjects, showAllTrending]);

    const recentlyAdded = useMemo(() => {
        return [...publishedProjects]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 4);
    }, [publishedProjects]);

    const featuredProject = useMemo(() => {
        return publishedProjects.find((p) => p.featured) ?? publishedProjects[0] ?? null;
    }, [publishedProjects]);

    const techCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        PROJECT_TECHNOLOGIES.forEach((tech) => {
            counts[tech] = publishedProjects.filter((p) => p.technologies.includes(tech)).length;
        });
        return counts;
    }, [publishedProjects]);

    const stats = useMemo(() => {
        const validIds = new Set(projectCatalog.map((p) => p.id));
        const entries = Object.entries(projectProgress).filter(([id]) => validIds.has(id));
        const inProgress = entries.filter(([, prog]) => prog.status === "in-progress").length;
        const completed = entries.filter(
            ([, prog]) => prog.status === "completed" || prog.status === "submitted",
        ).length;
        return {
            total: publishedProjects.length,
            inProgress,
            completed,
        };
    }, [projectCatalog, projectProgress, publishedProjects]);

    const myProjects = useMemo(() => {
        const all = projectCatalog;
        const inProgress = all.filter((p) => projectProgress[p.id]?.status === "in-progress");
        const completed = all.filter((p) => projectProgress[p.id]?.status === "completed");
        const submitted = all.filter((p) => projectProgress[p.id]?.status === "submitted");
        const saved = projectBookmarks.map((id) => catalogById[id]).filter(Boolean);
        return { inProgress, completed, submitted, saved };
    }, [projectCatalog, projectProgress, projectBookmarks, catalogById]);

    const clearFilters = () => {
        setQuery("");
        setActiveTech("All");
        setDifficulty("All");
        setCategory("All");
        setBookmarkedOnly(false);
    };

    const goDashboard = () => {
        setView({ kind: "dashboard" });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const goDetail = (projectId: string) => {
        if (!catalogById[projectId]) return;
        setView({ kind: "detail", projectId });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const openWorkspace = (project: ProjectCatalogItem) => {
        startProject(project.id);
        setView({ kind: "workspace", projectId: project.id });
    };

    const openLearningPathById = (pathId: string) => {
        if (LEARNING_PATH_BY_ID[pathId]) {
            openLearningPath(pathId);
        } else {
            navigate("learning-paths");
        }
    };

    // ---------------- Create (user) project ----------------
    const submitCreateProject = (e: React.FormEvent) => {
        e.preventDefault();
        if (!createTitle.trim()) {
            setCreateError("Enter a project title.");
            return;
        }
        const id = createUserProject({
            title: createTitle,
            description: createDescription,
            technology: createTech,
            difficulty: createDifficulty,
        });
        if (!id) {
            setCreateError("Could not create the project. Check the title and try again.");
            return;
        }
        setCreateError("");
        setCreateTitle("");
        setCreateDescription("");
        setCreateOpen(false);
        setView({ kind: "workspace", projectId: id });
    };

    // ---------------- Admin management ----------------
    const handleAdminFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file || !adminForm) return;
        if (!file.type.startsWith("image/")) {
            setAdminError("Choose an image file (PNG, JPG, GIF or WebP).");
            return;
        }
        if (file.size > 700 * 1024) {
            setAdminError("Image is larger than 700 KB. Choose a smaller image.");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setAdminError("");
            setAdminForm((prev) => (prev ? { ...prev, thumbnail: String(reader.result ?? "") } : prev));
        };
        reader.onerror = () => setAdminError("Could not read the image file.");
        reader.readAsDataURL(file);
    };

    const submitAdminForm = (e: React.FormEvent) => {
        e.preventDefault();
        if (!adminForm) return;
        const { item, error } = buildProjectFromForm(adminForm);
        if (error || !item) {
            setAdminError(error ?? "Could not save the project.");
            return;
        }
        if (adminForm.id) {
            updateCatalogProject(adminForm.id, item);
        } else {
            createCatalogProject(item);
        }
        setAdminError("");
        setAdminForm(null);
    };

    // ---------------- Workspace view ----------------
    if (view.kind === "workspace") {
        const project = catalogById[view.projectId];
        const progress = projectProgress[view.projectId];
        if (!project || !progress) {
            return (
                <div className="hud-card rounded-2xl border p-8 flex flex-col items-center gap-3 text-center">
                    <AlertCircle className="w-8 h-8 text-accent-amber" />
                    <h1 className="font-headline text-xl font-semibold text-text-primary">Workspace unavailable</h1>
                    <p className="font-body text-sm text-text-secondary max-w-md">
                        This project has no saved workspace yet. Start the project from its details page to open the
                        IDE.
                    </p>
                    <button
                        type="button"
                        onClick={goDashboard}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Project Hub
                    </button>
                </div>
            );
        }
        return (
            <OpenIDEWorkspace
                lang={projectLang(project)}
                onExit={() => goDetail(project.id)}
                project={{
                    projectId: project.id,
                    title: project.title,
                    steps: project.steps,
                    requirements: project.requirements,
                    completedSteps: progress.completedSteps,
                    completedRequirements: progress.completedRequirements,
                    starterFiles: project.starterFiles,
                    savedFiles: progress.files,
                    savedActivePath: progress.activePath,
                    testCases: project.testCases,
                    status: progress.status,
                    onToggleStep: (stepId) => toggleProjectStep(project.id, stepId),
                    onToggleRequirement: (req) => toggleProjectRequirement(project.id, req),
                    onPersistFiles: (files, activePath) => saveProjectWorkspace(project.id, files, activePath),
                    onSubmit: () => submitProject(project.id),
                }}
            />
        );
    }

    // ---------------- Detail view ----------------
    if (view.kind === "detail") {
        const project = catalogById[view.projectId];
        const progress = projectProgress[view.projectId];
        if (!project || (!project.published && !progress)) {
            return (
                <div className="hud-card rounded-2xl border p-8 flex flex-col items-center gap-3 text-center">
                    <AlertCircle className="w-8 h-8 text-accent-amber" />
                    <h1 className="font-headline text-xl font-semibold text-text-primary">Project not found</h1>
                    <p className="font-body text-sm text-text-secondary max-w-md">
                        This project is unavailable, unpublished, or was removed from the catalog.
                    </p>
                    <button
                        type="button"
                        onClick={goDashboard}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold cursor-pointer"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Project Hub
                    </button>
                </div>
            );
        }

        const bookmarked = projectBookmarks.includes(project.id);
        const totalSteps = project.steps.length;
        const doneSteps = progress ? project.steps.filter((s) => progress.completedSteps.includes(s.id)).length : 0;
        const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
        const rewards = projectRewards(project.difficulty);
        const statusLabel = progress
            ? progress.status === "submitted"
                ? "Submitted"
                : progress.status === "completed"
                  ? "Completed · ready to submit"
                  : "In Progress"
            : "Not Started";
        const startLabel =
            progress?.status === "submitted"
                ? "Review Submission"
                : progress?.status === "completed"
                  ? "Continue to Submit"
                  : progress?.status === "in-progress"
                    ? "Continue Building"
                    : "Start Building";

        return (
            <div className="flex flex-col gap-6 min-w-0">
                {/* Breadcrumb */}
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs min-w-0">
                    <button
                        type="button"
                        onClick={goDashboard}
                        className="font-title font-semibold text-text-secondary hover:text-accent-amber transition-colors cursor-pointer"
                    >
                        Project Hub
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-text-muted shrink-0" />
                    <button
                        type="button"
                        onClick={goDashboard}
                        className="font-title font-semibold text-text-secondary hover:text-accent-amber transition-colors cursor-pointer truncate max-w-[160px]"
                    >
                        {project.category}
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 text-text-muted shrink-0" />
                    <span className="font-title font-semibold text-text-primary truncate max-w-[220px]">
                        {project.title}
                    </span>
                </nav>

                {progress?.status === "submitted" && (
                    <div className="hud-card rounded-xl border border-success/40 p-4 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
                        <div>
                            <p className="font-title text-sm font-semibold text-text-primary">Project submitted</p>
                            <p className="font-body text-xs text-text-secondary mt-0.5">
                                Submitted {formatDate(progress.submittedAt ?? progress.updatedAt)} · +{rewards.xp} XP
                                and +{rewards.coins} Code Coins earned.
                            </p>
                        </div>
                    </div>
                )}

                {/* Hero */}
                <section className="hud-card rounded-2xl border p-5 lg:p-7 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6">
                    <div className="flex flex-col gap-4 min-w-0">
                        <div className="flex flex-wrap gap-1.5">
                            {project.technologies.map((tech) => (
                                <span
                                    key={tech}
                                    className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium px-2.5 py-1 rounded-full bg-ss-dark-roast border hud-border text-text-secondary"
                                >
                                    <Icon name={PROJECT_TECH_ICONS[tech]} className="w-3 h-3 text-accent-amber" />
                                    {tech}
                                </span>
                            ))}
                        </div>
                        <div>
                            <h1 className="font-display text-2xl lg:text-[34px] lg:leading-[40px] font-bold text-text-primary">
                                {project.title}
                            </h1>
                            <p className="font-body text-sm text-text-secondary leading-relaxed mt-2 max-w-2xl">
                                {project.description}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full border ${difficultyClass(project.difficulty)}`}
                            >
                                <Target className="w-3 h-3" /> {project.difficulty}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-1 rounded-full bg-ss-dark-roast border hud-border text-text-secondary">
                                <Clock className="w-3 h-3 text-accent-amber" /> {project.duration}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-1 rounded-full bg-ss-dark-roast border hud-border text-text-secondary">
                                <Layers className="w-3 h-3 text-accent-amber" /> {project.category}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => openWorkspace(project)}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                                <Rocket className="w-4 h-4" /> {startLabel}
                            </button>
                            <button
                                type="button"
                                onClick={() => launchMentor({
                                    prompt: `Review my "${project.title}" project. Check the current files for bugs, missing requirements, readability and security, then suggest concrete improvements.`,
                                    mode: "review",
                                    action: "project",
                                    autoSend: true,
                                    context: {
                                        kind: "project",
                                        project: {
                                            projectId: project.id,
                                            title: project.title,
                                            description: project.description,
                                            technologies: project.technologies,
                                            selectedFiles: [],
                                        },
                                    },
                                })}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-outline bg-ss-charcoal text-text-primary hover:border-accent-gold/40 font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                                <Sparkles className="w-4 h-4 text-accent-amber" /> Review with AI
                            </button>
                            <button
                                type="button"
                                onClick={() => toggleProjectBookmark(project.id)}
                                aria-pressed={bookmarked}
                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                    bookmarked
                                        ? "bg-accent-gold/15 border-accent-gold/50 text-accent-amber"
                                        : "bg-ss-charcoal border-outline text-text-primary hover:border-accent-gold/40"
                                }`}
                            >
                                {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                                {bookmarked ? "Saved" : "Bookmark"}
                            </button>
                        </div>
                    </div>

                    {/* Project information panel */}
                    <aside className="rounded-xl border hud-border bg-ss-dark-roast/70 p-4 flex flex-col gap-3 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                                Project info
                            </span>
                            <span
                                className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                    progress?.status === "submitted"
                                        ? "text-success border-success/40 bg-success/10"
                                        : progress?.status === "completed"
                                          ? "text-accent-amber border-accent-gold/40 bg-accent-gold/10"
                                          : progress?.status === "in-progress"
                                            ? "text-accent-cream border-outline bg-ss-charcoal"
                                            : "text-text-muted border-outline bg-ss-charcoal"
                                }`}
                            >
                                {statusLabel}
                            </span>
                        </div>

                        <div>
                            <div className="flex items-center justify-between font-mono text-[11px] text-text-muted mb-1.5">
                                <span>Step progress</span>
                                <span className="tabular-nums text-text-secondary">
                                    {doneSteps}/{totalSteps} · {pct}%
                                </span>
                            </div>
                            <div className="h-2 rounded-full bg-ss-charcoal overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-300 ${
                                        progress?.status === "completed" || progress?.status === "submitted"
                                            ? "bg-success"
                                            : "bg-accent-gold"
                                    }`}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-2 text-xs">
                            <div className="rounded-lg bg-ss-charcoal/70 border hud-border px-2.5 py-2">
                                <dt className="font-mono text-[10px] text-text-muted uppercase">Steps</dt>
                                <dd className="font-title font-semibold text-text-primary mt-0.5">{totalSteps}</dd>
                            </div>
                            <div className="rounded-lg bg-ss-charcoal/70 border hud-border px-2.5 py-2">
                                <dt className="font-mono text-[10px] text-text-muted uppercase">Checks</dt>
                                <dd className="font-title font-semibold text-text-primary mt-0.5">
                                    {project.testCases.length}
                                </dd>
                            </div>
                            <div className="rounded-lg bg-ss-charcoal/70 border hud-border px-2.5 py-2">
                                <dt className="font-mono text-[10px] text-text-muted uppercase">Reward</dt>
                                <dd className="font-title font-semibold text-accent-amber mt-0.5">+{rewards.xp} XP</dd>
                            </div>
                            <div className="rounded-lg bg-ss-charcoal/70 border hud-border px-2.5 py-2">
                                <dt className="font-mono text-[10px] text-text-muted uppercase">Coins</dt>
                                <dd className="font-title font-semibold text-accent-amber mt-0.5">+{rewards.coins}</dd>
                            </div>
                        </dl>

                        <div className="text-xs font-body text-text-secondary space-y-1">
                            <p className="flex justify-between gap-2">
                                <span className="text-text-muted font-mono text-[10px] uppercase">Added</span>
                                <span>{formatDate(project.createdAt)}</span>
                            </p>
                            {progress && (
                                <p className="flex justify-between gap-2">
                                    <span className="text-text-muted font-mono text-[10px] uppercase">Started</span>
                                    <span>{formatDate(progress.startedAt)}</span>
                                </p>
                            )}
                            <p className="flex justify-between gap-2">
                                <span className="text-text-muted font-mono text-[10px] uppercase">Requirements</span>
                                <span>
                                    {progress ? progress.completedRequirements.length : 0}/{project.requirements.length}{" "}
                                    done
                                </span>
                            </p>
                        </div>
                    </aside>
                </section>

                {/* Large preview */}
                <section>
                    <ProjectThumbnail project={project} large className="w-full aspect-[16/8] max-h-[420px]" />
                </section>

                {/* Objectives + features */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="hud-card rounded-2xl border p-5">
                        <div className="flex items-center gap-2 mb-3">
                            <GraduationCap className="w-4 h-4 text-accent-amber" />
                            <h2 className="font-headline text-base font-semibold text-text-primary">
                                Learning objectives
                            </h2>
                        </div>
                        <ul className="space-y-2">
                            {project.learningObjectives.map((obj) => (
                                <li
                                    key={obj}
                                    className="flex items-start gap-2 font-body text-sm text-text-secondary leading-relaxed"
                                >
                                    <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                                    <span>{obj}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="hud-card rounded-2xl border p-5">
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="w-4 h-4 text-accent-amber" />
                            <h2 className="font-headline text-base font-semibold text-text-primary">
                                Features to implement
                            </h2>
                        </div>
                        <ul className="space-y-2">
                            {project.features.map((feat) => (
                                <li
                                    key={feat}
                                    className="flex items-start gap-2 font-body text-sm text-text-secondary leading-relaxed"
                                >
                                    <ArrowRight className="w-4 h-4 text-accent-amber shrink-0 mt-0.5" />
                                    <span>{feat}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Requirements */}
                <section className="hud-card rounded-2xl border p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <ListChecks className="w-4 h-4 text-accent-amber" />
                        <h2 className="font-headline text-base font-semibold text-text-primary">
                            Project requirements
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {project.requirements.map((req) => {
                            const done = Boolean(progress?.completedRequirements.includes(req));
                            return (
                                <div
                                    key={req}
                                    className={`flex items-start gap-2 rounded-lg border px-3 py-2 ${
                                        done
                                            ? "border-success/35 bg-success/5"
                                            : "border-outline/60 bg-ss-dark-roast/50"
                                    }`}
                                >
                                    {done ? (
                                        <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                                    ) : (
                                        <span className="w-4 h-4 rounded-full border border-outline shrink-0 mt-0.5" />
                                    )}
                                    <span
                                        className={`font-body text-sm leading-relaxed ${done ? "text-text-muted line-through" : "text-text-secondary"}`}
                                    >
                                        {req}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    {progress && (
                        <p className="font-mono text-[11px] text-text-muted mt-3">
                            Toggle requirement checkboxes inside the project workspace while you build.
                        </p>
                    )}
                </section>

                {/* Step-by-step instructions */}
                <section className="hud-card rounded-2xl border p-5">
                    <div className="flex items-center gap-2 mb-4">
                        <FolderGit2 className="w-4 h-4 text-accent-amber" />
                        <h2 className="font-headline text-base font-semibold text-text-primary">
                            Step-by-step instructions
                        </h2>
                    </div>
                    <ol className="space-y-3">
                        {project.steps.map((step, idx) => {
                            const done = Boolean(progress?.completedSteps.includes(step.id));
                            return (
                                <li
                                    key={step.id}
                                    className={`rounded-xl border p-4 ${
                                        done
                                            ? "border-success/35 bg-success/5"
                                            : "border-outline/60 bg-ss-dark-roast/50"
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <span
                                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-semibold shrink-0 border ${
                                                done
                                                    ? "bg-success/15 text-success border-success/40"
                                                    : "bg-ss-charcoal text-accent-amber border-outline"
                                            }`}
                                        >
                                            {done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <h3 className="font-title text-sm font-semibold text-text-primary">
                                                {step.title}
                                            </h3>
                                            {step.description && (
                                                <p className="font-body text-xs text-text-secondary leading-relaxed mt-1">
                                                    {step.description}
                                                </p>
                                            )}
                                            {step.instructions.length > 0 && (
                                                <ul className="mt-2 space-y-1">
                                                    {step.instructions.map((ins, i) => (
                                                        <li
                                                            key={i}
                                                            className="flex items-start gap-1.5 font-body text-xs text-text-secondary leading-relaxed"
                                                        >
                                                            <span className="text-accent-amber font-mono text-[10px] mt-0.5">
                                                                {i + 1}.
                                                            </span>
                                                            <span>{ins}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                    <div className="flex flex-wrap items-center gap-2 pt-4 mt-4 border-t hud-border">
                        <button
                            type="button"
                            onClick={() => openWorkspace(project)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                            <Play className="w-4 h-4" /> {startLabel}
                        </button>
                        <button
                            type="button"
                            onClick={goDashboard}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ss-charcoal border border-outline text-text-primary hover:bg-ss-slate font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to Project Hub
                        </button>
                    </div>
                </section>
            </div>
        );
    }

    // ---------------- Dashboard view ----------------
    const myTabList =
        myTab === "in-progress"
            ? myProjects.inProgress
            : myTab === "completed"
              ? myProjects.completed
              : myTab === "saved"
                ? myProjects.saved
                : myProjects.submitted;
    const myCounts: Record<MyProjectTab, number> = {
        "in-progress": myProjects.inProgress.length,
        completed: myProjects.completed.length,
        saved: myProjects.saved.length,
        submitted: myProjects.submitted.length,
    };
    const myEmptyCopy: Record<MyProjectTab, string> = {
        "in-progress": "Start a project from the catalog and it will appear here.",
        completed: "Finish all steps of a project to see it here, ready to submit.",
        saved: "Bookmark projects to review them later.",
        submitted: "Submit a completed project to add it here.",
    };

    const renderProjectGrid = (list: ProjectCatalogItem[], emptyMessage: string) => {
        if (list.length === 0) {
            return (
                <div className="hud-card rounded-2xl border p-8 flex flex-col items-center gap-3 text-center">
                    <FolderGit2 className="w-8 h-8 text-accent-amber/80" />
                    <p className="font-body text-sm text-text-secondary">{emptyMessage}</p>
                    {activeFilterCount > 0 || query.trim() ? (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="px-4 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-primary hover:bg-ss-slate text-sm font-semibold cursor-pointer"
                        >
                            Clear search and filters
                        </button>
                    ) : null}
                </div>
            );
        }
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {list.map((project) => (
                    <ProjectCard
                        key={project.id}
                        project={project}
                        progress={projectProgress[project.id]}
                        bookmarked={projectBookmarks.includes(project.id)}
                        onOpen={() => goDetail(project.id)}
                        onToggleBookmark={() => toggleProjectBookmark(project.id)}
                        onContinue={projectProgress[project.id] ? () => openWorkspace(project) : undefined}
                        continueLabel={
                            projectProgress[project.id]?.status === "submitted"
                                ? "Review"
                                : projectProgress[project.id]?.status === "completed"
                                  ? "Submit"
                                  : "Continue"
                        }
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-8 min-w-0">
            {/* A. Header */}
            <section className="hud-glass rounded-2xl border p-5 lg:p-7 flex flex-col gap-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <div className="min-w-0">
                        <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                            <span className="font-display text-3xl font-bold  tracking-wider text-primary">
                                Project{" "}
                            </span>
                            {""} Hub
                        </h1>

                        <p className="font-body text-sm text-text-secondary mt-1.5">
                            Your ideas. Your code. Your creations.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1 min-w-0">
                        <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search projects, technologies, objectives..."
                            aria-label="Search projects"
                            className="w-full rounded-lg bg-ss-dark-roast border border-outline/80 pl-9 pr-3 py-2.5 text-sm font-body text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => setFiltersOpen((v) => !v)}
                        aria-expanded={filtersOpen}
                        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            filtersOpen || activeFilterCount > 0
                                ? "bg-accent-gold/10 border-accent-gold/45 text-accent-amber"
                                : "bg-ss-charcoal border-outline text-text-primary hover:bg-ss-slate"
                        }`}
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        Filters
                        {activeFilterCount > 0 && (
                            <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-accent-gold text-text-on-gold font-mono text-[10px] font-bold">
                                {activeFilterCount}
                            </span>
                        )}
                    </button>
                </div>

                {filtersOpen && (
                    <div className="rounded-xl border hud-border bg-ss-dark-roast/60 p-4 flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                                Difficulty
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {(["All", ...PROJECT_DIFFICULTIES] as const).map((d) => (
                                    <button
                                        key={d}
                                        type="button"
                                        onClick={() => setDifficulty(d)}
                                        className={`px-3 py-1.5 rounded-lg border font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                                            difficulty === d
                                                ? "bg-accent-gold/15 border-accent-gold/50 text-accent-amber"
                                                : "bg-ss-charcoal border-outline/70 text-text-secondary hover:text-text-primary"
                                        }`}
                                    >
                                        {d}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-wrap items-end gap-4">
                            <label className="flex flex-col gap-1.5 text-xs min-w-[180px]">
                                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                                    Category
                                </span>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="rounded-lg bg-ss-dark-roast border border-outline/80 px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-gold cursor-pointer"
                                >
                                    <option value="All">All categories</option>
                                    {PROJECT_CATEGORIES.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <button
                                type="button"
                                onClick={() => setBookmarkedOnly((v) => !v)}
                                aria-pressed={bookmarkedOnly}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                                    bookmarkedOnly
                                        ? "bg-accent-gold/15 border-accent-gold/50 text-accent-amber"
                                        : "bg-ss-charcoal border-outline text-text-primary hover:bg-ss-slate"
                                }`}
                            >
                                {bookmarkedOnly ? (
                                    <BookmarkCheck className="w-4 h-4" />
                                ) : (
                                    <Bookmark className="w-4 h-4" />
                                )}
                                Bookmarked only
                            </button>
                            <button
                                type="button"
                                onClick={clearFilters}
                                disabled={activeFilterCount === 0 && !query.trim()}
                                className="px-3.5 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-secondary hover:text-text-primary text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            >
                                Clear all
                            </button>
                        </div>
                    </div>
                )}
            </section>

            {/* B. Featured Project */}
            <section>
                <div className="flex items-end justify-between gap-3 mb-3">
                    <div>
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-amber">
                            Highlight
                        </span>
                        <h2 className="font-headline text-xl lg:text-2xl font-semibold text-text-primary">
                            Featured Project
                        </h2>
                    </div>
                </div>
                {featuredProject ? (
                    <div className="hud-card rounded-2xl border p-5 lg:p-7 grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6 items-center">
                        <button
                            type="button"
                            onClick={() => goDetail(featuredProject.id)}
                            className="text-left cursor-pointer min-w-0"
                            aria-label={`Explore ${featuredProject.title}`}
                        >
                            <ProjectThumbnail project={featuredProject} large className="w-full aspect-[16/9]" />
                        </button>
                        <div className="flex flex-col gap-3 min-w-0">
                            <span className="inline-flex items-center gap-1.5 self-start font-mono text-[10px] font-semibold uppercase tracking-wider text-text-on-gold bg-accent-gold rounded-full px-2.5 py-1">
                                <Star className="w-3 h-3" /> Featured Project
                            </span>
                            <h3 className="font-display text-2xl lg:text-3xl font-bold text-text-primary leading-tight">
                                {featuredProject.title}
                            </h3>
                            <p className="font-body text-sm text-text-secondary leading-relaxed">
                                {featuredProject.description}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {featuredProject.technologies.map((tech) => (
                                    <span
                                        key={tech}
                                        className="font-mono text-[10px] font-medium px-2 py-0.5 rounded-full bg-ss-dark-roast border hud-border text-text-secondary"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full border ${difficultyClass(featuredProject.difficulty)}`}
                                >
                                    {featuredProject.difficulty}
                                </span>
                                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-text-muted">
                                    <Clock className="w-3 h-3" /> {featuredProject.duration}
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => goDetail(featuredProject.id)}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                                >
                                    Explore Project <ArrowRight className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => toggleProjectBookmark(featuredProject.id)}
                                    aria-pressed={projectBookmarks.includes(featuredProject.id)}
                                    className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer ${
                                        projectBookmarks.includes(featuredProject.id)
                                            ? "bg-accent-gold/15 border-accent-gold/50 text-accent-amber"
                                            : "bg-ss-charcoal border-outline text-text-muted hover:text-accent-amber"
                                    }`}
                                    aria-label={
                                        projectBookmarks.includes(featuredProject.id)
                                            ? "Remove featured project from saved"
                                            : "Save featured project"
                                    }
                                >
                                    {projectBookmarks.includes(featuredProject.id) ? (
                                        <BookmarkCheck className="w-4 h-4" />
                                    ) : (
                                        <Bookmark className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="hud-card rounded-2xl border p-8 text-center">
                        <p className="font-body text-sm text-text-secondary">
                            No published projects yet. Create one or publish a project from Manage.
                        </p>
                    </div>
                )}
            </section>

            {/* C. Project Statistics */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <article className="hud-card hud-card-hover rounded-2xl border p-5 flex items-center gap-4">
                    <span className="w-11 h-11 rounded-xl bg-accent-gold/10 border border-accent-gold/35 flex items-center justify-center shrink-0">
                        <FolderGit2 className="w-5 h-5 text-accent-amber" />
                    </span>
                    <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                            Total Projects
                        </p>
                        <p className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
                            {stats.total}
                        </p>
                    </div>
                </article>
                <article className="hud-card hud-card-hover rounded-2xl border p-5 flex items-center gap-4">
                    <span className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/35 flex items-center justify-center shrink-0">
                        <PlayCircle className="w-5 h-5 text-accent-amber" />
                    </span>
                    <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                            In Progress
                        </p>
                        <p className="font-headline text-2xl font-semibold text-accent-amber tabular-nums">
                            {stats.inProgress}
                        </p>
                    </div>
                </article>
                <article className="hud-card hud-card-hover rounded-2xl border p-5 flex items-center gap-4">
                    <span className="w-11 h-11 rounded-xl bg-success/10 border border-success/35 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-success" />
                    </span>
                    <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                            Completed
                        </p>
                        <p className="font-headline text-2xl font-semibold text-success tabular-nums">
                            {stats.completed}
                        </p>
                    </div>
                </article>
            </section>

            {/* D. Explore by Technology */}
            <section>
                <div className="flex items-end justify-between gap-3 mb-3">
                    <div>
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-amber">
                            Filter
                        </span>
                        <h2 className="font-headline text-xl lg:text-2xl font-semibold text-text-primary">
                            Explore by Technology
                        </h2>
                    </div>
                    {activeTech !== "All" && (
                        <button
                            type="button"
                            onClick={() => setActiveTech("All")}
                            className="font-mono text-[11px] text-accent-amber hover:underline cursor-pointer whitespace-nowrap"
                        >
                            Clear technology
                        </button>
                    )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {PROJECT_TECHNOLOGIES.map((tech) => {
                        const active = activeTech === tech;
                        return (
                            <button
                                key={tech}
                                type="button"
                                onClick={() => setActiveTech(active ? "All" : tech)}
                                aria-pressed={active}
                                className={`hud-card rounded-xl border p-3.5 flex items-center gap-3 text-left transition-colors cursor-pointer min-w-0 ${
                                    active ? "border-accent-gold/60 bg-accent-gold/10" : "hover:border-accent-gold/35"
                                }`}
                            >
                                <span
                                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                                        active
                                            ? "bg-accent-gold/15 border-accent-gold/40"
                                            : "bg-ss-dark-roast border-outline/70"
                                    }`}
                                >
                                    <Icon name={PROJECT_TECH_ICONS[tech]} className="w-4 h-4 text-accent-amber" />
                                </span>
                                <span className="min-w-0">
                                    <span
                                        className={`block font-title text-xs font-semibold truncate ${
                                            active ? "text-accent-amber" : "text-text-primary"
                                        }`}
                                    >
                                        {tech}
                                    </span>
                                    <span className="block font-mono text-[10px] text-text-muted tabular-nums">
                                        {techCounts[tech] ?? 0} project{techCounts[tech] === 1 ? "" : "s"}
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* E. Trending Projects */}
            <section>
                <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
                    <div>
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-amber">
                            Popular
                        </span>
                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-accent-amber" />
                            <h2 className="font-headline text-xl lg:text-2xl font-semibold text-text-primary">
                                Trending Projects
                            </h2>
                            <span className="font-mono text-[11px] text-text-muted tabular-nums">
                                ({filteredProjects.length})
                            </span>
                        </div>
                    </div>
                    {filteredProjects.length > 6 && (
                        <button
                            type="button"
                            onClick={() => setShowAllTrending((v) => !v)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-primary hover:border-accent-gold/50 hover:text-accent-amber font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                            {showAllTrending ? (
                                <>
                                    <EyeOff className="w-3.5 h-3.5" /> Show Less
                                </>
                            ) : (
                                <>
                                    <Eye className="w-3.5 h-3.5" /> View All
                                </>
                            )}
                        </button>
                    )}
                </div>
                {(activeTech !== "All" ||
                    difficulty !== "All" ||
                    category !== "All" ||
                    bookmarkedOnly ||
                    query.trim()) && (
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                        {activeTech !== "All" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-gold/10 border border-accent-gold/40 font-mono text-[10px] text-accent-amber">
                                Tech: {activeTech}
                                <button
                                    type="button"
                                    onClick={() => setActiveTech("All")}
                                    aria-label="Remove technology filter"
                                    className="hover:text-text-primary cursor-pointer"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        )}
                        {difficulty !== "All" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ss-charcoal border hud-border font-mono text-[10px] text-text-secondary">
                                Level: {difficulty}
                                <button
                                    type="button"
                                    onClick={() => setDifficulty("All")}
                                    aria-label="Remove difficulty filter"
                                    className="hover:text-text-primary cursor-pointer"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        )}
                        {category !== "All" && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ss-charcoal border hud-border font-mono text-[10px] text-text-secondary">
                                Category: {category}
                                <button
                                    type="button"
                                    onClick={() => setCategory("All")}
                                    aria-label="Remove category filter"
                                    className="hover:text-text-primary cursor-pointer"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        )}
                        {bookmarkedOnly && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ss-charcoal border hud-border font-mono text-[10px] text-text-secondary">
                                Bookmarked
                                <button
                                    type="button"
                                    onClick={() => setBookmarkedOnly(false)}
                                    aria-label="Remove bookmark filter"
                                    className="hover:text-text-primary cursor-pointer"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        )}
                        {query.trim() && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ss-charcoal border hud-border font-mono text-[10px] text-text-secondary">
                                Search: “{query.trim()}”
                                <button
                                    type="button"
                                    onClick={() => setQuery("")}
                                    aria-label="Clear search"
                                    className="hover:text-text-primary cursor-pointer"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        )}
                    </div>
                )}
                {renderProjectGrid(trendingProjects, "No projects match your search and filters.")}
            </section>

            {/* F. Learning Paths */}
            <section>
                <div className="flex items-end justify-between gap-3 mb-3">
                    <div>
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-amber">
                            Roadmaps
                        </span>
                        <h2 className="font-headline text-xl lg:text-2xl font-semibold text-text-primary">
                            Project Learning Paths
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("learning-paths")}
                        className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-text-secondary hover:text-accent-amber transition-colors cursor-pointer whitespace-nowrap"
                    >
                        All Learning Paths <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {PROJECT_LEARNING_PATHS.map((card) => {
                        const path = LEARNING_PATH_BY_ID[card.pathId];
                        const prog = getPathProgress(learningPathProgress, card.pathId);
                        const pathStats = path ? getPathStats(path, prog) : null;
                        const enrolled = Boolean(prog.enrolled && pathStats);
                        const relatedCount = publishedProjects.filter((p) =>
                            p.technologies.some((t) => card.matchTech.includes(t)),
                        ).length;
                        return (
                            <article
                                key={card.pathId}
                                className="hud-card hud-card-hover rounded-2xl border overflow-hidden flex flex-col min-w-0"
                            >
                                <div className={`relative bg-gradient-to-br ${card.accent} p-4 border-b hud-border`}>
                                    <div
                                        className="absolute inset-0 opacity-60 pointer-events-none"
                                        style={{
                                            backgroundImage:
                                                "linear-gradient(rgba(253, 230, 138, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(253, 230, 138, 0.06) 1px, transparent 1px)",
                                            backgroundSize: "22px 22px",
                                        }}
                                        aria-hidden="true"
                                    />
                                    <div className="relative flex items-start justify-between gap-2">
                                        <span className="w-10 h-10 rounded-xl bg-ss-dark-roast/70 border hud-border flex items-center justify-center shrink-0">
                                            <Icon name={card.icon} className="w-5 h-5 text-accent-amber" />
                                        </span>
                                        <span className="font-mono text-[10px] font-semibold px-2 py-1 rounded-full bg-ss-dark-roast/70 border hud-border text-text-secondary whitespace-nowrap">
                                            {relatedCount} project{relatedCount === 1 ? "" : "s"}
                                        </span>
                                    </div>
                                    <h3 className="relative font-headline text-lg font-semibold text-text-primary mt-3">
                                        {card.title}
                                    </h3>
                                    <p className="relative font-body text-xs text-text-secondary leading-relaxed mt-1">
                                        {card.description}
                                    </p>
                                </div>
                                <div className="p-4 flex flex-col gap-3 flex-1">
                                    <div className="flex flex-wrap gap-1.5">
                                        {card.technologies.slice(0, 4).map((tech) => (
                                            <span
                                                key={tech}
                                                className="font-mono text-[10px] font-medium px-2 py-0.5 rounded-full bg-ss-dark-roast border hud-border text-text-secondary"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                        {card.technologies.length > 4 && (
                                            <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-ss-dark-roast border hud-border text-text-muted">
                                                +{card.technologies.length - 4}
                                            </span>
                                        )}
                                    </div>

                                    {enrolled && pathStats ? (
                                        <div>
                                            <div className="flex items-center justify-between font-mono text-[10px] text-text-muted mb-1">
                                                <span>Your progress</span>
                                                <span className="tabular-nums text-text-secondary">
                                                    {pathStats.pct}%
                                                </span>
                                            </div>
                                            <div className="h-1.5 rounded-full bg-ss-dark-roast overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-accent-gold transition-all duration-300"
                                                    style={{ width: `${pathStats.pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 font-mono text-[10px] text-text-muted">
                                            {prog.saved ? (
                                                <>
                                                    <BookmarkCheck className="w-3 h-3 text-accent-amber" /> Saved · not
                                                    enrolled
                                                </>
                                            ) : (
                                                <>
                                                    <GraduationCap className="w-3 h-3 text-accent-amber" /> Not enrolled
                                                    yet
                                                </>
                                            )}
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => openLearningPathById(card.pathId)}
                                        className="mt-auto w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-primary hover:bg-ss-slate hover:border-accent-gold/45 font-label text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        Explore Path <ArrowRight className="w-3.5 h-3.5 text-accent-amber" />
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* G. Recently Added Projects */}
            <section>
                <div className="flex items-end justify-between gap-3 mb-3">
                    <div>
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-amber">
                            Fresh
                        </span>
                        <h2 className="font-headline text-xl lg:text-2xl font-semibold text-text-primary">
                            Recently Added Projects
                        </h2>
                    </div>
                    <span className="font-mono text-[11px] text-text-muted">Sorted by publish date</span>
                </div>
                {renderProjectGrid(recentlyAdded, "No recently published projects yet.")}
            </section>

            {/* My Projects */}
            <section>
                <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
                    <div>
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-amber">
                            Personal
                        </span>
                        <h2 className="font-headline text-xl lg:text-2xl font-semibold text-text-primary">
                            My Projects
                        </h2>
                    </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                    {MY_TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setMyTab(tab.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                myTab === tab.id
                                    ? "bg-accent-gold/15 border-accent-gold/50 text-accent-amber"
                                    : "bg-ss-charcoal border-outline text-text-secondary hover:text-text-primary"
                            }`}
                        >
                            <Icon name={tab.icon} className="w-3.5 h-3.5" />
                            {tab.label}
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-ss-dark-roast border hud-border text-text-muted tabular-nums">
                                {myCounts[tab.id]}
                            </span>
                        </button>
                    ))}
                </div>

                {myTabList.length === 0 ? (
                    <div className="hud-card rounded-2xl border p-8 flex flex-col items-center gap-3 text-center">
                        <FolderGit2 className="w-8 h-8 text-accent-amber/80" />
                        <p className="font-body text-sm text-text-secondary max-w-md">{myEmptyCopy[myTab]}</p>
                        {myTab !== "saved" && (
                            <button
                                type="button"
                                onClick={() => {
                                    clearFilters();
                                    setShowAllTrending(false);
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-primary hover:bg-ss-slate text-sm font-semibold cursor-pointer"
                            >
                                Browse projects <ArrowRight className="w-4 h-4 text-accent-amber" />
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        {myTabList.map((project) => {
                            const prog = projectProgress[project.id];
                            const label =
                                myTab === "submitted"
                                    ? "Review"
                                    : myTab === "completed"
                                      ? "Continue to Submit"
                                      : myTab === "saved" && !prog
                                        ? "Start Building"
                                        : prog?.status === "completed"
                                          ? "Continue to Submit"
                                          : "Continue";
                            return (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    progress={prog}
                                    bookmarked={projectBookmarks.includes(project.id)}
                                    onOpen={() => goDetail(project.id)}
                                    onToggleBookmark={() => toggleProjectBookmark(project.id)}
                                    onContinue={() => openWorkspace(project)}
                                    continueLabel={label}
                                />
                            );
                        })}
                    </div>
                )}
            </section>

            {/* ================= Create Project modal (user) ================= */}
            {createOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close create project modal"
                        onClick={() => setCreateOpen(false)}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
                    />
                    <form
                        onSubmit={submitCreateProject}
                        className="relative z-10 w-full max-w-md hud-glass rounded-2xl border p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="font-headline text-xl font-semibold text-text-primary">Create Project</h2>
                            <button
                                type="button"
                                onClick={() => setCreateOpen(false)}
                                aria-label="Close"
                                className="text-text-muted hover:text-text-primary cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="font-body text-xs text-text-secondary leading-relaxed">
                            Start a custom project with starter files, steps and a test check. The workspace opens right
                            away.
                        </p>
                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="text-text-secondary font-medium">Project title</span>
                            <input
                                type="text"
                                required
                                value={createTitle}
                                onChange={(e) => setCreateTitle(e.target.value)}
                                placeholder="e.g. Personal Budget Planner"
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                            />
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">Technology</span>
                                <select
                                    value={createTech}
                                    onChange={(e) => setCreateTech(e.target.value as ProjectTech)}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold cursor-pointer"
                                >
                                    {PROJECT_TECHNOLOGIES.map((tech) => (
                                        <option key={tech} value={tech}>
                                            {tech}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">Difficulty</span>
                                <select
                                    value={createDifficulty}
                                    onChange={(e) => setCreateDifficulty(e.target.value as ProjectDifficulty)}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold cursor-pointer"
                                >
                                    {PROJECT_DIFFICULTIES.map((d) => (
                                        <option key={d} value={d}>
                                            {d}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="text-text-secondary font-medium">Short description</span>
                            <textarea
                                rows={3}
                                value={createDescription}
                                onChange={(e) => setCreateDescription(e.target.value)}
                                placeholder="What will you build?"
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold resize-none"
                            />
                        </label>
                        {createError && (
                            <p className="flex items-start gap-1.5 text-xs text-error">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {createError}
                            </p>
                        )}
                        <div className="flex justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => setCreateOpen(false)}
                                className="px-4 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-secondary hover:text-text-primary text-sm font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber text-sm font-semibold cursor-pointer"
                            >
                                <Plus className="w-4 h-4" /> Create & Build
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ================= Admin manager modal ================= */}
            {manageOpen && isAdmin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close project manager"
                        onClick={() => setManageOpen(false)}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
                    />
                    <div className="relative z-10 w-full max-w-3xl hud-glass rounded-2xl border p-5 lg:p-6 flex flex-col gap-4 max-h-[90vh]">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-headline text-xl font-semibold text-text-primary">
                                    Manage Projects
                                </h2>
                                <p className="font-body text-xs text-text-secondary mt-0.5">
                                    Create, edit, publish, unpublish and feature catalog projects.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAdminError("");
                                        setAdminForm(emptyAdminForm());
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber text-xs font-semibold cursor-pointer whitespace-nowrap"
                                >
                                    <Plus className="w-3.5 h-3.5" /> New Project
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setManageOpen(false)}
                                    aria-label="Close"
                                    className="text-text-muted hover:text-text-primary cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border hud-border divide-y divide-outline/30">
                            {projectCatalog.length === 0 ? (
                                <div className="p-6 text-center font-body text-sm text-text-secondary">
                                    No projects in the catalog. Use New Project to add one.
                                </div>
                            ) : (
                                projectCatalog.map((p) => (
                                    <div key={p.id} className="p-3 flex flex-wrap items-center gap-3">
                                        <ProjectThumbnail project={p} className="w-24 h-14 shrink-0" />
                                        <div className="flex-1 min-w-[160px]">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="font-title text-sm font-semibold text-text-primary break-words">
                                                    {p.title}
                                                </span>
                                                {p.featured && (
                                                    <span className="inline-flex items-center gap-1 font-mono text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full bg-accent-gold/15 border border-accent-gold/40 text-accent-amber">
                                                        <Star className="w-2.5 h-2.5" /> Featured
                                                    </span>
                                                )}
                                                <span
                                                    className={`font-mono text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded-full border ${
                                                        p.published
                                                            ? "bg-success/10 border-success/35 text-success"
                                                            : "bg-ss-charcoal border-outline text-text-muted"
                                                    }`}
                                                >
                                                    {p.published ? "Published" : "Draft"}
                                                </span>
                                                {p.userCreated && (
                                                    <span className="font-mono text-[9px] px-1.5 py-0.5 rounded-full bg-ss-charcoal border hud-border text-text-muted">
                                                        User created
                                                    </span>
                                                )}
                                            </div>
                                            <p className="font-mono text-[10px] text-text-muted mt-1 truncate">
                                                {p.id} · {p.category} · {p.difficulty} · {formatDate(p.createdAt)}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                title="Edit project"
                                                onClick={() => {
                                                    setAdminError("");
                                                    setAdminForm(toAdminForm(p));
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-ss-charcoal border border-outline text-text-secondary hover:text-accent-amber text-[11px] font-semibold cursor-pointer"
                                            >
                                                <Pencil className="w-3 h-3" /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                title={p.featured ? "Remove featured status" : "Feature this project"}
                                                onClick={() => updateCatalogProject(p.id, { featured: !p.featured })}
                                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                                                    p.featured
                                                        ? "bg-accent-gold/15 border-accent-gold/50 text-accent-amber"
                                                        : "bg-ss-charcoal border-outline text-text-secondary hover:text-accent-amber"
                                                }`}
                                            >
                                                <Star className="w-3 h-3" /> {p.featured ? "Unfeature" : "Feature"}
                                            </button>
                                            <button
                                                type="button"
                                                title={p.published ? "Unpublish project" : "Publish project"}
                                                onClick={() => updateCatalogProject(p.id, { published: !p.published })}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-ss-charcoal border border-outline text-text-secondary hover:text-text-primary text-[11px] font-semibold cursor-pointer"
                                            >
                                                {p.published ? (
                                                    <EyeOff className="w-3 h-3" />
                                                ) : (
                                                    <Eye className="w-3 h-3" />
                                                )}
                                                {p.published ? "Unpublish" : "Publish"}
                                            </button>
                                            <button
                                                type="button"
                                                title="Delete project"
                                                onClick={() => {
                                                    if (
                                                        window.confirm(
                                                            `Delete "${p.title}"? This also removes local progress for it.`,
                                                        )
                                                    ) {
                                                        deleteCatalogProject(p.id);
                                                    }
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-ss-charcoal border border-outline text-error hover:bg-error/10 text-[11px] font-semibold cursor-pointer"
                                            >
                                                <Trash2 className="w-3 h-3" /> Delete
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ================= Admin create/edit form modal ================= */}
            {adminForm && isAdmin && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close project form"
                        onClick={() => setAdminForm(null)}
                        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
                    />
                    <form
                        onSubmit={submitAdminForm}
                        className="relative z-10 w-full max-w-2xl hud-glass rounded-2xl border p-5 lg:p-6 flex flex-col gap-4 max-h-[92vh] overflow-y-auto"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <h2 className="font-headline text-xl font-semibold text-text-primary">
                                {adminForm.id ? "Edit Project" : "New Catalog Project"}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setAdminForm(null)}
                                aria-label="Close"
                                className="text-text-muted hover:text-text-primary cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
                                <span className="text-text-secondary font-medium">Title</span>
                                <input
                                    type="text"
                                    required
                                    value={adminForm.title}
                                    onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                                />
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
                                <span className="text-text-secondary font-medium">Description</span>
                                <textarea
                                    rows={2}
                                    value={adminForm.description}
                                    onChange={(e) => setAdminForm({ ...adminForm, description: e.target.value })}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold resize-none"
                                />
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">Category</span>
                                <select
                                    value={adminForm.category}
                                    onChange={(e) => setAdminForm({ ...adminForm, category: e.target.value })}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold cursor-pointer"
                                >
                                    {PROJECT_CATEGORIES.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">Difficulty</span>
                                <select
                                    value={adminForm.difficulty}
                                    onChange={(e) =>
                                        setAdminForm({ ...adminForm, difficulty: e.target.value as ProjectDifficulty })
                                    }
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold cursor-pointer"
                                >
                                    {PROJECT_DIFFICULTIES.map((d) => (
                                        <option key={d} value={d}>
                                            {d}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">Estimated duration</span>
                                <input
                                    type="text"
                                    value={adminForm.duration}
                                    onChange={(e) => setAdminForm({ ...adminForm, duration: e.target.value })}
                                    placeholder="e.g. 6–8 hours"
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                                />
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">Trending score</span>
                                <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={adminForm.trendScore}
                                    onChange={(e) =>
                                        setAdminForm({
                                            ...adminForm,
                                            trendScore: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                                        })
                                    }
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                                />
                            </label>
                        </div>

                        <div className="flex flex-col gap-2">
                            <span className="text-text-secondary text-sm font-medium">Technology tags</span>
                            <div className="flex flex-wrap gap-1.5">
                                {PROJECT_TECHNOLOGIES.map((tech) => {
                                    const selected = adminForm.technologies.includes(tech);
                                    return (
                                        <button
                                            key={tech}
                                            type="button"
                                            onClick={() =>
                                                setAdminForm({
                                                    ...adminForm,
                                                    technologies: selected
                                                        ? adminForm.technologies.filter((t) => t !== tech)
                                                        : [...adminForm.technologies, tech],
                                                })
                                            }
                                            aria-pressed={selected}
                                            className={`px-2.5 py-1.5 rounded-lg border font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                                                selected
                                                    ? "bg-accent-gold/15 border-accent-gold/50 text-accent-amber"
                                                    : "bg-ss-charcoal border-outline/70 text-text-secondary hover:text-text-primary"
                                            }`}
                                        >
                                            {tech}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Thumbnail upload */}
                        <div className="flex flex-col gap-2">
                            <span className="text-text-secondary text-sm font-medium">Thumbnail</span>
                            <div className="flex flex-wrap items-center gap-2">
                                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-primary hover:bg-ss-slate text-xs font-semibold cursor-pointer">
                                    <Upload className="w-3.5 h-3.5 text-accent-amber" /> Upload image
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleAdminFileUpload}
                                    />
                                </label>
                                <input
                                    type="text"
                                    value={adminForm.thumbnail.startsWith("data:") ? "" : adminForm.thumbnail}
                                    onChange={(e) => setAdminForm({ ...adminForm, thumbnail: e.target.value })}
                                    placeholder="Or paste an image URL"
                                    className="flex-1 min-w-[180px] rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                                />
                                {adminForm.thumbnail && (
                                    <button
                                        type="button"
                                        onClick={() => setAdminForm({ ...adminForm, thumbnail: "" })}
                                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-secondary hover:text-error text-xs font-semibold cursor-pointer"
                                    >
                                        <X className="w-3.5 h-3.5" /> Remove
                                    </button>
                                )}
                            </div>
                            <div className="h-20 w-36 rounded-lg border hud-border bg-ss-dark-roast overflow-hidden flex items-center justify-center">
                                {adminForm.thumbnail ? (
                                    <img
                                        src={adminForm.thumbnail}
                                        alt="Project thumbnail preview"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <span className="flex flex-col items-center gap-1 text-text-muted font-mono text-[10px]">
                                        <ImageIcon className="w-4 h-4" /> Auto preview
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">
                                    Learning objectives (one per line)
                                </span>
                                <textarea
                                    rows={3}
                                    value={adminForm.learningObjectives}
                                    onChange={(e) => setAdminForm({ ...adminForm, learningObjectives: e.target.value })}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent-gold resize-y"
                                />
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">
                                    Features to implement (one per line)
                                </span>
                                <textarea
                                    rows={3}
                                    value={adminForm.features}
                                    onChange={(e) => setAdminForm({ ...adminForm, features: e.target.value })}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent-gold resize-y"
                                />
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
                                <span className="text-text-secondary font-medium">Requirements (one per line)</span>
                                <textarea
                                    rows={3}
                                    value={adminForm.requirements}
                                    onChange={(e) => setAdminForm({ ...adminForm, requirements: e.target.value })}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent-gold resize-y"
                                />
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
                                <span className="text-text-secondary font-medium">
                                    Steps (title, description, then one instruction per line; separate steps with a line
                                    containing ---)
                                </span>
                                <textarea
                                    rows={5}
                                    value={adminForm.steps}
                                    onChange={(e) => setAdminForm({ ...adminForm, steps: e.target.value })}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 font-mono text-[11px] text-text-primary focus:outline-none focus:border-accent-gold resize-y"
                                />
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">Starter files (JSON)</span>
                                <textarea
                                    rows={6}
                                    value={adminForm.starterFiles}
                                    onChange={(e) => setAdminForm({ ...adminForm, starterFiles: e.target.value })}
                                    spellCheck={false}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 font-mono text-[11px] text-text-primary focus:outline-none focus:border-accent-gold resize-y"
                                />
                            </label>
                            <label className="flex flex-col gap-1.5 text-sm">
                                <span className="text-text-secondary font-medium">Test cases (JSON array)</span>
                                <textarea
                                    rows={6}
                                    value={adminForm.testCases}
                                    onChange={(e) => setAdminForm({ ...adminForm, testCases: e.target.value })}
                                    spellCheck={false}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 font-mono text-[11px] text-text-primary focus:outline-none focus:border-accent-gold resize-y"
                                />
                            </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                            <label className="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={adminForm.published}
                                    onChange={(e) => setAdminForm({ ...adminForm, published: e.target.checked })}
                                    className="accent-[#f59e0b] w-4 h-4"
                                />
                                Published
                            </label>
                            <label className="inline-flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={adminForm.featured}
                                    onChange={(e) => setAdminForm({ ...adminForm, featured: e.target.checked })}
                                    className="accent-[#f59e0b] w-4 h-4"
                                />
                                Featured on Project Hub
                            </label>
                        </div>

                        {adminError && (
                            <p className="flex items-start gap-1.5 text-xs text-error">
                                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {adminError}
                            </p>
                        )}

                        <div className="flex justify-end gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => setAdminForm(null)}
                                className="px-4 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-secondary hover:text-text-primary text-sm font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber text-sm font-semibold cursor-pointer"
                            >
                                {adminForm.id ? "Save Changes" : "Create Project"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
