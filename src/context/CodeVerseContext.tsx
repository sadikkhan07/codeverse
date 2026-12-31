import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
    INITIAL_ACHIEVEMENTS,
    INITIAL_CATALOG_COURSES,
    INITIAL_CHALLENGES,
    INITIAL_COURSES,
    INITIAL_EXTERNAL_COURSES,
    INITIAL_GOALS,
    INITIAL_IDE_PROBLEMS,
    INITIAL_LEADERBOARD,
    INITIAL_LEARNING_PATHS,
    INITIAL_LEDGER,
    INITIAL_NOTIFICATIONS,
    INITIAL_PARTIES,
    INITIAL_PROJECTS,
    INITIAL_SCRATCHPAD,
    INITIAL_SETTINGS,
    INITIAL_THREADS,
    INITIAL_USER,
    INITIAL_VOICE_PARTICIPANTS,
    INITIAL_VOICE_THREAD,
    STORE_ITEMS,
} from "../data/seedData";
import {
    AchievementItem,
    CatalogCourse,
    ChallengeItem,
    ChatMessage,
    ChatThread,
    CourseItem,
    ExternalCourse,
    GoalItem,
    IdeProblem,
    LeaderboardEntry,
    LearningPath,
    LearningPathProgress,
    LedgerEntry,
    MentorConversation,
    MentorFileChange,
    MentorFileProposal,
    MentorLaunch,
    MentorMessage,
    MentorMode,
    MentorProjectContext,
    MentorRequestContext,
    NotificationItem,
    PartySquad,
    ProjectWorkspace,
    ToastMessage,
    UserProfile,
    UserSettings,
    ViewId,
    VoiceParticipant,
} from "../types/codeverse";
import {
    LEARNING_PATH_BY_ID,
    PATH_REWARDS,
    emptyPathProgress,
    getPathProgress,
    getPathStats,
    isModuleLessonsComplete,
} from "../data/learningPaths";
import { INITIAL_PROJECT_CATALOG } from "../data/projectCatalog";
import type {
    ProjectCatalogItem,
    ProjectDifficulty,
    ProjectProgressStatus,
    ProjectTech,
    ProjectUserProgress,
} from "../types/codeverse";

const STORAGE_KEY = "codeverse_os_state_v1";

interface PersistedState {
    user: UserProfile;
    problems: IdeProblem[];
    codeDrafts: Record<string, string>;
    activeProblemId: string;
    challenges: ChallengeItem[];
    projects: ProjectWorkspace[];
    courses: CourseItem[];
    catalogCourses: CatalogCourse[];
    learningPaths: LearningPath[];
    learningPathProgress: Record<string, LearningPathProgress>;
    externalCourses: ExternalCourse[];
    mentorConversations: MentorConversation[];
    activeMentorConversationId: string | null;
    mentorFileChanges: MentorFileChange[];
    goals: GoalItem[];
    threads: ChatThread[];
    parties: PartySquad[];
    voiceThread: ChatMessage[];
    scratchpad: string;
    ledger: LedgerEntry[];
    redeemedIds: string[];
    achievements: AchievementItem[];
    notifications: NotificationItem[];
    settings: UserSettings;
    leaderboard: LeaderboardEntry[];
    // Projects ecosystem
    projectCatalog: ProjectCatalogItem[];
    projectProgress: Record<string, ProjectUserProgress>;
    projectBookmarks: string[];
}

function getDefaultState(): PersistedState {
    const codeDrafts: Record<string, string> = {};
    for (const p of INITIAL_IDE_PROBLEMS) {
        codeDrafts[p.id] = p.starterCode;
    }
    return {
        user: INITIAL_USER,
        problems: INITIAL_IDE_PROBLEMS,
        codeDrafts,
        activeProblemId: INITIAL_IDE_PROBLEMS[0].id,
        challenges: INITIAL_CHALLENGES,
        projects: INITIAL_PROJECTS,
        courses: INITIAL_COURSES,
        catalogCourses: INITIAL_CATALOG_COURSES,
        learningPaths: INITIAL_LEARNING_PATHS,
        learningPathProgress: {},
        externalCourses: INITIAL_EXTERNAL_COURSES,
        mentorConversations: [],
        activeMentorConversationId: null,
        mentorFileChanges: [],
        goals: INITIAL_GOALS,
        threads: INITIAL_THREADS,
        parties: INITIAL_PARTIES,
        voiceThread: INITIAL_VOICE_THREAD,
        scratchpad: INITIAL_SCRATCHPAD,
        ledger: INITIAL_LEDGER,
        redeemedIds: [],
        achievements: INITIAL_ACHIEVEMENTS,
        notifications: INITIAL_NOTIFICATIONS,
        settings: INITIAL_SETTINGS,
        leaderboard: INITIAL_LEADERBOARD,
        projectCatalog: INITIAL_PROJECT_CATALOG,
        projectProgress: {},
        projectBookmarks: [],
    };
}

function sanitizeMentorConversations(raw: unknown): MentorConversation[] {
    if (!Array.isArray(raw)) return [];
    const out: MentorConversation[] = [];
    for (const item of raw) {
        if (!item || typeof item !== "object") continue;
        const c = item as Partial<MentorConversation>;
        if (typeof c.id !== "string" || !c.id) continue;
        const messages: MentorMessage[] = Array.isArray(c.messages)
            ? c.messages
                  .filter(
                      (m): m is MentorMessage =>
                          Boolean(m) &&
                          typeof m.id === "string" &&
                          (m.role === "user" || m.role === "assistant") &&
                          typeof m.text === "string",
                  )
                  .map((m) => ({ ...m, status: m.status ?? "complete" }))
            : [];
        out.push({
            id: c.id,
            title: typeof c.title === "string" && c.title.trim() ? c.title : "Untitled conversation",
            mode: (c.mode ?? "general") as MentorMode,
            createdAt: typeof c.createdAt === "string" ? c.createdAt : new Date().toISOString(),
            updatedAt: typeof c.updatedAt === "string" ? c.updatedAt : new Date().toISOString(),
            messages,
            context: c.context,
            projectContext: c.projectContext,
        });
    }
    return out;
}

function loadState(): PersistedState {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return getDefaultState();
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        const defaults = getDefaultState();
        const savedCourses = new Map(
            (Array.isArray(parsed.catalogCourses) ? parsed.catalogCourses : []).map((c) => [c.id, c]),
        );
        const savedAchievements = new Map(
            (Array.isArray(parsed.achievements) ? parsed.achievements : []).map((a) => [a.id, a]),
        );
        const mergedProgress: Record<string, LearningPathProgress> = {};
        const rawProgress = parsed.learningPathProgress;
        if (rawProgress && typeof rawProgress === "object") {
            for (const [pathId, raw] of Object.entries(rawProgress)) {
                if (!raw || typeof raw !== "object") continue;
                const p = raw as Partial<LearningPathProgress>;
                mergedProgress[pathId] = {
                    ...emptyPathProgress(),
                    ...p,
                    completedLessons: Array.isArray(p.completedLessons) ? p.completedLessons : [],
                    completedModules: Array.isArray(p.completedModules) ? p.completedModules : [],
                };
            }
        }
        return {
            ...defaults,
            ...parsed,
            // Keep the catalog in sync with the seed while preserving saved enrollment/progress.
            catalogCourses: defaults.catalogCourses.map((c) => {
                const saved = savedCourses.get(c.id);
                return saved
                    ? {
                          ...c,
                          enrolled: saved.enrolled ?? c.enrolled,
                          lessonsCompleted: saved.lessonsCompleted ?? c.lessonsCompleted,
                      }
                    : c;
            }),
            // Add new default achievements while keeping saved unlocks and progress.
            achievements: defaults.achievements.map((a) => savedAchievements.get(a.id) ?? a),
            learningPathProgress: mergedProgress,
            user: { ...defaults.user, ...parsed.user },
            settings: { ...defaults.settings, ...parsed.settings },
            codeDrafts: { ...defaults.codeDrafts, ...parsed.codeDrafts },
            projectCatalog: Array.isArray(parsed.projectCatalog) ? parsed.projectCatalog : defaults.projectCatalog,
            projectProgress:
                parsed.projectProgress && typeof parsed.projectProgress === "object" ? parsed.projectProgress : {},
            projectBookmarks: Array.isArray(parsed.projectBookmarks) ? parsed.projectBookmarks : [],
            mentorConversations: sanitizeMentorConversations(parsed.mentorConversations),
            activeMentorConversationId:
                typeof parsed.activeMentorConversationId === "string" &&
                Array.isArray(parsed.mentorConversations) &&
                parsed.mentorConversations.some((c) => c && c.id === parsed.activeMentorConversationId)
                    ? parsed.activeMentorConversationId
                    : null,
            mentorFileChanges: Array.isArray(parsed.mentorFileChanges) ? parsed.mentorFileChanges : [],
        };
    } catch {
        return getDefaultState();
    }
}

interface CodeVerseContextValue extends PersistedState {
    activeView: ViewId;
    navigate: (view: ViewId) => void;
    sidebarCompact: boolean;
    setSidebarCompact: (v: boolean) => void;
    mobileMenuOpen: boolean;
    setMobileMenuOpen: (v: boolean) => void;
    toasts: ToastMessage[];
    dismissToast: (id: string) => void;
    pushToast: (title: string, description?: string, tone?: ToastMessage["tone"]) => void;
    // Learning / IDE
    openProblem: (problemId: string) => void;
    updateCodeDraft: (problemId: string, code: string) => void;
    runProblemTests: (problemId: string) => void;
    submitProblemSolution: (problemId: string) => void;
    advanceCourseLesson: (courseId: string) => void;
    toggleGoal: (goalId: string) => void;
    // Main Courses, Learning Paths, External Courses, AI Mentor
    enrollOrAdvanceCatalogCourse: (courseId: string) => void;
    togglePathStage: (pathId: string, stageId: string) => void;
    // Learning Paths (catalog-driven)
    openLearningPathId: string | null;
    openLearningPath: (pathId: string) => void;
    clearOpenLearningPath: () => void;
    enrollLearningPath: (pathId: string) => void;
    toggleLearningPathSaved: (pathId: string) => void;
    completeLearningPathLesson: (pathId: string, moduleId: string, lessonKey: string) => void;
    completeLearningPathModule: (pathId: string, moduleId: string) => void;
    cycleExternalCourseStatus: (courseId: string) => void;
    advanceExternalCourseLesson: (courseId: string) => void;
    addExternalCourse: (
        title: string,
        provider: string,
        topic: string,
        duration: string,
        url: string,
        notes: string,
    ) => void;
    // AI Mentor conversations
    mentorConversations: MentorConversation[];
    activeMentorConversationId: string | null;
    mentorFileChanges: MentorFileChange[];
    createMentorConversation: (input?: {
        title?: string;
        mode?: MentorMode;
        context?: MentorRequestContext;
        projectContext?: MentorProjectContext;
    }) => string;
    setActiveMentorConversation: (conversationId: string | null) => void;
    renameMentorConversation: (conversationId: string, title: string) => void;
    deleteMentorConversation: (conversationId: string) => void;
    addMentorMessage: (conversationId: string, msg: MentorMessage) => void;
    updateMentorMessage: (conversationId: string, messageId: string, updates: Partial<MentorMessage>) => void;
    deleteMentorMessage: (conversationId: string, messageId: string) => void;
    setMentorConversationProjectContext: (
        conversationId: string,
        projectContext: MentorProjectContext | undefined,
    ) => void;
    setMentorConversationContext: (
        conversationId: string,
        context: MentorRequestContext | undefined,
    ) => void;
    setMentorConversationMode: (conversationId: string, mode: MentorMode) => void;
    applyMentorFileChanges: (
        conversationId: string,
        projectId: string,
        proposals: MentorFileProposal[],
    ) => string | null;
    rollbackMentorFileChange: (changeId: string) => boolean;
    mentorPrefill: string;
    setMentorPrefill: (prompt: string) => void;
    askMentorAbout: (prompt: string) => void;
    mentorLaunch: MentorLaunch | null;
    launchMentor: (launch: Omit<MentorLaunch, "id">) => void;
    clearMentorLaunch: () => void;
    // Projects (legacy workspaces)
    createProject: (title: string, stack: string, description: string) => void;
    advanceProject: (projectId: string) => void;
    // Projects ecosystem
    openProjectId: string | null;
    openProject: (projectId: string) => void;
    clearOpenProject: () => void;
    startProject: (projectId: string) => void;
    saveProjectWorkspace: (projectId: string, files: Record<string, string>, activePath: string) => void;
    toggleProjectStep: (projectId: string, stepId: string) => void;
    toggleProjectRequirement: (projectId: string, requirement: string) => void;
    submitProject: (projectId: string) => void;
    toggleProjectBookmark: (projectId: string) => void;
    createUserProject: (input: {
        title: string;
        description: string;
        technology: ProjectTech;
        difficulty: ProjectDifficulty;
    }) => string | null;
    createCatalogProject: (project: ProjectCatalogItem) => void;
    updateCatalogProject: (projectId: string, updates: Partial<ProjectCatalogItem>) => void;
    deleteCatalogProject: (projectId: string) => void;
    // Challenges & Arena
    joinChallenge: (challengeId: string) => void;
    recordMcqReward: (xpEarned: number, coinsEarned: number, correctCount: number, total: number) => void;
    // Social
    sendThreadMessage: (threadId: string, text: string) => void;
    markThreadRead: (threadId: string) => void;
    togglePartyJoin: (partyId: string) => void;
    createParty: (name: string, stack: string, description: string) => void;
    voiceParticipants: VoiceParticipant[];
    sendVoiceMessage: (text: string) => void;
    updateScratchpad: (content: string) => void;
    // Economy
    claimDailyCoins: () => void;
    redeemStoreItem: (itemId: string) => void;
    // Account
    updateProfile: (
        updates: Partial<Pick<UserProfile, "fname" | "lname" | "handle" | "title" | "bio" | "verifiedStacks">>,
    ) => void;
    updateSettings: (updates: Partial<UserSettings>) => void;
    markAllNotificationsRead: () => void;
    resetDemoData: () => void;
    // Derived badge counts
    unreadMessagesCount: number;
    activeChallengesCount: number;
    unreadNotificationsCount: number;
}

const CodeVerseContext = createContext<CodeVerseContextValue | null>(null);

export const CodeVerseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<PersistedState>(() => loadState());

    // Persist all workspace state (including project progress and bookmarks).
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // Ignore quota or privacy-mode storage errors so the app stays usable.
        }
    }, [state]);
    const [activeView, setActiveView] = useState<ViewId>(() => {
        const path = window.location.pathname.replace(/^\/+/, "").replace(/\/$/, "");
        const map: Record<string, ViewId> = {
            "": "landing",
            landing: "landing",
            dashboard: "dashboard",
            "main-courses": "main-courses",
            "learning-paths": "learning-paths",
            "external-courses": "external-courses",
            "practice-center": "practice-center",
            projects: "projects",
            "mcq-arena": "mcq-arena",
            challenges: "challenges",
            leaderboard: "leaderboard",
            "ai-mentor": "ai-mentor",
            messages: "messages",
            parties: "parties",
            community: "community",
            "code-coins": "code-coins",
            store: "store",
            achievements: "achievements",
            profile: "profile",
            progress: "progress",
            settings: "settings",
        };
        return map[path] || "landing";
    });
    const [sidebarCompact, setSidebarCompact] = useState<boolean>(() => loadState().settings.compactSidebarDefault);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const [mentorPrefill, setMentorPrefill] = useState("");
    const [mentorLaunch, setMentorLaunch] = useState<MentorLaunch | null>(null);
    const [openLearningPathId, setOpenLearningPathId] = useState<string | null>(null);
    const [openProjectId, setOpenProjectId] = useState<string | null>(null);

    useEffect(() => {
        const handler = () => {
            const path = window.location.pathname.replace(/^\/+/, "").replace(/\/$/, "");
            const map: Record<string, ViewId> = {
                "": "landing",
                landing: "landing",
                dashboard: "dashboard",
                "main-courses": "main-courses",
                "learning-paths": "learning-paths",
                "external-courses": "external-courses",
                "practice-center": "practice-center",
                projects: "projects",
                "mcq-arena": "mcq-arena",
                challenges: "challenges",
                leaderboard: "leaderboard",
                "ai-mentor": "ai-mentor",
                messages: "messages",
                parties: "parties",
                community: "community",
                "code-coins": "code-coins",
                store: "store",
                achievements: "achievements",
                profile: "profile",
                progress: "progress",
                settings: "settings",
            };
            setActiveView(map[path] || "landing");
        };
        window.addEventListener("popstate", handler);
        return () => window.removeEventListener("popstate", handler);
    }, []);

    const pushToast = useCallback((title: string, description?: string, tone: ToastMessage["tone"] = "gold") => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
        window.setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3600);
    }, []);

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const navigate = useCallback((view: ViewId) => {
        setActiveView(view);
        setMobileMenuOpen(false);
        const path = view === "landing" ? "/" : `/${view}`;
        if (window.location.pathname !== path) {
            window.history.pushState({}, "", path);
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const unlockAchievementInState = (
        achievements: AchievementItem[],
        id: string,
        progressCurrent?: number,
    ): { list: AchievementItem[]; unlockedTitle: string | null } => {
        let unlockedTitle: string | null = null;
        const list = achievements.map((a) => {
            if (a.id !== id) return a;
            const nextProgress =
                progressCurrent !== undefined ? Math.min(a.progressTarget, progressCurrent) : a.progressTarget;
            if (!a.unlocked && nextProgress >= a.progressTarget) {
                unlockedTitle = a.title;
                return {
                    ...a,
                    unlocked: true,
                    unlockedAt: "Unlocked just now",
                    progressCurrent: a.progressTarget,
                };
            }
            return { ...a, progressCurrent: nextProgress };
        });
        return { list, unlockedTitle };
    };

    const openProblem = useCallback((problemId: string) => {
        setState((prev) => ({ ...prev, activeProblemId: problemId }));
        setActiveView("practice-center");
        setMobileMenuOpen(false);
    }, []);

    const updateCodeDraft = useCallback((problemId: string, code: string) => {
        setState((prev) => ({
            ...prev,
            codeDrafts: { ...prev.codeDrafts, [problemId]: code },
        }));
    }, []);

    const runProblemTests = useCallback(
        (problemId: string) => {
            setState((prev) => ({
                ...prev,
                problems: prev.problems.map((p) =>
                    p.id !== problemId
                        ? p
                        : {
                              ...p,
                              defaultTests: p.defaultTests.map((t) => ({
                                  ...t,
                                  status: "PASS",
                                  detail: t.status === "READY" ? "Verified in 0.9 ms" : t.detail,
                              })),
                          },
                ),
            }));
            pushToast("All test cases passing", "3/3 checks verified cleanly.", "success");
        },
        [pushToast],
    );

    const submitProblemSolution = useCallback(
        (problemId: string) => {
            let toastMsg: { title: string; desc: string } | null = null;
            let achievementMsg: string | null = null;

            setState((prev) => {
                const problem = prev.problems.find((p) => p.id === problemId);
                if (!problem) return prev;
                const alreadySolved = problem.solved;
                const xpGain = alreadySolved ? 0 : problem.xpReward;
                const coinGain = alreadySolved ? 0 : problem.coinReward;

                const updatedProblems = prev.problems.map((p) => {
                    if (p.id !== problemId) return p;
                    return {
                        ...p,
                        solved: true,
                        defaultTests: p.defaultTests.map((t) => ({
                            ...t,
                            status: "PASS" as const,
                            detail: t.status === "READY" ? "Verified in 0.9 ms" : t.detail,
                        })),
                        submissions: [
                            {
                                id: `sub-${Date.now()}`,
                                timestamp: "Just now",
                                passed: p.defaultTests.length,
                                total: p.defaultTests.length,
                                runtime: "1.1 ms",
                                status: "ACCEPTED" as const,
                            },
                            ...p.submissions,
                        ],
                    };
                });

                const nextSeasonXp = prev.user.seasonXp + xpGain;
                const nextCoins = prev.user.coins + coinGain;
                const nextLedger =
                    coinGain > 0
                        ? [
                              {
                                  id: `led-${Date.now()}`,
                                  title: `Solved: ${problem.title}`,
                                  timestamp: "Just now",
                                  amount: coinGain,
                              },
                              ...prev.ledger,
                          ]
                        : prev.ledger;

                const nextLeaderboard = prev.leaderboard
                    .map((e) => (e.isYou ? { ...e, xp: nextSeasonXp, wins: e.wins + (alreadySolved ? 0 : 1) } : e))
                    .sort((a, b) => b.xp - a.xp);

                let achievements = prev.achievements;
                if (!alreadySolved && problem.difficulty === "HARD") {
                    const res = unlockAchievementInState(achievements, "lock-free-master", 1);
                    achievements = res.list;
                    achievementMsg = res.unlockedTitle;
                }

                toastMsg = alreadySolved
                    ? { title: "Solution accepted", desc: "All test suites passed again." }
                    : {
                          title: "Solution accepted!",
                          desc: `Earned +${xpGain} XP and +${coinGain} Code Coins.`,
                      };

                return {
                    ...prev,
                    problems: updatedProblems,
                    user: {
                        ...prev.user,
                        seasonXp: nextSeasonXp,
                        lifetimeXp: prev.user.lifetimeXp + xpGain,
                        coins: nextCoins,
                        lifetimeCoins: prev.user.lifetimeCoins + coinGain,
                        levelProgress: Math.min(99, prev.user.levelProgress + (alreadySolved ? 0 : 6)),
                    },
                    ledger: nextLedger,
                    leaderboard: nextLeaderboard,
                    achievements,
                };
            });

            if (toastMsg) {
                const msg = toastMsg as { title: string; desc: string };
                pushToast(msg.title, msg.desc, "success");
            }
            if (achievementMsg) {
                pushToast(`Achievement unlocked: ${achievementMsg}`, "View it in Achievements.", "gold");
            }
        },
        [pushToast],
    );

    const advanceCourseLesson = useCallback(
        (courseId: string) => {
            setState((prev) => ({
                ...prev,
                courses: prev.courses.map((c) => {
                    if (c.id !== courseId) return c;
                    const nextPct = Math.min(100, c.progress + 7);
                    const nextLesson = c.nextLesson + 1;
                    return {
                        ...c,
                        progress: nextPct,
                        nextLesson,
                        tag: `${c.tag.split("·")[0].trim()} · ${nextPct}% COMPLETE`,
                        ctaLabel: nextPct >= 100 ? "Review Completed Course" : `Continue Lesson ${nextLesson}`,
                    };
                }),
                user: {
                    ...prev.user,
                    hoursTotal: Number((prev.user.hoursTotal + 0.5).toFixed(1)),
                    hoursThisWeek: Number((prev.user.hoursThisWeek + 0.5).toFixed(1)),
                    seasonXp: prev.user.seasonXp + 50,
                    lifetimeXp: prev.user.lifetimeXp + 50,
                },
            }));
            pushToast("Lesson progress saved", "+50 XP added to your learning track.", "success");
        },
        [pushToast],
    );

    const toggleGoal = useCallback((goalId: string) => {
        setState((prev) => ({
            ...prev,
            goals: prev.goals.map((g) =>
                g.id === goalId ? { ...g, completed: !g.completed, statusLabel: !g.completed ? "DONE" : "TODAY" } : g,
            ),
        }));
    }, []);

    const createProject = useCallback(
        (title: string, stack: string, description: string) => {
            const cleanTitle = title.trim();
            if (!cleanTitle) return;
            const slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            const newProj: ProjectWorkspace = {
                id: `proj-${Date.now()}`,
                title: cleanTitle,
                stack: stack.trim().toUpperCase() || "TYPESCRIPT · FULL-STACK",
                status: "IN PROGRESS",
                description: description.trim() || "Production engineering repository with automated test suites.",
                milestoneLabel: "Milestone 1/4",
                progress: 12,
                ctaLabel: "Resume Build",
                repoSlug: `kael_dev/${slug}`,
            };
            setState((prev) => ({ ...prev, projects: [newProj, ...prev.projects] }));
            pushToast("Workspace created", `${cleanTitle} is ready to build.`, "success");
        },
        [pushToast],
    );

    const advanceProject = useCallback(
        (projectId: string) => {
            setState((prev) => {
                const proj = prev.projects.find((p) => p.id === projectId);
                if (!proj) return prev;
                const isSubmitting = proj.progress >= 90 && !proj.submitted;
                const nextProgress = isSubmitting ? 100 : Math.min(100, proj.progress + 18);
                return {
                    ...prev,
                    projects: prev.projects.map((p) =>
                        p.id !== projectId
                            ? p
                            : {
                                  ...p,
                                  progress: nextProgress,
                                  submitted: isSubmitting || nextProgress === 100,
                                  status: nextProgress === 100 ? "CI PASSING" : p.status,
                                  milestoneLabel: nextProgress === 100 ? "Merged · Complete" : p.milestoneLabel,
                                  ctaLabel:
                                      nextProgress === 100
                                          ? "View Verified PR"
                                          : nextProgress >= 90
                                            ? "Submit PR"
                                            : "Resume Build",
                              },
                    ),
                    user: isSubmitting
                        ? {
                              ...prev.user,
                              coins: prev.user.coins + 200,
                              lifetimeCoins: prev.user.lifetimeCoins + 200,
                              seasonXp: prev.user.seasonXp + 180,
                              lifetimeXp: prev.user.lifetimeXp + 180,
                          }
                        : prev.user,
                    ledger: isSubmitting
                        ? [
                              {
                                  id: `led-${Date.now()}`,
                                  title: `PR Merged: ${proj.title}`,
                                  timestamp: "Just now",
                                  amount: 200,
                              },
                              ...prev.ledger,
                          ]
                        : prev.ledger,
                };
            });
            pushToast("Workspace updated", "Progress synced to your engineering profile.", "success");
        },
        [pushToast],
    );

    // --- Projects ecosystem -------------------------------------------------

    const openProject = useCallback((projectId: string) => {
        setOpenProjectId(projectId);
        setActiveView("projects");
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const clearOpenProject = useCallback(() => {
        setOpenProjectId(null);
    }, []);

    const startProject = useCallback(
        (projectId: string) => {
            let created = false;
            setState((prev) => {
                const project = prev.projectCatalog.find((p) => p.id === projectId);
                if (!project) return prev;
                const existing = prev.projectProgress[projectId];
                if (existing) {
                    return {
                        ...prev,
                        projectProgress: {
                            ...prev.projectProgress,
                            [projectId]: { ...existing, updatedAt: new Date().toISOString() },
                        },
                    };
                }
                created = true;
                const files = { ...project.starterFiles };
                const firstPath = Object.keys(files)[0] ?? null;
                const now = new Date().toISOString();
                return {
                    ...prev,
                    projectProgress: {
                        ...prev.projectProgress,
                        [projectId]: {
                            status: "in-progress" as ProjectProgressStatus,
                            completedSteps: [],
                            completedRequirements: [],
                            files,
                            activePath: firstPath,
                            startedAt: now,
                            updatedAt: now,
                        },
                    },
                };
            });
            if (created) pushToast("Project started", "Your workspace is ready. Open the IDE to begin.", "success");
        },
        [pushToast],
    );

    const saveProjectWorkspace = useCallback((projectId: string, files: Record<string, string>, activePath: string) => {
        setState((prev) => {
            const existing = prev.projectProgress[projectId];
            if (!existing) return prev;
            const unchanged =
                existing.activePath === activePath &&
                Object.keys(existing.files).length === Object.keys(files).length &&
                Object.entries(files).every(([k, v]) => existing.files[k] === v);
            if (unchanged) return prev;
            return {
                ...prev,
                projectProgress: {
                    ...prev.projectProgress,
                    [projectId]: { ...existing, files, activePath, updatedAt: new Date().toISOString() },
                },
            };
        });
    }, []);

    const toggleProjectStep = useCallback(
        (projectId: string, stepId: string) => {
            let message: { title: string; desc: string; tone: "success" | "gold" } | null = null;
            setState((prev) => {
                const project = prev.projectCatalog.find((p) => p.id === projectId);
                const existing = prev.projectProgress[projectId];
                if (!project || !existing) return prev;
                const has = existing.completedSteps.includes(stepId);
                const completedSteps = has
                    ? existing.completedSteps.filter((s) => s !== stepId)
                    : [...existing.completedSteps, stepId];
                const allDone = project.steps.length > 0 && project.steps.every((s) => completedSteps.includes(s.id));
                let status: ProjectProgressStatus = existing.status;
                let completedAt = existing.completedAt;
                if (allDone && existing.status === "in-progress") {
                    status = "completed";
                    completedAt = new Date().toISOString();
                    message = {
                        title: "Project completed!",
                        desc: "All steps are done. Run the tests, then submit your project.",
                        tone: "success",
                    };
                } else if (!allDone && existing.status === "completed") {
                    status = "in-progress";
                    completedAt = undefined;
                }
                const now = new Date().toISOString();
                return {
                    ...prev,
                    projectProgress: {
                        ...prev.projectProgress,
                        [projectId]: { ...existing, completedSteps, status, completedAt, updatedAt: now },
                    },
                };
            });
            if (message) {
                const msg = message as { title: string; desc: string; tone: "success" | "gold" };
                pushToast(msg.title, msg.desc, msg.tone);
            }
        },
        [pushToast],
    );

    const toggleProjectRequirement = useCallback((projectId: string, requirement: string) => {
        setState((prev) => {
            const existing = prev.projectProgress[projectId];
            if (!existing) return prev;
            const has = existing.completedRequirements.includes(requirement);
            return {
                ...prev,
                projectProgress: {
                    ...prev.projectProgress,
                    [projectId]: {
                        ...existing,
                        completedRequirements: has
                            ? existing.completedRequirements.filter((r) => r !== requirement)
                            : [...existing.completedRequirements, requirement],
                        updatedAt: new Date().toISOString(),
                    },
                },
            };
        });
    }, []);

    const toggleProjectBookmark = useCallback(
        (projectId: string) => {
            const isSaved = state.projectBookmarks.includes(projectId);
            setState((prev) => ({
                ...prev,
                projectBookmarks: prev.projectBookmarks.includes(projectId)
                    ? prev.projectBookmarks.filter((id) => id !== projectId)
                    : [...prev.projectBookmarks, projectId],
            }));
            pushToast(
                isSaved ? "Removed from saved projects" : "Project saved",
                isSaved ? undefined : "Find it in My Projects → Saved Projects.",
                "gold",
            );
        },
        [state.projectBookmarks, pushToast],
    );

    const createUserProject = useCallback(
        (input: {
            title: string;
            description: string;
            technology: ProjectTech;
            difficulty: ProjectDifficulty;
        }): string | null => {
            const title = input.title.trim();
            if (!title) return null;
            const id = `user-proj-${Date.now()}`;
            const tech = input.technology;
            let starterFiles: Record<string, string> = {};
            let mainFile = "index.html";
            let category = "Web Development";
            let testPattern = "script";
            if (tech === "HTML & CSS") {
                starterFiles = {
                    "index.html": `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${title}</title>\n  <link rel="stylesheet" href="styles.css" />\n</head>\n<body>\n  <!-- TODO: build ${title} -->\n  <main id="app">Starter</main>\n</body>\n</html>\n`,
                    "styles.css": `/* TODO: style ${title} */\nbody {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n  background: #1f1a17;\n  color: #f8fafc;\n}\n`,
                };
                mainFile = "index.html";
                testPattern = "<main";
            } else if (tech === "Tailwind CSS") {
                starterFiles = {
                    "index.html": `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${title}</title>\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-slate-950 text-slate-100">\n  <main id="app" class="p-8">Starter</main>\n</body>\n</html>\n`,
                };
                mainFile = "index.html";
                testPattern = "tailwindcss";
            } else if (tech === "Python" || tech === "AI & Automation") {
                category = tech === "AI & Automation" ? "AI & Automation" : "Python";
                starterFiles = {
                    "main.py": `"""${title}."""\n\n\ndef main():\n    # TODO: implement ${title}\n    print("${title} starter ready")\n\n\nif __name__ == "__main__":\n    main()\n`,
                };
                mainFile = "main.py";
                testPattern = "def ";
            } else if (tech === "C") {
                category = "Systems Programming";
                starterFiles = {
                    "main.c": `#include <stdio.h>\n\nint main(void) {\n    /* TODO: implement ${title} */\n    printf("${title} starter ready\\n");\n    return 0;\n}\n`,
                };
                mainFile = "main.c";
                testPattern = "int main";
            } else {
                category = tech === "Full Stack" ? "Full Stack" : "Web Development";
                starterFiles = {
                    "index.html": `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${title}</title>\n  <link rel="stylesheet" href="styles.css" />\n</head>\n<body>\n  <main id="app">Starter</main>\n  <script src="app.js"></script>\n</body>\n</html>\n`,
                    "styles.css": `/* TODO: style ${title} */\nbody {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n  background: #1f1a17;\n  color: #f8fafc;\n}\n`,
                    "app.js": `// TODO: implement ${title}\nconsole.log('${title} starter ready');\n`,
                };
                mainFile = "app.js";
                testPattern = "console";
            }
            const mainEntry = Object.keys(starterFiles)[0] ?? "index.html";
            const project: ProjectCatalogItem = {
                id,
                title,
                description: input.description.trim() || `A custom ${tech} project built in CodeVerse.`,
                thumbnail: "",
                technologies: [tech],
                difficulty: input.difficulty,
                duration: "Self-paced",
                category,
                learningObjectives: [
                    `Plan and build a complete ${tech} project.`,
                    "Break the work into clear, testable steps.",
                ],
                features: ["Core functionality", "Clean project structure"],
                requirements: [
                    `Use ${tech} for the main implementation.`,
                    `Complete and test ${mainFile}.`,
                    "Submit the finished workspace.",
                ],
                steps: [
                    {
                        id: "step-plan",
                        title: "Plan the project",
                        description: "Write down the core features and files you need.",
                        instructions: ["List the main features.", "Decide which files hold each feature."],
                    },
                    {
                        id: "step-build",
                        title: "Build the core logic",
                        description: `Implement the main behaviour in ${mainFile}.`,
                        instructions: [`Open ${mainFile}.`, "Replace the starter TODO with your implementation."],
                    },
                    {
                        id: "step-test",
                        title: "Test and finish",
                        description: "Run the project tests and fix any failing checks.",
                        instructions: [
                            "Open the Tests tab and run the checks.",
                            "Fix failures, then submit the project.",
                        ],
                    },
                ],
                starterFiles,
                testCases: [
                    {
                        id: "custom-t1",
                        label: `${mainFile} is implemented`,
                        kind: "contains",
                        file: mainFile,
                        pattern: testPattern,
                    },
                    {
                        id: "custom-t2",
                        label: `${mainEntry} exists and has content`,
                        kind: "non-empty",
                        file: mainEntry,
                    },
                ],
                featured: false,
                published: true,
                createdAt: new Date().toISOString(),
                trendScore: 40,
                userCreated: true,
            };
            const files = { ...project.starterFiles };
            const now = new Date().toISOString();
            setState((prev) => ({
                ...prev,
                projectCatalog: [project, ...prev.projectCatalog],
                projectProgress: {
                    ...prev.projectProgress,
                    [project.id]: {
                        status: "in-progress" as ProjectProgressStatus,
                        completedSteps: [],
                        completedRequirements: [],
                        files,
                        activePath: Object.keys(files)[0] ?? null,
                        startedAt: now,
                        updatedAt: now,
                    },
                },
            }));
            pushToast("Project created", `${title} is ready in your workspace.`, "success");
            return id;
        },
        [pushToast],
    );

    const createCatalogProject = useCallback(
        (project: ProjectCatalogItem) => {
            if (state.user.role !== "admin") {
                pushToast("Admin access required", "Only administrators can create catalog projects.", "error");
                return;
            }
            setState((prev) => ({
                ...prev,
                projectCatalog: project.featured
                    ? [project, ...prev.projectCatalog.map((p) => ({ ...p, featured: false }))]
                    : [project, ...prev.projectCatalog],
            }));
            pushToast("Project created", `${project.title} added to the catalog.`, "success");
        },
        [state.user.role, pushToast],
    );

    const updateCatalogProject = useCallback(
        (projectId: string, updates: Partial<ProjectCatalogItem>) => {
            if (state.user.role !== "admin") {
                pushToast("Admin access required", "Only administrators can edit catalog projects.", "error");
                return;
            }
            setState((prev) => {
                const nextCatalog = prev.projectCatalog.map((p) => {
                    if (p.id === projectId) return { ...p, ...updates };
                    return updates.featured ? { ...p, featured: false } : p;
                });
                return { ...prev, projectCatalog: nextCatalog };
            });
            pushToast("Project updated", "Catalog changes saved.", "success");
        },
        [state.user.role, pushToast],
    );

    const deleteCatalogProject = useCallback(
        (projectId: string) => {
            if (state.user.role !== "admin") {
                pushToast("Admin access required", "Only administrators can delete catalog projects.", "error");
                return;
            }
            setState((prev) => {
                const nextProgress = { ...prev.projectProgress };
                delete nextProgress[projectId];
                return {
                    ...prev,
                    projectCatalog: prev.projectCatalog.filter((p) => p.id !== projectId),
                    projectProgress: nextProgress,
                    projectBookmarks: prev.projectBookmarks.filter((id) => id !== projectId),
                };
            });
            pushToast("Project deleted", "The project and local progress were removed.", "gold");
        },
        [state.user.role, pushToast],
    );

    const joinChallenge = useCallback(
        (challengeId: string) => {
            const target = state.challenges.find((c) => c.id === challengeId);
            if (!target) return;
            setState((prev) => ({
                ...prev,
                activeProblemId: target.problemId,
                challenges: prev.challenges.map((c) => (c.id === challengeId ? { ...c, joined: true } : c)),
            }));
            setActiveView("practice-center");
            pushToast(`Entered ${target.title}`, "IDE loaded with challenge tests.", "gold");
        },
        [state.challenges, pushToast],
    );

    const recordMcqReward = useCallback(
        (xpEarned: number, coinsEarned: number, correctCount: number, total: number) => {
            setState((prev) => {
                const res = unlockAchievementInState(prev.achievements, "arena-sprinter", 1);
                const nextSeasonXp = prev.user.seasonXp + xpEarned;
                return {
                    ...prev,
                    user: {
                        ...prev.user,
                        seasonXp: nextSeasonXp,
                        lifetimeXp: prev.user.lifetimeXp + xpEarned,
                        coins: prev.user.coins + coinsEarned,
                        lifetimeCoins: prev.user.lifetimeCoins + coinsEarned,
                        arenaRating: prev.user.arenaRating + correctCount * 12,
                    },
                    ledger: [
                        {
                            id: `led-${Date.now()}`,
                            title: `MCQ Arena Sprint (${correctCount}/${total})`,
                            timestamp: "Just now",
                            amount: coinsEarned,
                        },
                        ...prev.ledger,
                    ],
                    leaderboard: prev.leaderboard
                        .map((e) => (e.isYou ? { ...e, xp: nextSeasonXp } : e))
                        .sort((a, b) => b.xp - a.xp),
                    achievements: res.list,
                };
            });
            pushToast(
                "Sprint complete!",
                `${correctCount}/${total} correct · +${xpEarned} XP · +${coinsEarned} Coins.`,
                "success",
            );
        },
        [pushToast],
    );

    const sendThreadMessage = useCallback((threadId: string, text: string) => {
        const clean = text.trim();
        if (!clean) return;
        setState((prev) => ({
            ...prev,
            threads: prev.threads.map((t) =>
                t.id !== threadId
                    ? t
                    : {
                          ...t,
                          unread: 0,
                          messages: [
                              ...t.messages,
                              {
                                  id: `msg-${Date.now()}`,
                                  sender: prev.user.handle,
                                  initials: prev.user.initials,
                                  timestamp: "Just now",
                                  text: clean,
                                  isYou: true,
                              },
                          ],
                      },
            ),
        }));
    }, []);

    const markThreadRead = useCallback((threadId: string) => {
        setState((prev) => ({
            ...prev,
            threads: prev.threads.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t)),
        }));
    }, []);

    const togglePartyJoin = useCallback(
        (partyId: string) => {
            const target = state.parties.find((p) => p.id === partyId);
            if (!target) return;
            if (target.joined) {
                setActiveView("parties");
                return;
            }
            setState((prev) => ({
                ...prev,
                parties: prev.parties.map((p) => (p.id !== partyId ? p : { ...p, requested: !p.requested })),
            }));
            pushToast(
                target.requested ? "Join request withdrawn" : "Join request sent",
                target.requested ? undefined : `Moderators in ${target.name} notified.`,
                "gold",
            );
        },
        [state.parties, pushToast],
    );

    const createParty = useCallback(
        (name: string, stack: string, description: string) => {
            const cleanName = name.trim();
            if (!cleanName) return;
            const newParty: PartySquad = {
                id: `party-${Date.now()}`,
                name: cleanName,
                status: "YOUR SQUAD",
                membersCurrent: 1,
                membersMax: 5,
                description: description.trim() || "Collaborative systems engineering squad.",
                stack: stack.trim() || "TypeScript · Rust",
                joined: true,
                requested: false,
                xpBonus: "+25% Co-Op XP",
            };
            setState((prev) => ({ ...prev, parties: [newParty, ...prev.parties] }));
            pushToast("Party created", `${cleanName} lobby is now open.`, "success");
        },
        [pushToast],
    );

    const sendVoiceMessage = useCallback((text: string) => {
        const clean = text.trim();
        if (!clean) return;
        setState((prev) => ({
            ...prev,
            voiceThread: [
                ...prev.voiceThread,
                {
                    id: `vt-${Date.now()}`,
                    sender: prev.user.handle,
                    initials: prev.user.initials,
                    timestamp: "Just now",
                    text: clean,
                    isYou: true,
                },
            ],
        }));
    }, []);

    const updateScratchpad = useCallback((content: string) => {
        setState((prev) => ({ ...prev, scratchpad: content }));
    }, []);

    const claimDailyCoins = useCallback(() => {
        const today = new Date().toISOString().slice(0, 10);
        if (state.user.dailyClaimedDate === today) {
            pushToast("Already claimed today", "Come back tomorrow for your next streak bonus.", "gold");
            return;
        }
        setState((prev) => ({
            ...prev,
            user: {
                ...prev.user,
                coins: prev.user.coins + 75,
                lifetimeCoins: prev.user.lifetimeCoins + 75,
                streakDays: prev.user.streakDays + 1,
                dailyClaimedDate: today,
            },
            ledger: [
                {
                    id: `led-${Date.now()}`,
                    title: `Daily Streak Bonus (${prev.user.streakDays + 1}-Day)`,
                    timestamp: "Just now",
                    amount: 75,
                },
                ...prev.ledger,
            ],
        }));
        pushToast("+75 Code Coins claimed!", "Streak extended by 1 day.", "success");
    }, [state.user.dailyClaimedDate, pushToast]);

    const redeemStoreItem = useCallback(
        (itemId: string) => {
            const item = STORE_ITEMS.find((i) => i.id === itemId);
            if (!item) return;
            if (state.redeemedIds.includes(itemId)) return;
            if (state.user.coins < item.cost) {
                pushToast("Insufficient Code Coins", `You need ${item.cost - state.user.coins} more coins.`, "error");
                return;
            }
            setState((prev) => {
                const res = unlockAchievementInState(prev.achievements, "treasury-patron", 1);
                return {
                    ...prev,
                    user: { ...prev.user, coins: prev.user.coins - item.cost },
                    redeemedIds: [...prev.redeemedIds, item.id],
                    ledger: [
                        {
                            id: `led-${Date.now()}`,
                            title: `Redeemed: ${item.title}`,
                            timestamp: "Just now",
                            amount: -item.cost,
                        },
                        ...prev.ledger,
                    ],
                    achievements: res.list,
                };
            });
            pushToast(`Redeemed ${item.title}`, `${item.cost.toLocaleString()} coins deducted.`, "success");
        },
        [state.redeemedIds, state.user.coins, pushToast],
    );

    const updateProfile = useCallback(
        (updates: Partial<Pick<UserProfile, "fname" | "lname" | "handle" | "title" | "bio" | "verifiedStacks">>) => {
            setState((prev) => {
                const nextfName = updates.fname ?? prev.user.fname;
                const nextlName = updates.lname ?? prev.user.lname;
                const finitials =
                    nextfName
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((w) => w[0]?.toUpperCase() ?? "")
                        .join("") || prev.user.initials;
                const linitials =
                    nextlName
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((w) => w[0]?.toUpperCase() ?? "")
                        .join("") || prev.user.initials;
                return {
                    ...prev,
                    user: { ...prev.user, ...updates, finitials, linitials },
                    leaderboard: prev.leaderboard.map((e) =>
                        e.isYou ? { ...e, fname: nextfName, lname: nextlName, handle: updates.handle ?? e.handle } : e,
                    ),
                };
            });
            pushToast("Profile updated", "Changes saved to your developer card.", "success");
        },
        [pushToast],
    );

    const updateSettings = useCallback((updates: Partial<UserSettings>) => {
        setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, ...updates },
        }));
        if (updates.compactSidebarDefault !== undefined) {
            setSidebarCompact(updates.compactSidebarDefault);
        }
    }, []);

    const markAllNotificationsRead = useCallback(() => {
        setState((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
        }));
    }, []);

    const resetDemoData = useCallback(() => {
        localStorage.removeItem(STORAGE_KEY);
        const fresh = getDefaultState();
        setState(fresh);
        setSidebarCompact(false);
        pushToast("Workspace reset", "All local demo progress restored to initial state.", "gold");
    }, [pushToast]);

    const unreadMessagesCount = useMemo(() => state.threads.reduce((acc, t) => acc + t.unread, 0), [state.threads]);
    const activeChallengesCount = useMemo(
        () => state.challenges.filter((c) => c.category !== "ARCHIVE").length,
        [state.challenges],
    );
    const unreadNotificationsCount = useMemo(
        () => state.notifications.filter((n) => !n.read).length,
        [state.notifications],
    );

    const enrollOrAdvanceCatalogCourse = useCallback(
        (courseId: string) => {
            let msg = { title: "Course updated", desc: "" };
            setState((prev) => {
                const target = prev.catalogCourses.find((c) => c.id === courseId);
                if (!target) return prev;
                if (!target.enrolled) {
                    msg = { title: `Enrolled in ${target.title}`, desc: "Added to your active learning track." };
                    return {
                        ...prev,
                        catalogCourses: prev.catalogCourses.map((c) =>
                            c.id === courseId ? { ...c, enrolled: true, lessonsCompleted: 1 } : c,
                        ),
                        user: { ...prev.user, coursesInProgress: prev.user.coursesInProgress + 1 },
                    };
                }
                const nextCompleted = Math.min(target.lessonsTotal, target.lessonsCompleted + 1);
                const justFinished =
                    target.lessonsCompleted < target.lessonsTotal && nextCompleted === target.lessonsTotal;
                msg = justFinished
                    ? { title: `Completed ${target.title}!`, desc: `Earned +${target.xpReward} XP.` }
                    : {
                          title: "Lesson completed",
                          desc: `${nextCompleted}/${target.lessonsTotal} lessons finished · +40 XP.`,
                      };
                return {
                    ...prev,
                    catalogCourses: prev.catalogCourses.map((c) =>
                        c.id === courseId ? { ...c, lessonsCompleted: nextCompleted } : c,
                    ),
                    user: {
                        ...prev.user,
                        hoursTotal: Number((prev.user.hoursTotal + 0.5).toFixed(1)),
                        hoursThisWeek: Number((prev.user.hoursThisWeek + 0.5).toFixed(1)),
                        seasonXp: prev.user.seasonXp + (justFinished ? target.xpReward : 40),
                        lifetimeXp: prev.user.lifetimeXp + (justFinished ? target.xpReward : 40),
                        coursesCompleted: justFinished ? prev.user.coursesCompleted + 1 : prev.user.coursesCompleted,
                    },
                };
            });
            pushToast(msg.title, msg.desc, "success");
        },
        [pushToast],
    );

    const togglePathStage = useCallback((pathId: string, stageId: string) => {
        setState((prev) => ({
            ...prev,
            learningPaths: prev.learningPaths.map((p) =>
                p.id !== pathId
                    ? p
                    : {
                          ...p,
                          stages: p.stages.map((s) => (s.id === stageId ? { ...s, completed: !s.completed } : s)),
                      },
            ),
        }));
    }, []);

    const patchPathProgress = (
        prev: PersistedState,
        pathId: string,
        updater: (current: LearningPathProgress) => LearningPathProgress,
    ): PersistedState => {
        const current = getPathProgress(prev.learningPathProgress, pathId);
        return {
            ...prev,
            learningPathProgress: {
                ...prev.learningPathProgress,
                [pathId]: updater(current),
            },
        };
    };

    const applyRewards = (
        prev: PersistedState,
        xp: number,
        coins: number,
        ledgerTitle: string,
        achievementIds: string[] = [],
    ): { next: PersistedState; unlockedTitles: string[] } => {
        let achievements = prev.achievements;
        const unlockedTitles: string[] = [];
        for (const achievementId of achievementIds) {
            const res = unlockAchievementInState(achievements, achievementId, 1);
            achievements = res.list;
            if (res.unlockedTitle) unlockedTitles.push(res.unlockedTitle);
        }
        const nextSeasonXp = prev.user.seasonXp + xp;
        const nextCoins = prev.user.coins + coins;
        const next: PersistedState = {
            ...prev,
            achievements,
            user: {
                ...prev.user,
                seasonXp: nextSeasonXp,
                lifetimeXp: prev.user.lifetimeXp + xp,
                coins: nextCoins,
                lifetimeCoins: prev.user.lifetimeCoins + coins,
                levelProgress: Math.min(99, prev.user.levelProgress + (xp >= 150 ? 4 : 2)),
            },
            ledger:
                coins > 0
                    ? [
                          {
                              id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                              title: ledgerTitle,
                              timestamp: "Just now",
                              amount: coins,
                          },
                          ...prev.ledger,
                      ]
                    : prev.ledger,
            leaderboard: prev.leaderboard
                .map((e) => (e.isYou ? { ...e, xp: nextSeasonXp } : e))
                .sort((a, b) => b.xp - a.xp),
        };
        return { next, unlockedTitles };
    };

    const submitProject = useCallback(
        (projectId: string) => {
            let result: { ok: boolean; title: string; desc: string } | null = null;
            setState((prev) => {
                const project = prev.projectCatalog.find((p) => p.id === projectId);
                const existing = prev.projectProgress[projectId];
                if (!project || !existing) {
                    result = { ok: false, title: "Project not started", desc: "Start the project before submitting." };
                    return prev;
                }
                if (existing.status === "submitted") {
                    result = {
                        ok: false,
                        title: "Already submitted",
                        desc: "This project has already been submitted.",
                    };
                    return prev;
                }
                const allStepsDone =
                    project.steps.length > 0 && project.steps.every((s) => existing.completedSteps.includes(s.id));
                if (!allStepsDone) {
                    result = {
                        ok: false,
                        title: "Steps still remaining",
                        desc: "Mark every project step complete before submitting.",
                    };
                    return prev;
                }
                const rewards =
                    project.difficulty === "Beginner"
                        ? { xp: 200, coins: 80 }
                        : project.difficulty === "Intermediate"
                          ? { xp: 300, coins: 120 }
                          : { xp: 450, coins: 180 };
                const now = new Date().toISOString();
                const submitted: PersistedState = {
                    ...prev,
                    projectProgress: {
                        ...prev.projectProgress,
                        [projectId]: {
                            ...existing,
                            status: "submitted",
                            completedAt: existing.completedAt ?? now,
                            submittedAt: now,
                            updatedAt: now,
                        },
                    },
                };
                const rewarded = applyRewards(
                    submitted,
                    rewards.xp,
                    rewards.coins,
                    `Project submitted: ${project.title}`,
                );
                result = {
                    ok: true,
                    title: "Project submitted!",
                    desc: `Earned +${rewards.xp} XP and +${rewards.coins} Code Coins.`,
                };
                return rewarded.next;
            });
            if (result) {
                const r = result as { ok: boolean; title: string; desc: string };
                pushToast(r.title, r.desc, r.ok ? "success" : "error");
            }
        },
        [pushToast],
    );

    const openLearningPath = useCallback((pathId: string) => {
        setOpenLearningPathId(pathId);
        setActiveView("learning-paths");
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const clearOpenLearningPath = useCallback(() => {
        setOpenLearningPathId(null);
    }, []);

    const enrollLearningPath = useCallback(
        (pathId: string) => {
            const path = LEARNING_PATH_BY_ID[pathId];
            if (!path) return;
            setState((prev) => {
                const current = getPathProgress(prev.learningPathProgress, pathId);
                if (current.enrolled) return prev;
                return patchPathProgress(prev, pathId, (p) => ({ ...p, enrolled: true }));
            });
            pushToast(`Enrolled in ${path.title}`, "Your progress will save automatically.", "success");
        },
        [pushToast],
    );

    const toggleLearningPathSaved = useCallback(
        (pathId: string) => {
            const path = LEARNING_PATH_BY_ID[pathId];
            if (!path) return;
            const current = getPathProgress(state.learningPathProgress, pathId);
            setState((prev) => patchPathProgress(prev, pathId, (p) => ({ ...p, saved: !p.saved })));
            pushToast(
                current.saved ? "Removed from Saved" : "Saved to My Learning Paths",
                current.saved ? undefined : `${path.title} added to your saved paths.`,
                "gold",
            );
        },
        [pushToast, state.learningPathProgress],
    );

    const completeLearningPathLesson = useCallback(
        (pathId: string, moduleId: string, lessonKey: string) => {
            const path = LEARNING_PATH_BY_ID[pathId];
            const moduleDef = path?.modules.find((m) => m.id === moduleId);
            if (!path || !moduleDef) return;
            const current = getPathProgress(state.learningPathProgress, pathId);
            if (current.completedLessons.includes(lessonKey)) return;

            const lessonsDone = isModuleLessonsComplete(moduleDef, {
                ...current,
                completedLessons: [...current.completedLessons, lessonKey],
            });
            let unlockedTitles: string[] = [];

            setState((prev) => {
                const p = getPathProgress(prev.learningPathProgress, pathId);
                if (p.completedLessons.includes(lessonKey)) return prev;
                const updated = patchPathProgress(prev, pathId, (cur) => ({
                    ...cur,
                    enrolled: true,
                    completedLessons: [...cur.completedLessons, lessonKey],
                    lastLessonKey: lessonKey,
                }));
                const res = applyRewards(
                    updated,
                    PATH_REWARDS.lessonXp,
                    PATH_REWARDS.lessonCoins,
                    `Learning Path Lesson: ${moduleDef.title}`,
                    ["path-pioneer"],
                );
                unlockedTitles = res.unlockedTitles;
                return res.next;
            });

            pushToast(
                "Lesson complete!",
                `+${PATH_REWARDS.lessonXp} XP · +${PATH_REWARDS.lessonCoins} Code Coins earned.`,
                "success",
            );
            if (lessonsDone) {
                pushToast("Module lessons complete", "Pass the module assessment to unlock the next module.", "gold");
            }
            // Existing eager state means unlockedTitles may already be filled.
            if (unlockedTitles.length > 0) {
                unlockedTitles.forEach((title) =>
                    pushToast(`Achievement unlocked: ${title}`, "View it in Achievements.", "gold"),
                );
            }
        },
        [pushToast, state.learningPathProgress],
    );

    const completeLearningPathModule = useCallback(
        (pathId: string, moduleId: string) => {
            const path = LEARNING_PATH_BY_ID[pathId];
            const moduleDef = path?.modules.find((m) => m.id === moduleId);
            if (!path || !moduleDef) return;
            const current = getPathProgress(state.learningPathProgress, pathId);
            if (current.completedModules.includes(moduleId)) return;

            const nextProgress: LearningPathProgress = {
                ...current,
                enrolled: true,
                completedModules: [...current.completedModules, moduleId],
            };
            const stats = getPathStats(path, nextProgress);
            const pathComplete = stats.isComplete;
            let unlockedTitles: string[] = [];

            setState((prev) => {
                const p = getPathProgress(prev.learningPathProgress, pathId);
                if (p.completedModules.includes(moduleId)) return prev;
                const now = new Date();
                let updated = patchPathProgress(prev, pathId, (cur) => ({
                    ...cur,
                    enrolled: true,
                    completedModules: cur.completedModules.includes(moduleId)
                        ? cur.completedModules
                        : [...cur.completedModules, moduleId],
                    ...(pathComplete
                        ? {
                              completedAt: now.toISOString().slice(0, 10),
                              certificateId: `CV-${path.id.replace("path-", "").toUpperCase().slice(0, 10)}-${now.getFullYear()}`,
                          }
                        : {}),
                }));
                const xp = PATH_REWARDS.moduleXp + (pathComplete ? PATH_REWARDS.pathXp : 0);
                const coins = PATH_REWARDS.moduleCoins + (pathComplete ? PATH_REWARDS.pathCoins : 0);
                const res = applyRewards(
                    updated,
                    xp,
                    coins,
                    pathComplete ? `Learning Path Completed: ${path.title}` : `Module Completed: ${moduleDef.title}`,
                    pathComplete ? ["roadmap-runner", "path-graduate"] : ["roadmap-runner"],
                );
                unlockedTitles = res.unlockedTitles;
                return res.next;
            });

            pushToast(
                pathComplete ? `Path complete: ${path.title}` : `Module complete: ${moduleDef.title}`,
                pathComplete
                    ? `+${PATH_REWARDS.moduleXp + PATH_REWARDS.pathXp} XP · +${PATH_REWARDS.moduleCoins + PATH_REWARDS.pathCoins} Coins · Certificate issued.`
                    : `+${PATH_REWARDS.moduleXp} XP · +${PATH_REWARDS.moduleCoins} Code Coins earned.`,
                "success",
            );
            if (unlockedTitles.length > 0) {
                unlockedTitles.forEach((title) =>
                    pushToast(`Achievement unlocked: ${title}`, "View it in Achievements.", "gold"),
                );
            }
        },
        [pushToast, state.learningPathProgress],
    );

    const cycleExternalCourseStatus = useCallback((courseId: string) => {
        const order: ExternalCourse["status"][] = ["Not Started", "In Progress", "Completed"];
        setState((prev) => ({
            ...prev,
            externalCourses: prev.externalCourses.map((c) => {
                if (c.id !== courseId) return c;
                const nextIdx = (order.indexOf(c.status) + 1) % order.length;
                return { ...c, status: order[nextIdx] };
            }),
        }));
    }, []);

    const advanceExternalCourseLesson = useCallback((courseId: string) => {
        setState((prev) => ({
            ...prev,
            externalCourses: prev.externalCourses.map((c) => {
                if (c.id !== courseId) return c;
                const planLen = (c.topics || []).length || 1;
                const next = Math.min((c.lessonsCompleted || 0) + 1, planLen);
                return { ...c, lessonsCompleted: next };
            }),
        }));
    }, []);

    const addExternalCourse = useCallback(
        (title: string, provider: string, topic: string, duration: string, url: string, notes: string) => {
            const cleanTitle = title.trim();
            if (!cleanTitle) return;
            const safeUrl = url.trim().startsWith("http") ? url.trim() : `https://${url.trim() || "example.com"}`;
            const newCourse: ExternalCourse = {
                id: `ext-${Date.now()}`,
                title: cleanTitle,
                provider: provider.trim() || "Self-Paced",
                topics: ["fullstack"],
                duration: duration.trim() || "Self-paced",
                url: safeUrl,
                status: "Not Started",
                notes: notes.trim(),
            };
            setState((prev) => ({ ...prev, externalCourses: [newCourse, ...prev.externalCourses] }));
            pushToast("External course added", `${cleanTitle} saved to your tracker.`, "success");
        },
        [pushToast],
    );

    const createMentorConversation = useCallback(
        (input?: {
            title?: string;
            mode?: MentorMode;
            context?: MentorRequestContext;
            projectContext?: MentorProjectContext;
        }) => {
            const id = `conv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            const now = new Date().toISOString();
            const conversation: MentorConversation = {
                id,
                title: input?.title?.trim() || "New conversation",
                mode: input?.mode ?? "general",
                createdAt: now,
                updatedAt: now,
                messages: [],
                context: input?.context,
                projectContext: input?.projectContext,
            };
            setState((prev) => ({
                ...prev,
                mentorConversations: [conversation, ...prev.mentorConversations],
                activeMentorConversationId: id,
            }));
            return id;
        },
        [],
    );

    const setActiveMentorConversation = useCallback((conversationId: string | null) => {
        setState((prev) => ({
            ...prev,
            activeMentorConversationId: conversationId,
        }));
    }, []);

    const renameMentorConversation = useCallback((conversationId: string, title: string) => {
        const clean = title.trim();
        if (!clean) return;
        setState((prev) => ({
            ...prev,
            mentorConversations: prev.mentorConversations.map((c) =>
                c.id === conversationId ? { ...c, title: clean, updatedAt: new Date().toISOString() } : c,
            ),
        }));
    }, []);

    const deleteMentorConversation = useCallback((conversationId: string) => {
        setState((prev) => {
            const remaining = prev.mentorConversations.filter((c) => c.id !== conversationId);
            const nextActive =
                prev.activeMentorConversationId === conversationId
                    ? (remaining[0]?.id ?? null)
                    : prev.activeMentorConversationId;
            return {
                ...prev,
                mentorConversations: remaining,
                activeMentorConversationId: nextActive,
            };
        });
    }, []);

    const addMentorMessage = useCallback((conversationId: string, msg: MentorMessage) => {
        setState((prev) => ({
            ...prev,
            mentorConversations: prev.mentorConversations.map((c) => {
                if (c.id !== conversationId) return c;
                const firstUser = msg.role === "user" && !c.messages.some((m) => m.role === "user");
                const autoTitle =
                    firstUser && c.title === "New conversation"
                        ? msg.text.replace(/\s+/g, " ").trim().slice(0, 52) || c.title
                        : c.title;
                return {
                    ...c,
                    title: autoTitle,
                    messages: [...c.messages, msg],
                    updatedAt: new Date().toISOString(),
                };
            }),
        }));
    }, []);

    const updateMentorMessage = useCallback(
        (conversationId: string, messageId: string, updates: Partial<MentorMessage>) => {
            setState((prev) => ({
                ...prev,
                mentorConversations: prev.mentorConversations.map((c) =>
                    c.id !== conversationId
                        ? c
                        : {
                              ...c,
                              messages: c.messages.map((m) =>
                                  m.id === messageId ? { ...m, ...updates } : m,
                              ),
                              updatedAt: new Date().toISOString(),
                          },
                ),
            }));
        },
        [],
    );

    const deleteMentorMessage = useCallback((conversationId: string, messageId: string) => {
        setState((prev) => ({
            ...prev,
            mentorConversations: prev.mentorConversations.map((c) =>
                c.id !== conversationId
                    ? c
                    : {
                          ...c,
                          messages: c.messages.filter((m) => m.id !== messageId),
                          updatedAt: new Date().toISOString(),
                      },
            ),
        }));
    }, []);

    const setMentorConversationProjectContext = useCallback(
        (conversationId: string, projectContext: MentorProjectContext | undefined) => {
            setState((prev) => ({
                ...prev,
                mentorConversations: prev.mentorConversations.map((c) =>
                    c.id === conversationId ? { ...c, projectContext, updatedAt: new Date().toISOString() } : c,
                ),
            }));
        },
        [],
    );

    const setMentorConversationContext = useCallback(
        (conversationId: string, context: MentorRequestContext | undefined) => {
            setState((prev) => ({
                ...prev,
                mentorConversations: prev.mentorConversations.map((c) =>
                    c.id === conversationId ? { ...c, context, updatedAt: new Date().toISOString() } : c,
                ),
            }));
        },
        [],
    );

    const setMentorConversationMode = useCallback(
        (conversationId: string, mode: MentorMode) => {
            setState((prev) => ({
                ...prev,
                mentorConversations: prev.mentorConversations.map((c) =>
                    c.id === conversationId ? { ...c, mode, updatedAt: new Date().toISOString() } : c,
                ),
            }));
        },
        [],
    );

    const applyMentorFileChanges = useCallback(
        (conversationId: string, projectId: string, proposals: MentorFileProposal[]): string | null => {
            const project = state.projectCatalog.find((p) => p.id === projectId);
            if (!project || proposals.length === 0) return null;
            const existing = state.projectProgress[projectId];
            const baseFiles = existing?.files ?? project.starterFiles;
            const changes = proposals.map((p) => ({
                path: p.path,
                before: Object.prototype.hasOwnProperty.call(baseFiles, p.path) ? baseFiles[p.path] : null,
                after: p.content,
            }));
            const record: MentorFileChange = {
                id: `chg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                conversationId,
                projectId,
                projectTitle: project.title,
                createdAt: new Date().toISOString(),
                changes,
            };
            setState((prev) => {
                if (!prev.projectCatalog.some((p) => p.id === projectId)) return prev;
                const progress = prev.projectProgress[projectId];
                const files = { ...(progress?.files ?? project.starterFiles) };
                for (const change of changes) files[change.path] = change.after;
                const now = new Date().toISOString();
                const nextProgress: ProjectUserProgress = progress
                    ? {
                          ...progress,
                          files,
                          activePath: changes[0]?.path ?? progress.activePath,
                          updatedAt: now,
                      }
                    : {
                          status: "in-progress",
                          completedSteps: [],
                          completedRequirements: [],
                          files,
                          activePath: changes[0]?.path ?? null,
                          startedAt: now,
                          updatedAt: now,
                      };
                return {
                    ...prev,
                    projectProgress: { ...prev.projectProgress, [projectId]: nextProgress },
                    mentorFileChanges: [record, ...prev.mentorFileChanges],
                };
            });
            pushToast(
                "Changes applied",
                `${changes.length} file${changes.length === 1 ? "" : "s"} updated in ${project.title}.`,
                "success",
            );
            return record.id;
        },
        [state.projectCatalog, state.projectProgress, pushToast],
    );

    const rollbackMentorFileChange = useCallback(
        (changeId: string): boolean => {
            const record = state.mentorFileChanges.find((c) => c.id === changeId);
            if (!record || record.rolledBackAt) return false;
            setState((prev) => {
                const current = prev.mentorFileChanges.find((c) => c.id === changeId);
                if (!current || current.rolledBackAt) return prev;
                const progress = prev.projectProgress[current.projectId];
                if (!progress) return prev;
                const files = { ...progress.files };
                for (const change of current.changes) {
                    if (change.before === null) delete files[change.path];
                    else files[change.path] = change.before;
                }
                return {
                    ...prev,
                    projectProgress: {
                        ...prev.projectProgress,
                        [current.projectId]: { ...progress, files, updatedAt: new Date().toISOString() },
                    },
                    mentorFileChanges: prev.mentorFileChanges.map((c) =>
                        c.id === changeId ? { ...c, rolledBackAt: new Date().toISOString() } : c,
                    ),
                };
            });
            pushToast("Changes rolled back", `${record.projectTitle} was restored to the previous version.`, "gold");
            return true;
        },
        [state.mentorFileChanges, pushToast],
    );

    const askMentorAbout = useCallback((prompt: string) => {
        setMentorLaunch(null);
        setMentorPrefill(prompt);
        setActiveView("ai-mentor");
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const launchMentor = useCallback((launch: Omit<MentorLaunch, "id">) => {
        setMentorPrefill("");
        setMentorLaunch({
            ...launch,
            id: `launch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        });
        setActiveView("ai-mentor");
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const clearMentorLaunch = useCallback(() => setMentorLaunch(null), []);

    const value: CodeVerseContextValue = {
        ...state,
        activeView,
        navigate,
        sidebarCompact,
        setSidebarCompact,
        mobileMenuOpen,
        setMobileMenuOpen,
        toasts,
        dismissToast,
        pushToast,
        openProblem,
        updateCodeDraft,
        runProblemTests,
        submitProblemSolution,
        advanceCourseLesson,
        toggleGoal,
        enrollOrAdvanceCatalogCourse,
        togglePathStage,
        openLearningPathId,
        openLearningPath,
        clearOpenLearningPath,
        enrollLearningPath,
        toggleLearningPathSaved,
        completeLearningPathLesson,
        completeLearningPathModule,
        cycleExternalCourseStatus,
        advanceExternalCourseLesson,
        addExternalCourse,
        createMentorConversation,
        setActiveMentorConversation,
        renameMentorConversation,
        deleteMentorConversation,
        addMentorMessage,
        updateMentorMessage,
        deleteMentorMessage,
        setMentorConversationProjectContext,
        setMentorConversationContext,
        setMentorConversationMode,
        applyMentorFileChanges,
        rollbackMentorFileChange,
        mentorPrefill,
        setMentorPrefill,
        askMentorAbout,
        mentorLaunch,
        launchMentor,
        clearMentorLaunch,
        createProject,
        advanceProject,
        openProjectId,
        openProject,
        clearOpenProject,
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
        joinChallenge,
        recordMcqReward,
        sendThreadMessage,
        markThreadRead,
        togglePartyJoin,
        createParty,
        voiceParticipants: INITIAL_VOICE_PARTICIPANTS,
        sendVoiceMessage,
        updateScratchpad,
        claimDailyCoins,
        redeemStoreItem,
        updateProfile,
        updateSettings,
        markAllNotificationsRead,
        resetDemoData,
        unreadMessagesCount,
        activeChallengesCount,
        unreadNotificationsCount,
    };

    return <CodeVerseContext.Provider value={value}>{children}</CodeVerseContext.Provider>;
};

export function useCodeVerse() {
    const ctx = useContext(CodeVerseContext);
    if (!ctx) {
        throw new Error("useCodeVerse must be used inside CodeVerseProvider");
    }
    return ctx;
}
