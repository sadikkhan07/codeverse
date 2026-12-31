export type ViewId =
    | "landing"
    | "dashboard"
    | "main-courses"
    | "learning-paths"
    | "external-courses"
    | "practice-center"
    | "projects"
    | "mcq-arena"
    | "challenges"
    | "leaderboard"
    | "ai-mentor"
    | "messages"
    | "parties"
    | "community"
    | "code-coins"
    | "store"
    | "achievements"
    | "profile"
    | "progress"
    | "settings";

export interface NavItem {
    id: ViewId;
    label: string;
    icon: string;
    badgeKey?: "challenges" | "messages";
    live?: boolean;
}

export interface NavGroup {
    id: string;
    label: string;
    sectionTag: string;
    icon: string;
    items: NavItem[];
}

export interface UserProfile {
    fname: string;
    lname: string;
    handle: string;
    initials: string;
    title: string;
    bio: string;
    level: number;
    levelProgress: number;
    streakDays: number;
    hoursTotal: number;
    hoursThisWeek: number;
    coursesInProgress: number;
    coursesCompleted: number;
    seasonXp: number;
    lifetimeXp: number;
    coins: number;
    lifetimeCoins: number;
    rank: number;
    reputation: number;
    verifiedStacks: string[];
    dailyClaimedDate: string | null;
    arenaRating: number;
    accuracyPct: number;
    topicsMastered: number;
    role?: "user" | "admin";
}

export interface IdeTestCase {
    id: string;
    name: string;
    status: "READY" | "PASS" | "FAIL";
    detail: string;
}

export interface IdeSubmission {
    id: string;
    timestamp: string;
    passed: number;
    total: number;
    runtime: string;
    status: "ACCEPTED" | "PARTIAL";
}

export interface IdeProblem {
    id: string;
    title: string;
    stack: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    xpReward: number;
    coinReward: number;
    fileName: string;
    languageLabel: string;
    prompt: string;
    requirements: string[];
    exampleTrace: string[];
    hints: { title: string; body: string }[];
    starterCode: string;
    defaultTests: IdeTestCase[];
    submissions: IdeSubmission[];
    solved: boolean;
}

export interface ChallengeItem {
    id: string;
    title: string;
    category: "CONTEST" | "SPEEDRUN" | "ARCHIVE";
    meta: string;
    description: string;
    xpReward: number;
    coinReward: number;
    participants: number;
    difficulty: "MEDIUM" | "HARD";
    ctaLabel: string;
    problemId: string;
    featured?: boolean;
    joined?: boolean;
}

export interface ProjectWorkspace {
    id: string;
    title: string;
    stack: string;
    status: "CI PASSING" | "IN REVIEW" | "92% SCORE" | "IN PROGRESS";
    description: string;
    milestoneLabel: string;
    progress: number;
    ctaLabel: string;
    repoSlug: string;
    submitted?: boolean;
}

export type ProjectDifficulty = "Beginner" | "Intermediate" | "Advanced";

export type ProjectTech =
    | "HTML & CSS"
    | "JavaScript"
    | "React"
    | "TypeScript"
    | "Tailwind CSS"
    | "Python"
    | "C"
    | "Full Stack"
    | "AI & Automation";

export interface ProjectStep {
    id: string;
    title: string;
    description: string;
    instructions: string[];
}

export interface ProjectTestCase {
    id: string;
    label: string;
    /** How the test checks the workspace files. */
    kind: "file-exists" | "non-empty" | "contains" | "regex";
    file?: string;
    pattern?: string;
}

export interface ProjectCatalogItem {
    id: string;
    title: string;
    description: string;
    /** Image URL or data URL. Empty string uses the generated preview. */
    thumbnail: string;
    technologies: ProjectTech[];
    difficulty: ProjectDifficulty;
    duration: string;
    category: string;
    learningObjectives: string[];
    features: string[];
    requirements: string[];
    steps: ProjectStep[];
    starterFiles: Record<string, string>;
    testCases: ProjectTestCase[];
    featured: boolean;
    published: boolean;
    /** ISO date string used for the Recently Added list. */
    createdAt: string;
    /** Higher values rank first in Trending Projects. */
    trendScore: number;
    /** True when the learner created the project from Project Hub. */
    userCreated?: boolean;
}

export type ProjectProgressStatus = "in-progress" | "completed" | "submitted";

export interface ProjectUserProgress {
    status: ProjectProgressStatus;
    completedSteps: string[];
    completedRequirements: string[];
    files: Record<string, string>;
    activePath: string | null;
    startedAt: string;
    updatedAt: string;
    completedAt?: string;
    submittedAt?: string;
}

export interface McqQuestion {
    id: string;
    topic: string;
    title: string;
    code: string;
    prompt: string;
    options: { key: "A" | "B" | "C" | "D"; text: string }[];
    correctKey: "A" | "B" | "C" | "D";
    explanation: string;
    xp: number;
    coins: number;
}

export interface LeaderboardEntry {
    rank: number;
    handle: string;
    name: string;
    division: "Grandmaster" | "Platinum" | "Gold";
    stack: string;
    streak: number;
    xp: number;
    wins: number;
    isYou?: boolean;
}

export interface ChatMessage {
    id: string;
    sender: string;
    initials: string;
    timestamp: string;
    text: string;
    isYou?: boolean;
}

export interface ChatThread {
    id: string;
    title: string;
    subtitle: string;
    type: "party" | "direct";
    unread: number;
    onlineCount?: number;
    messages: ChatMessage[];
}

export interface PartySquad {
    id: string;
    name: string;
    status: "YOUR SQUAD" | "RECRUITING";
    membersCurrent: number;
    membersMax: number;
    description: string;
    stack: string;
    joined: boolean;
    requested: boolean;
    xpBonus: string;
}

export interface VoiceParticipant {
    id: string;
    handle: string;
    initials: string;
    role: "Speaking" | "Listening" | "Muted";
    isYou?: boolean;
}

export interface LedgerEntry {
    id: string;
    title: string;
    timestamp: string;
    amount: number;
}

export interface StoreItem {
    id: string;
    title: string;
    category: "Compute" | "Hardware" | "Cosmetics";
    icon: string;
    cost: number;
    desc: string;
}

export interface AchievementItem {
    id: string;
    title: string;
    rarity: "COMMON" | "RARE" | "EPIC" | "LEGENDARY";
    description: string;
    unlocked: boolean;
    unlockedAt?: string;
    progressCurrent: number;
    progressTarget: number;
    icon: string;
    category: "Streaks" | "Systems" | "Community" | "Arena" | "Learning";
}

export interface CourseItem {
    id: string;
    tag: string;
    title: string;
    description: string;
    progress: number;
    nextLesson: number;
    ctaLabel: string;
}

export interface GoalItem {
    id: string;
    title: string;
    statusLabel: string;
    completed: boolean;
    accent?: "primary" | "highlight";
}

export interface NotificationItem {
    id: string;
    title: string;
    detail: string;
    time: string;
    read: boolean;
    targetView: ViewId;
}

export interface UserSettings {
    vimKeybindings: boolean;
    fontLigatures: boolean;
    autoSyncScratchpad: boolean;
    publicLeaderboardRank: boolean;
    twoFactorEnabled: boolean;
    weeklyDigestEmail: boolean;
    compactSidebarDefault: boolean;
    soundEffects: boolean;
    editorTabSize: 2 | 4;
}

export interface ToastMessage {
    id: string;
    title: string;
    description?: string;
    tone: "gold" | "success" | "error";
}

export interface CatalogCourse {
    id: string;
    title: string;
    language:
        | "C"
        | "C++"
        | "Java"
        | "Python"
        | "JavaScript"
        | "TypeScript"
        | "Go"
        | "Rust"
        | "Kotlin"
        | "Swift"
        | "HTML"
        | "CSS"
        | "SQL";
    level: "Beginner" | "Intermediate" | "Advanced";
    topics: CourseTopic[];
    lessonsTotal: number;
    lessonsCompleted: number;
    durationHours: number;
    description: string;
    enrolled: boolean;
    xpReward: number;
    logo: string; // lucide-react icon name
}

export type LearningPathCategory =
    | "Web Development"
    | "Programming"
    | "Mobile Development"
    | "AI & Data Science"
    | "Cybersecurity"
    | "Game Development"
    | "DevOps & Cloud";

export type LearningPathDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface LearningPathModuleDef {
    id: string;
    title: string;
    description: string;
    /** Existing catalog course ID whose lessons power this module. */
    courseId: string;
    /** Inclusive 1-based lesson numbers from the catalog course. */
    lessonNumbers: number[];
    durationHours: number;
}

export interface LearningPathDef {
    id: string;
    title: string;
    category: LearningPathCategory;
    difficulty: LearningPathDifficulty;
    description: string;
    /** Icon names (TechLogo / lucide names in Icon.tsx). */
    technologies: string[];
    skills: string[];
    prerequisites: string[];
    durationHours: number;
    modules: LearningPathModuleDef[];
}

export interface LearningPathProgress {
    enrolled: boolean;
    saved: boolean;
    /** Keys shaped as `${moduleId}:${courseId}:${lessonNumber}`. */
    completedLessons: string[];
    completedModules: string[];
    lastLessonKey: string | null;
    completedAt: string | null;
    certificateId: string | null;
}

export interface LearningPathStage {
    id: string;
    order: number;
    title: string;
    summary: string;
    duration: string;
    completed: boolean;
    targetView: ViewId;
    targetProblemId?: string;
}

export interface LearningPath {
    id: string;
    title: string;
    roleTag: string;
    description: string;
    totalHours: number;
    stages: LearningPathStage[];
}

export interface HubResource {
    id: string;
    title: string;
    category: "Guides" | "Cheatsheets" | "System Design" | "Debugging";
    readTime: string;
    summary: string;
    keyPoints: string[];
    codeSnippet: string;
    language: string;
    mentorPrompt: string;
}

export interface ExternalCourse {
    id: string;
    title: string;
    provider: string;
    topics: CourseTopic[];
    duration: string;
    url: string;
    status: "Not Started" | "In Progress" | "Completed";
    notes: string;
    lessonsCompleted?: number;
}

export type MentorMode = "general" | "review" | "architecture" | "debug";

export type MentorActionKind =
    | "general"
    | "explain"
    | "debug"
    | "build"
    | "review"
    | "lesson"
    | "mcq"
    | "project";

export interface MentorAttachment {
    id: string;
    name: string;
    size: number;
    mimeType: string;
    /** Extracted text content. Binary files are not stored. */
    content: string;
    language?: string;
    truncated?: boolean;
}

export interface MentorLessonContext {
    courseId: string;
    courseTitle: string;
    technology: string;
    lessonNumber: number;
    lessonTitle: string;
    lessonDescription: string;
    difficulty: "Beginner" | "Intermediate" | "Advanced" | string;
    summary: string[];
    syntax?: string;
    submittedQuiz?: Array<{
        question: string;
        options: string[];
        selectedIndex: number | null;
        answerIndex: number;
        explanation: string;
    }>;
}

export interface MentorIdeContext {
    problemId: string;
    title: string;
    fileName: string;
    stack: string;
    code: string;
    output?: string;
    testResults?: Array<{ name: string; status: string; detail?: string }>;
}

export interface MentorMcqContext {
    questionId: string;
    topic: string;
    code: string;
    prompt: string;
    options: Array<{ key: string; text: string }>;
    selectedKey: string | null;
    correctKey: string;
    explanation: string;
    isCorrect: boolean | null;
}

export interface MentorProjectContext {
    projectId: string;
    title: string;
    description?: string;
    technologies?: string[];
    /** File paths the user selected for AI context. */
    selectedFiles: string[];
}

export interface MentorRequestContext {
    kind?: MentorActionKind;
    lesson?: MentorLessonContext;
    ide?: MentorIdeContext;
    mcq?: MentorMcqContext;
    project?: MentorProjectContext;
    mentorFocus?: string[];
}

export interface MentorFileProposal {
    id: string;
    path: string;
    content: string;
}

export interface MentorMessage {
    id: string;
    role: "user" | "assistant";
    text: string;
    timestamp: string;
    mode?: MentorMode;
    action?: MentorActionKind;
    status?: "complete" | "streaming" | "error" | "stopped";
    error?: string;
    attachments?: MentorAttachment[];
    context?: MentorRequestContext;
    contextLabel?: string;
}

export interface MentorConversation {
    id: string;
    title: string;
    mode: MentorMode;
    createdAt: string;
    updatedAt: string;
    messages: MentorMessage[];
    /** Context carried by every message in this conversation (lesson, IDE, MCQ). */
    context?: MentorRequestContext;
    projectContext?: MentorProjectContext;
}

export interface MentorFileChange {
    id: string;
    conversationId: string;
    projectId: string;
    projectTitle: string;
    createdAt: string;
    changes: Array<{ path: string; before: string | null; after: string }>;
    rolledBackAt?: string;
}

export interface MentorLaunch {
    id: string;
    prompt: string;
    mode?: MentorMode;
    action?: MentorActionKind;
    context?: MentorRequestContext;
    autoSend?: boolean;
}

export type CourseTopic =
    | "syntax"
    | "functions"
    | "objects"
    | "asynchronous"
    | "reactivity"
    | "components"
    | "props-state"
    | "hooks"
    | "context-api"
    | "routing"
    | "styling"
    | "testing"
    | "types"
    | "generics"
    | "memory-safety"
    | "concurrency"
    | "ownership"
    | "lifetimes"
    | "borrowing"
    | "error-handling"
    | "parallelism"
    | "distributed"
    | "raft"
    | "auth"
    | "api-gateway"
    | "indexing"
    | "migrations"
    | "cqrs"
    | "devops"
    | "docker"
    | "kubernetes"
    | "ci-cd"
    | "testing-infra"
    | "linux"
    | "networking"
    | "algorithms"
    | "data-structures"
    | "graphs"
    | "dp"
    | "dsa"
    | "web-perf"
    | "rendering"
    | "animation"
    | "canvas"
    | "webgl"
    | "server-components"
    | "isr"
    | "ssr"
    | "graphql"
    | "rest"
    | "tutorial"
    | "api-design"
    | "oauth"
    | "security"
    | "multithreading"
    | "android"
    | "swiftui"
    | "markup"
    | "semantics"
    | "accessibility"
    | "layout"
    | "responsive"
    | "queries"
    | "joins"
    | "consensus"
    | "database"
    | "sql"
    | "fullstack"
    | "react"
    | "compilers"
    | "parsers"
    | "lexing"
    | "nfa"
    | "dfa"
    | "cache"
    | "cdn"
    | "logging"
    | "monitoring"
    | "state-management"
    | "flexbox"
    | "grid"
    | "inheritance"
    | "collections"
    | "exception-handling"
    | "streams"
    | "null-safety"
    | "blocks"
    | "modules"
    | "metaprogramming"
    | "aggregation"
    | "transactions"
    | "variance"
    | "inference"
    | "animation"
    | "dark-mode"
    | "custom-themes"
    | "templates"
    | "variables"
    | "pointers"
    | "memory-management"
    | "loops"
    | "arrays"
    | "strings"
    | "STL"
    | "oop"
    | "coroutines"
    | "functional"
    | "js-variables"
    | "js-data-types"
    | "js-operators"
    | "js-control-flow"
    | "js-loops"
    | "js-functions"
    | "js-arrays"
    | "js-objects"
    | "js-strings"
    | "js-scope-closures"
    | "js-this-arrows"
    | "js-prototypes-classes"
    | "js-dom-selection"
    | "js-dom-manipulation"
    | "js-events"
    | "js-forms-validation"
    | "js-error-handling"
    | "js-json-storage"
    | "js-promises"
    | "js-async-await"
    | "js-modules"
    | "js-collections"
    | "js-iteration-generators"
    | "js-testing-debugging"
    | "html-structure"
    | "forms"
    | "media"
    | "html-validation"
    | "performance";

export interface LearningPathItem {
    id: string;
    title: string;
    description: string;
}

export interface HubResourceItem {
    id: string;
    title: string;
    category: string;
    readTime: string;
}
