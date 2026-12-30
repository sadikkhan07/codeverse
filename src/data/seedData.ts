import {
    AchievementItem,
    CatalogCourse,
    ChallengeItem,
    ChatMessage,
    ChatThread,
    CourseItem,
    ExternalCourse,
    GoalItem,
    HubResource,
    IdeProblem,
    LeaderboardEntry,
    LearningPath,
    LedgerEntry,
    McqQuestion,
    MentorMessage,
    NavGroup,
    NotificationItem,
    PartySquad,
    ProjectWorkspace,
    StoreItem,
    UserProfile,
    UserSettings,
    ViewId,
    VoiceParticipant,
} from "../types/codeverse";

export const NAV_GROUPS: NavGroup[] = [
    {
        id: "overview",
        label: "Overview",
        sectionTag: "OVERVIEW",
        icon: "layout-dashboard",
        items: [{ id: "dashboard", label: "Dashboard", icon: "layout-dashboard" }],
    },
    {
        id: "learning",
        label: "01 — Learning",
        sectionTag: "01 — LEARNING",
        icon: "graduation-cap",
        items: [
            { id: "main-courses", label: "Main Courses", icon: "book-open" },
            { id: "learning-paths", label: "Learning Paths", icon: "git-fork" },
            { id: "external-courses", label: "External Courses", icon: "external-link" },
            { id: "practice-center", label: "Practice Center", icon: "code-2" },
            { id: "projects", label: "Projects", icon: "folder-git-2" },
        ],
    },
    {
        id: "challenge",
        label: "02 — Challenge",
        sectionTag: "02 — CHALLENGE",
        icon: "trophy",
        items: [
            { id: "mcq-arena", label: "MCQ Arena", icon: "zap" },
            { id: "challenges", label: "Challenges", icon: "swords", badgeKey: "challenges" },
            { id: "leaderboard", label: "Leaderboard", icon: "bar-chart-3" },
        ],
    },
    {
        id: "discover",
        label: "03 — Discover",
        sectionTag: "03 — DISCOVER",
        icon: "compass",
        items: [
            { id: "ai-mentor", label: "AI Mentor", icon: "sparkles" },
            { id: "messages", label: "Messages", icon: "message-square", badgeKey: "messages" },
            { id: "parties", label: "Parties", icon: "users" },
            { id: "voice-room", label: "Voice Room", icon: "mic", live: true },
        ],
    },
    {
        id: "rewards",
        label: "04 — Rewards",
        sectionTag: "04 — REWARDS",
        icon: "gift",
        items: [
            { id: "code-coins", label: "Code Coins", icon: "coins" },
            { id: "store", label: "Store", icon: "shopping-bag" },
            { id: "achievements", label: "Achievements", icon: "award" },
        ],
    },
    {
        id: "account",
        label: "05 — Account",
        sectionTag: "05 — ACCOUNT",
        icon: "user-round",
        items: [
            { id: "profile", label: "Profile", icon: "user-check" },
            { id: "progress", label: "Progress", icon: "trending-up" },
            { id: "settings", label: "Settings", icon: "sliders-horizontal" },
        ],
    },
];

export const VIEW_META: Record<ViewId, { section: string; title: string }> = {
    landing: { section: "HOME", title: "Landing" },
    dashboard: { section: "OVERVIEW", title: "Dashboard" },
    "main-courses": { section: "01 — LEARNING", title: "Main Courses" },
    "learning-paths": { section: "01 — LEARNING", title: "Learning Paths" },
    "external-courses": { section: "01 — LEARNING", title: "External Courses" },
    "practice-center": { section: "01 — LEARNING", title: "Practice Center" },
    projects: { section: "01 — LEARNING", title: "Projects" },
    "mcq-arena": { section: "02 — CHALLENGE", title: "MCQ Arena" },
    challenges: { section: "02 — CHALLENGE", title: "Challenges" },
    leaderboard: { section: "02 — CHALLENGE", title: "Leaderboard" },
    "ai-mentor": { section: "03 — DISCOVER", title: "AI Mentor" },
    messages: { section: "03 — DISCOVER", title: "Messages" },
    parties: { section: "03 — DISCOVER", title: "Parties" },
    "voice-room": { section: "03 — DISCOVER", title: "Voice Room" },
    "code-coins": { section: "04 — REWARDS", title: "Code Coins" },
    store: { section: "04 — REWARDS", title: "Store" },
    achievements: { section: "04 — REWARDS", title: "Achievements" },
    profile: { section: "05 — ACCOUNT", title: "Profile" },
    progress: { section: "05 — ACCOUNT", title: "Progress" },
    settings: { section: "05 — ACCOUNT", title: "Settings" },
};

export const INITIAL_USER: UserProfile = {
    fname: "Kaelen",
    lname: " Novak",
    handle: "@kael_dev",
    initials: "KN",
    title: "Architect",
    bio: "Systems engineer building lock-free data structures, distributed consensus services, and high-throughput web runtimes.",
    level: 24,
    levelProgress: 82,
    streakDays: 18,
    hoursTotal: 142.5,
    hoursThisWeek: 11.4,
    coursesInProgress: 4,
    coursesCompleted: 11,
    seasonXp: 14920,
    lifetimeXp: 28450,
    coins: 2480,
    lifetimeCoins: 11920,
    rank: 142,
    reputation: 98,
    verifiedStacks: ["Rust", "TypeScript", "Go"],
    dailyClaimedDate: null,
    arenaRating: 1840,
    accuracyPct: 89.4,
    topicsMastered: 14,
    role: "admin",
};

export const WEEKLY_ACTIVITY = [
    { day: "MON", hours: 1.4, pct: 45, highlight: false },
    { day: "TUE", hours: 2.0, pct: 70, highlight: false },
    { day: "WED", hours: 1.6, pct: 55, highlight: false },
    { day: "THU", hours: 2.4, pct: 92, highlight: true },
    { day: "FRI", hours: 1.8, pct: 68, highlight: false },
    { day: "SAT", hours: 1.2, pct: 85, highlight: true },
    { day: "SUN", hours: 1.0, pct: 38, highlight: false },
];

export const INITIAL_COURSES: CourseItem[] = [
    {
        id: "react-patterns",
        tag: "REACT · 72% COMPLETE",
        title: "Advanced React Patterns",
        description: "Concurrent rendering, server components, and custom hooks.",
        progress: 72,
        nextLesson: 14,
        ctaLabel: "Continue Lesson 14",
    },
    {
        id: "graphs-dp",
        tag: "DSA · 54% COMPLETE",
        title: "Graphs & Dynamic Programming",
        description: "Shortest paths, topological sort, and memoized state transitions.",
        progress: 54,
        nextLesson: 9,
        ctaLabel: "Continue Lesson 9",
    },
];

export const RECOMMENDED_COURSES = [
    {
        id: "fastapi-async",
        tag: "PYTHON · INTERMEDIATE",
        title: "FastAPI & Async Microservices",
        summary: "Structured concurrency, background task queues, and OpenTelemetry tracing.",
    },
    {
        id: "docker-k8s",
        tag: "DEVOPS · BEGINNER",
        title: "Docker & Kubernetes Essentials",
        summary: "Multi-stage containers, rolling deploys, and service mesh routing.",
    },
];

export const INITIAL_GOALS: GoalItem[] = [
    {
        id: "goal-1",
        title: "Finish React Hooks Lab",
        statusLabel: "TODAY",
        completed: false,
        accent: "highlight",
    },
    {
        id: "goal-2",
        title: "Complete 5 MCQ Sprints",
        statusLabel: "3 / 5",
        completed: false,
        accent: "primary",
    },
    {
        id: "goal-3",
        title: "Review 1 Peer PR in Rust Async",
        statusLabel: "DONE",
        completed: true,
        accent: "primary",
    },
];

export const INITIAL_IDE_PROBLEMS: IdeProblem[] = [
    {
        id: "ring-buffer",
        title: "Lock-Free Ring Buffer",
        stack: "RUST · CONCURRENCY",
        difficulty: "HARD",
        xpReward: 240,
        coinReward: 180,
        fileName: "src/ring_buffer.rs",
        languageLabel: "Rust 1.82",
        prompt: "Implement a single-producer, single-consumer (SPSC) lock-free ring buffer backed by a fixed-capacity slice without using mutexes or heap allocations after initialization.",
        requirements: [
            "Use AtomicUsize with Acquire/Release memory ordering.",
            "Prevent false sharing by padding head and tail indices to 64-byte cache lines.",
            "Return Err(item) immediately when the buffer is full.",
        ],
        exampleTrace: [
            "let rb = RingBuffer::<u64, 4>::new();",
            "assert_eq!(rb.push(42), Ok(());",
            "assert_eq!(rb.pop(), Some(42));",
        ],
        hints: [
            {
                title: "Hint 1 — Cache Line Padding",
                body: "Wrap head and tail in #[repr(align(64))] structs to eliminate cross-core cache invalidation.",
            },
            {
                title: "Hint 2 — Power-of-Two Masking",
                body: "Require power-of-two capacity so index wrap-around compiles to a single bitwise AND instruction.",
            },
        ],
        starterCode: `use std::sync::atomic::{AtomicUsize, Ordering};
use std::cell::UnsafeCell;

#[repr(align(64))]
struct CachePadded(AtomicUsize);

pub struct RingBuffer<T, const N: usize> {
    head: CachePadded,
    tail: CachePadded,
    buf: [UnsafeCell<Option<T>>; N],
}

impl<T, const N: usize> RingBuffer<T, N> {
    pub fn push(&self, val: T) -> Result<(), T> {
        let tail = self.tail.0.load(Ordering::Relaxed);
        let head = self.head.0.load(Ordering::Acquire);
        if tail.wrapping_sub(head) == N { return Err(val); }
        unsafe { *self.buf[tail & (N - 1)].get() = Some(val); }
        self.tail.0.store(tail.wrapping-add(1), Ordering::Release);
        Ok()
    }
}`,
        defaultTests: [
            { id: "t1", name: "SPSC Throughput", status: "PASS", detail: "42.8M ops/sec" },
            { id: "t2", name: "Wrap Boundary", status: "PASS", detail: "Zero overwrites" },
            { id: "t3", name: "Loom Ordering", status: "READY", detail: "Pending run" },
        ],
        submissions: [
            {
                id: "sub-1",
                timestamp: "12m ago",
                passed: 2,
                total: 3,
                runtime: "1.8 ms",
                status: "PARTIAL",
            },
        ],
        solved: false,
    },
    {
        id: "lru-ttl-cache",
        title: "LRU Cache with TTL Eviction",
        stack: "TYPESCRIPT · SYSTEMS",
        difficulty: "MEDIUM",
        xpReward: 250,
        coinReward: 150,
        fileName: "src/lru_ttl_cache.ts",
        languageLabel: "TypeScript 5.8",
        prompt: "Implement O(1) get and put operations with automatic timestamp expiry in TypeScript. Expired keys must be treated as cache misses and purged lazily on read or write.",
        requirements: [
            "Guarantee O(1) lookup, insertion, and eviction using a Map and doubly linked order.",
            "Accept an optional ttlMs per entry and expire items accurately against Date.now().",
            "Evict the least recently used entry whenever capacity is exceeded.",
        ],
        exampleTrace: [
            "const cache = new LruTtlCache<string>(2);",
            'cache.put("a", "alpha", 500);',
            'cache.get("a") // => "alpha"',
        ],
        hints: [
            {
                title: "Hint 1 — Ordered JavaScript Map",
                body: "Map preserves insertion order. Re-inserting a key moves it to the most-recently-used tail in O(1).",
            },
            {
                title: "Hint 2 — Lazy Expiry Guard",
                body: "Check entry.expiresAt <= Date.now() inside get() before refreshing recency.",
            },
        ],
        starterCode: `interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class LruTtlCache<T> {
  private map = new Map<string, CacheEntry<T>>();

  constructor(private readonly capacity: number) {}

  get(key: string): T | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.map.delete(key);
      return undefined;
    }
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  put(key: string, value: T, ttlMs: number): void {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
    this.map.set(key, { value, expiresAt: Date.now() + ttlMs });
  }
}`,
        defaultTests: [
            { id: "c1", name: "O(1) Eviction Order", status: "PASS", detail: "250k ops in 14ms" },
            { id: "c2", name: "TTL Expiry Purge", status: "READY", detail: "Pending run" },
            { id: "c3", name: "Capacity Bound", status: "READY", detail: "Pending run" },
        ],
        submissions: [],
        solved: false,
    },
    {
        id: "regex-nfa",
        title: "Syntax Speedrun: Regex Parser",
        stack: "RUST · COMPILERS",
        difficulty: "HARD",
        xpReward: 300,
        coinReward: 350,
        fileName: "src/nfa.rs",
        languageLabel: "Rust 1.82",
        prompt: "Compile glob and character-class patterns into deterministic NFA states using Thompson construction without exponential backtracking.",
        requirements: [
            "Support concatenation, alternation (|), Kleene star (*), and character ranges.",
            "Ensure linear O(n * m) matching time against adversarial inputs.",
            "Return structured parse diagnostics for unclosed character brackets.",
        ],
        exampleTrace: [
            'let re = Nfa::compile("^[a-z]+_[0-9]*$").unwrap();',
            'assert!(re.is_match("codeverse_09"));',
            'assert!(!re.is_match("CODE!"));',
        ],
        hints: [
            {
                title: "Hint 1 — Shunting-Yard",
                body: "Insert explicit concatenation operators before converting infix patterns to postfix tokens.",
            },
            {
                title: "Hint 2 — Epsilon Closure",
                body: "Maintain a stamped visited array to avoid duplicate NFA state traversals.",
            },
        ],
        starterCode: `pub enum State {
    Literal(char, usize),
    Split(usize, usize),
    Match,
}

pub struct Nfa {
    states: Vec<State>,
    start: usize,
}

impl Nfa {
    pub fn is_match(&self, input: &str) -> bool {
        let mut active = vec![self.start];
        for ch in input.chars() {
            let mut next = Vec::new();
            for &id in &active {
                if let State::Literal(c, target) = self.states[id] {
                    if c == ch { next.push(target); }
                }
            }
            active = next;
        }
        active.iter().any(|&id| matches!(self.states[id], State::Match))
    }
}`,
        defaultTests: [
            { id: "r1", name: "Linear Match Guard", status: "READY", detail: "Pending run" },
            { id: "r2", name: "Alternation & Star", status: "READY", detail: "Pending run" },
            { id: "r3", name: "Char Class Ranges", status: "READY", detail: "Pending run" },
        ],
        submissions: [],
        solved: false,
    },
];

export const INITIAL_CHALLENGES: ChallengeItem[] = [
    {
        id: "blitz-48",
        title: "Weekly Blitz #48: Cache Engine",
        category: "CONTEST",
        meta: "Closes in 02:14:09 · 1,280 competing",
        description:
            "Design an O(1) LFU cache with TTL expiration and strict memory cap. Top 100 earn Season 09 Platinum multipliers.",
        xpReward: 250,
        coinReward: 150,
        participants: 1280,
        difficulty: "MEDIUM",
        ctaLabel: "Enter Arena",
        problemId: "lru-ttl-cache",
        featured: true,
        joined: false,
    },
    {
        id: "regex-speedrun",
        title: "Syntax Speedrun: Regex Parser",
        category: "SPEEDRUN",
        meta: "18:40:00 left · 350 Coins",
        description: "Compile glob and character-class patterns into deterministic NFA states with zero backtracking.",
        xpReward: 300,
        coinReward: 350,
        participants: 642,
        difficulty: "HARD",
        ctaLabel: "Join Speedrun",
        problemId: "regex-nfa",
        joined: false,
    },
    {
        id: "distributed-ratelimiter",
        title: "Lock-Free Ring Buffer",
        category: "ARCHIVE",
        meta: "Practice Archive · +240 XP",
        description:
            "Implement a single-producer, single-consumer lock-free buffer using Acquire/Release atomic semantics.",
        xpReward: 240,
        coinReward: 180,
        participants: 2104,
        difficulty: "HARD",
        ctaLabel: "Open Problem",
        problemId: "ring-buffer",
        joined: true,
    },
];

export const INITIAL_PROJECTS: ProjectWorkspace[] = [
    {
        id: "distributed-kv",
        title: "Distributed KV Store",
        stack: "RUST · RAFT",
        status: "CI PASSING",
        description: "Leader election and log replication across 5 virtual nodes with snapshot compaction.",
        milestoneLabel: "Milestone 4/5",
        progress: 78,
        ctaLabel: "Resume Build",
        repoSlug: "kael_dev/raft-kv",
    },
    {
        id: "wasm-markdown",
        title: "WASM Markdown Compiler",
        stack: "RUST + WASM",
        status: "IN REVIEW",
        description: "Zero-copy AST tokenizer compiled to WebAssembly with streaming HTML output.",
        milestoneLabel: "Milestone 2/4",
        progress: 45,
        ctaLabel: "Resume Build",
        repoSlug: "kael_dev/wasm-md",
    },
    {
        id: "telemetry-streamer",
        title: "Telemetry Streamer",
        stack: "GO · STREAMING",
        status: "92% SCORE",
        description: "High-throughput WebSocket collector with ring buffering and Prometheus exporter.",
        milestoneLabel: "Final PR",
        progress: 92,
        ctaLabel: "Submit PR",
        repoSlug: "kael_dev/telemetry-ws",
    },
];

export const MCQ_QUESTIONS: McqQuestion[] = [
    {
        id: "mcq-1",
        topic: "V8 Event Loop & Microtask Queue",
        title: "Execution Order in Node.js v22",
        code: `console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');`,
        prompt: "What is the exact output order in Node.js v22 / V8?",
        options: [
            { key: "A", text: "A -> B -> C -> D" },
            { key: "B", text: "A -> D -> C -> B" },
            { key: "C", text: "A -> C -> D -> B" },
            { key: "D", text: "A -> D -> B -> C" },
        ],
        correctKey: "B",
        explanation:
            "Synchronous statements run first (A, D), then the microtask queue drains (Promise callback C), and finally the macrotask timer phase executes (B).",
        xp: 60,
        coins: 45,
    },
    {
        id: "mcq-2",
        topic: "Rust Memory Ordering",
        title: "SPSC Producer Synchronization",
        code: `// Producer writes data before advancing tail:
unsafe { *buf[tail].get() = Some(val); }
self.tail.store(tail + 1, /* ? */);`,
        prompt: "Which memory ordering guarantees the consumer sees the written payload when it observes the updated tail?",
        options: [
            { key: "A", text: "Ordering::Relaxed" },
            { key: "B", text: "Ordering::Acquire" },
            { key: "C", text: "Ordering::Release" },
            { key: "D", text: "Ordering::Consume" },
        ],
        correctKey: "C",
        explanation:
            "Release on the producer store pairs with Acquire on the consumer load, establishing a happens-before edge so the buffer write is visible.",
        xp: 75,
        coins: 55,
    },
    {
        id: "mcq-3",
        topic: "Distributed Systems & Consensus",
        title: "Raft Quorum Size",
        code: `Cluster size N = 5 nodes
Network partition splits cluster into [A, B] and [C, D, E]`,
        prompt: "What is the minimum number of nodes required to elect a leader and commit new entries?",
        options: [
            { key: "A", text: "2 nodes" },
            { key: "B", text: "3 nodes" },
            { key: "C", text: "4 nodes" },
            { key: "D", text: "5 nodes" },
        ],
        correctKey: "B",
        explanation:
            "A Raft quorum requires floor(N/2) + 1 nodes. For N = 5, majority is 3 nodes, ensuring at most one partition can commit.",
        xp: 65,
        coins: 50,
    },
    {
        id: "mcq-4",
        topic: "TypeScript Type System",
        title: "Distributive Conditional Types",
        code: `type ToArray<T> = T extends any ? T[] : never;
type Result = ToArray<string | number>;`,
        prompt: "What type does Result evaluate to in TypeScript?",
        options: [
            { key: "A", text: "(string | number)[]" },
            { key: "B", text: "string[] | number[]" },
            { key: "C", text: "never" },
            { key: "D", text: "[string, number]" },
        ],
        correctKey: "B",
        explanation:
            "Naked type parameters inside conditional types distribute over unions, producing string[] | number[].",
        xp: 70,
        coins: 50,
    },
    {
        id: "mcq-5",
        topic: "PostgreSQL Internals",
        title: "Zero-Downtime Index Creation",
        code: `CREATE INDEX CONCURRENTLY idx_users_email
ON users (email);`,
        prompt: "Why is CONCURRENTLY preferred for large production tables in PostgreSQL?",
        options: [
            { key: "A", text: "It skips creating B-tree leaf pages" },
            { key: "B", text: "It avoids blocking concurrent INSERT, UPDATE, and DELETE writes" },
            { key: "C", text: "It compresses index entries by 80%" },
            { key: "D", text: "It runs inside an explicit BEGIN/COMMIT transaction block" },
        ],
        correctKey: "B",
        explanation:
            "CREATE INDEX CONCURRENTLY takes a weaker SHARE UPDATE EXCLUSIVE lock so production writes continue without stalling.",
        xp: 60,
        coins: 45,
    },
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
    {
        rank: 1,
        handle: "@sora_kernel",
        name: "Sora Takahashi",
        division: "Grandmaster",
        stack: "Rust / C++",
        streak: 31,
        xp: 24810,
        wins: 19,
    },
    {
        rank: 2,
        handle: "@mira_ast",
        name: "Mira Lindholm",
        division: "Grandmaster",
        stack: "TypeScript",
        streak: 27,
        xp: 23490,
        wins: 14,
    },
    {
        rank: 3,
        handle: "@devon_ops",
        name: "Devon Alvarez",
        division: "Platinum",
        stack: "Go / K8s",
        streak: 22,
        xp: 21940,
        wins: 11,
    },
    {
        rank: 4,
        handle: "@lin_vector",
        name: "Lin Wei",
        division: "Platinum",
        stack: "Python / CUDA",
        streak: 19,
        xp: 20115,
        wins: 9,
    },
    {
        rank: 5,
        handle: "@tomas_zig",
        name: "Tomas Novak",
        division: "Platinum",
        stack: "Zig / C",
        streak: 16,
        xp: 18640,
        wins: 7,
    },
    {
        rank: 141,
        handle: "@aria_wasm",
        name: "Aria Patel",
        division: "Gold",
        stack: "Rust / TS",
        streak: 14,
        xp: 15040,
        wins: 5,
    },
    {
        rank: 142,
        handle: "@kael_dev",
        name: "Kaelen Novak",
        division: "Gold",
        stack: "Rust / TS",
        streak: 18,
        xp: 14920,
        wins: 6,
        isYou: true,
    },
    {
        rank: 143,
        handle: "@niko_grpc",
        name: "Niko Vance",
        division: "Gold",
        stack: "Go / Postgres",
        streak: 11,
        xp: 14710,
        wins: 4,
    },
];

export const INITIAL_THREADS: ChatThread[] = [
    {
        id: "rust-async-party",
        title: "Rust Async Party",
        subtitle: "4 members online",
        type: "party",
        unread: 4,
        onlineCount: 4,
        messages: [
            {
                id: "m1",
                sender: "@sora_kernel",
                initials: "SK",
                timestamp: "14m ago",
                text: "Watch out for cancel safety inside tokio::select! branches when draining the bounded channel.",
            },
            {
                id: "m2",
                sender: "@mira_ast",
                initials: "MA",
                timestamp: "2m ago",
                text: "Pushed the Tokio select! benchmark — p99 latency dropped from 4.2ms to 1.1ms.",
            },
            {
                id: "m3",
                sender: "@kael_dev",
                initials: "KN",
                timestamp: "Just now",
                text: "Nice! Merging the lock-free ring buffer branch right after tests pass.",
                isYou: true,
            },
        ],
    },
    {
        id: "devon-ops",
        title: "@devon_ops",
        subtitle: "Direct message",
        type: "direct",
        unread: 0,
        messages: [
            {
                id: "d1",
                sender: "@devon_ops",
                initials: "DO",
                timestamp: "18m ago",
                text: "Shared the Postgres zero-downtime migration checklist in our squad repo.",
            },
            {
                id: "d2",
                sender: "@kael_dev",
                initials: "KN",
                timestamp: "12m ago",
                text: "Got it, reviewing the expand-and-contract steps before we roll out Friday.",
                isYou: true,
            },
        ],
    },
    {
        id: "aria-wasm",
        title: "@aria_wasm",
        subtitle: "Direct message",
        type: "direct",
        unread: 0,
        messages: [
            {
                id: "a1",
                sender: "@aria_wasm",
                initials: "AW",
                timestamp: "3h ago",
                text: "Your WASM tokenizer hit 1.4 GB/s in Chromium. Ready for the benchmark write-up?",
            },
        ],
    },
];

export const INITIAL_PARTIES: PartySquad[] = [
    {
        id: "rust-async-builders",
        name: "Rust Async Builders",
        status: "YOUR SQUAD",
        membersCurrent: 4,
        membersMax: 5,
        description: "Building a distributed task queue with Tokio & gRPC.",
        stack: "Rust · Tokio · gRPC",
        joined: true,
        requested: false,
        xpBonus: "+25% Co-Op XP",
    },
    {
        id: "frontend-perf-lab",
        name: "Frontend Perf Lab",
        status: "RECRUITING",
        membersCurrent: 3,
        membersMax: 4,
        description: "Profiling 60fps canvas rendering and WebWorker pools.",
        stack: "TypeScript · WebGPU",
        joined: false,
        requested: false,
        xpBonus: "+25% Co-Op XP",
    },
    {
        id: "algo-grind-nightly",
        name: "Algo Grind Nightly",
        status: "RECRUITING",
        membersCurrent: 5,
        membersMax: 6,
        description: "Daily 45-minute graph and DP pair-programming sessions.",
        stack: "Python · C++ · Rust",
        joined: false,
        requested: false,
        xpBonus: "+25% Co-Op XP",
    },
];

export const INITIAL_VOICE_PARTICIPANTS: VoiceParticipant[] = [
    { id: "vp1", handle: "@sora_kernel", initials: "SK", role: "Speaking" },
    { id: "vp2", handle: "@kael_dev (You)", initials: "KN", role: "Listening", isYou: true },
    { id: "vp3", handle: "@mira_ast", initials: "MA", role: "Muted" },
    { id: "vp4", handle: "@devon_ops", initials: "DO", role: "Listening" },
];

export const INITIAL_VOICE_THREAD: ChatMessage[] = [
    {
        id: "vt1",
        sender: "@sora_kernel",
        initials: "SK",
        timestamp: "3m ago",
        text: "Check line 7 — Relaxed atomic fetch_add avoids fence overhead on x86.",
    },
    {
        id: "vt2",
        sender: "@mira_ast",
        initials: "MA",
        timestamp: "1m ago",
        text: "Confirmed on ARM64 too, Acquire/Release is sufficient here.",
    },
];

export const INITIAL_SCRATCHPAD = `// Shared Scratchpad — Cache-Line Alignment Benchmark
#[repr(align(64))]
pub struct AlignedCounter(pub AtomicU64);

pub fn benchmark_ping_pong(a: &AlignedCounter, b: &AlignedCounter) {
    for _ in 0..1_000_000 {
        a.0.fetch_add(1, Ordering::Relaxed);
        b.0.load(Ordering::Acquire);
    }
}`;

export const INITIAL_LEDGER: LedgerEntry[] = [
    {
        id: "l1",
        title: "18-Day Streak Multiplier (1.5x)",
        timestamp: "Today · 09:10 UTC",
        amount: 75,
    },
    {
        id: "l2",
        title: "Peer PR Review Verified",
        timestamp: "Yesterday · 21:44 UTC",
        amount: 120,
    },
    {
        id: "l3",
        title: "MCQ Arena 5-Win Streak",
        timestamp: "2 days ago",
        amount: 145,
    },
    {
        id: "l4",
        title: "Weekly Blitz #47 Participation",
        timestamp: "5 days ago",
        amount: 200,
    },
];

export const STORE_ITEMS: StoreItem[] = [
    {
        id: "sandbox-50h",
        title: "Cloud Sandbox 50h Pack",
        category: "Compute",
        icon: "server",
        cost: 800,
        desc: "Dedicated 8-vCPU containers for distributed systems labs.",
    },
    {
        id: "keycaps",
        title: "Amber Roast PBT Keycaps",
        category: "Hardware",
        icon: "keyboard",
        cost: 2400,
        desc: "Double-shot mechanical keycaps in Dark Roast and Gold.",
    },
    {
        id: "hud-frame",
        title: "HUD Telemetry Profile Frame",
        category: "Cosmetics",
        icon: "sparkles",
        cost: 450,
        desc: "Subtle animated amber frame for your public developer profile.",
    },
    {
        id: "arena-pass",
        title: "Priority Arena Queue Pass",
        category: "Compute",
        icon: "zap",
        cost: 600,
        desc: "Instant matchmaking and post-match compiler trace logs.",
    },
    {
        id: "titanium-mug",
        title: "CodeVerse Titanium Mug",
        category: "Hardware",
        icon: "coffee",
        cost: 1800,
        desc: "Laser-etched 350ml double-wall matte espresso tumbler.",
    },
    {
        id: "staff-review",
        title: "1-on-1 Staff Architect Review",
        category: "Compute",
        icon: "user-check",
        cost: 3200,
        desc: "45-minute live architecture critique on any shipped repo.",
    },
];

export const INITIAL_ACHIEVEMENTS: AchievementItem[] = [
    {
        id: "dp-ii",
        title: "Dynamic Programming II",
        rarity: "RARE",
        description: "Solved 25 memoization and state-compression problems under time.",
        unlocked: true,
        unlockedAt: "Unlocked 6 days ago",
        progressCurrent: 25,
        progressTarget: 25,
        icon: "award",
        category: "Arena",
    },
    {
        id: "zero-bug-shipper",
        title: "Zero-Bug Shipper",
        rarity: "EPIC",
        description: "Passed all integration suites on first PR submission 5 times.",
        unlocked: true,
        unlockedAt: "Unlocked 2 days ago",
        progressCurrent: 5,
        progressTarget: 5,
        icon: "shield-check",
        category: "Systems",
    },
    {
        id: "streak-14",
        title: "14-Day Streak Master",
        rarity: "RARE",
        description: "Maintained a verified coding streak for 14 consecutive days.",
        unlocked: true,
        unlockedAt: "Unlocked 4 days ago",
        progressCurrent: 14,
        progressTarget: 14,
        icon: "flame",
        category: "Streaks",
    },
    {
        id: "ts-architect",
        title: "TypeScript Architect",
        rarity: "RARE",
        description: "Scored 100% accuracy on the Type System & Generics diagnostic.",
        unlocked: true,
        unlockedAt: "Unlocked last week",
        progressCurrent: 10,
        progressTarget: 10,
        icon: "code-2",
        category: "Systems",
    },
    {
        id: "mentor-signal",
        title: "Mentor Signal",
        rarity: "EPIC",
        description: "Complete 10 peer code reviews rated helpful by authors.",
        unlocked: false,
        progressCurrent: 9,
        progressTarget: 10,
        icon: "users",
        category: "Community",
    },
    {
        id: "lock-free-master",
        title: "Lock-Free Pioneer",
        rarity: "LEGENDARY",
        description: "Solve a Hard concurrency lab in Practice Center IDE with 100% passing tests.",
        unlocked: false,
        progressCurrent: 0,
        progressTarget: 1,
        icon: "cpu",
        category: "Systems",
    },
    {
        id: "treasury-patron",
        title: "Rewards Collector",
        rarity: "COMMON",
        description: "Redeem your first perk in the Developer Rewards Store.",
        unlocked: false,
        progressCurrent: 0,
        progressTarget: 1,
        icon: "shopping-bag",
        category: "Community",
    },
    {
        id: "arena-sprinter",
        title: "Arena Sprinter",
        rarity: "RARE",
        description: "Complete a full MCQ Arena sprint and lock in all 5 answers.",
        unlocked: false,
        progressCurrent: 0,
        progressTarget: 1,
        icon: "zap",
        category: "Arena",
    },
    {
        id: "path-pioneer",
        title: "Path Pioneer",
        rarity: "COMMON",
        description: "Enroll in a learning path and complete the first lesson.",
        unlocked: false,
        progressCurrent: 0,
        progressTarget: 1,
        icon: "git-fork",
        category: "Learning",
    },
    {
        id: "roadmap-runner",
        title: "Roadmap Runner",
        rarity: "RARE",
        description: "Pass a module completion assessment in any learning path.",
        unlocked: false,
        progressCurrent: 0,
        progressTarget: 1,
        icon: "layers",
        category: "Learning",
    },
    {
        id: "path-graduate",
        title: "Path Graduate",
        rarity: "LEGENDARY",
        description: "Complete every module in a learning path and earn its certificate.",
        unlocked: false,
        progressCurrent: 0,
        progressTarget: 1,
        icon: "graduation-cap",
        category: "Learning",
    },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
    {
        id: "n1",
        title: "Weekly Blitz #48 is live",
        detail: "Cache Engine closes in 2h 14m. +250 XP on completion.",
        time: "8m ago",
        read: false,
        targetView: "challenges",
    },
    {
        id: "n2",
        title: "4 new messages in Rust Async Party",
        detail: "@mira_ast pushed the Tokio select! benchmark.",
        time: "2m ago",
        read: false,
        targetView: "messages",
    },
    {
        id: "n3",
        title: "1,080 XP to Platinum Division",
        detail: "Complete two Hard problems or a daily sprint to advance.",
        time: "1h ago",
        read: false,
        targetView: "leaderboard",
    },
];

export const INITIAL_SETTINGS: UserSettings = {
    vimKeybindings: true,
    fontLigatures: true,
    autoSyncScratchpad: true,
    publicLeaderboardRank: true,
    twoFactorEnabled: true,
    weeklyDigestEmail: false,
    compactSidebarDefault: false,
    soundEffects: true,
    editorTabSize: 4,
};

export const SKILL_TRACKS = [
    { id: "systems", title: "Systems & Concurrency", pct: 84, hours: 52.4, modules: "16 / 19 modules" },
    { id: "algos", title: "Algorithms & Graphs", pct: 72, hours: 44.1, modules: "13 / 18 modules" },
    { id: "dist", title: "Distributed Architecture", pct: 58, hours: 31.8, modules: "7 / 12 modules" },
    { id: "web-perf", title: "Frontend Runtime & Perf", pct: 64, hours: 14.2, modules: "9 / 14 modules" },
];

export const INITIAL_CATALOG_COURSES: CatalogCourse[] = [
    {
        id: "cat-javascript",
        title: "JavaScript",
        language: "JavaScript",
        level: "Beginner",
        topics: [
            "js-variables",
            "js-data-types",
            "js-operators",
            "js-control-flow",
            "js-loops",
            "js-functions",
            "js-arrays",
            "js-objects",
            "js-strings",
            "js-scope-closures",
            "js-this-arrows",
            "js-prototypes-classes",
            "js-dom-selection",
            "js-dom-manipulation",
            "js-events",
            "js-forms-validation",
            "js-error-handling",
            "js-json-storage",
            "js-promises",
            "js-async-await",
            "js-modules",
            "js-collections",
            "js-iteration-generators",
            "js-testing-debugging",
        ],
        lessonsTotal: 24,
        lessonsCompleted: 0,
        durationHours: 16.0,
        description:
            "From var, let, and const to DOM manipulation, async/await, modules, and modern JavaScript patterns.",
        enrolled: false,
        xpReward: 480,
        logo: "javascript",
    },
    {
        id: "cat-graphs-dp",
        title: "Python",
        language: "Python",
        level: "Intermediate",
        topics: ["algorithms", "data-structures", "algorithms", "dp"],
        lessonsTotal: 16,
        lessonsCompleted: 9,
        durationHours: 14.0,
        description: "Shortest paths, topological ordering, bitmask DP, and memoized state compression.",
        enrolled: true,
        xpReward: 480,
        logo: "trophy",
    },
    {
        id: "cat-rust-atomics",
        title: "Rust ",
        language: "Rust",
        level: "Advanced",
        topics: ["memory-safety", "concurrency", "ownership", "lifetimes", "borrowing", "error-handling"],
        lessonsTotal: 14,
        lessonsCompleted: 10,
        durationHours: 12.0,
        description: "Memory ordering, false sharing mitigation, SPSC ring buffers, and Loom verification.",
        enrolled: true,
        xpReward: 560,
        logo: "cpu",
    },
    {
        id: "cat-docker-k8s",
        title: "Docker & Kubernetes Essentials",
        language: "Go",
        level: "Beginner",
        topics: ["devops", "docker", "kubernetes", "ci-cd", "testing-infra"],
        lessonsTotal: 15,
        lessonsCompleted: 0,
        durationHours: 9.0,
        description: "Multi-stage builds, rolling deployments, health probes, and service mesh traffic routing.",
        enrolled: false,
        xpReward: 310,
        logo: "server",
    },
    {
        id: "cat-ts-internals",
        title: "TypeScript",
        language: "TypeScript",
        level: "Advanced",
        topics: ["types", "generics", "variance", "inference"],
        lessonsTotal: 11,
        lessonsCompleted: 11,
        durationHours: 6.5,
        description: "Conditional distribution, recursive mapped types, variance annotations, and inference.",
        enrolled: true,
        xpReward: 390,
        logo: "code-2",
    },
    {
        id: "cat-react",
        title: "React",
        language: "JavaScript",
        level: "Advanced",
        topics: [
            "reactivity",
            "components",
            "props-state",
            "hooks",
            "context-api",
            "routing",
            "api-design",
            "state-management",
        ],
        lessonsTotal: 20,
        lessonsCompleted: 0,
        durationHours: 13.0,
        description: "Modern React development with hooks, context, and production best practices.",
        enrolled: false,
        xpReward: 500,
        logo: "router",
    },
    {
        id: "cat-tailwind",
        title: "Tailwind CSS",
        language: "CSS",
        level: "Advanced",
        topics: ["styling", "responsive", "flexbox", "grid", "animation", "dark-mode", "custom-themes"],
        lessonsTotal: 18,
        lessonsCompleted: 0,
        durationHours: 12.0,
        description: "Utility-first CSS framework for rapid UI development.",
        enrolled: false,
        xpReward: 450,
        logo: "palette",
    },
    {
        id: "cat-c",
        title: "C Programming",
        language: "C",
        level: "Beginner",
        topics: ["syntax", "variables", "pointers", "memory-management", "loops", "functions", "arrays", "strings"],
        lessonsTotal: 22,
        lessonsCompleted: 0,
        durationHours: 15.0,
        description: "Procedural programming language foundational concepts.",
        enrolled: false,
        xpReward: 400,
        logo: "c",
    },
    {
        id: "cat-cpp",
        title: "C++",
        language: "C++",
        level: "Advanced",
        topics: ["syntax", "objects", "inheritance", "memory-management", "templates", "STL", "pointers"],
        lessonsTotal: 25,
        lessonsCompleted: 0,
        durationHours: 18.0,
        description: "Systems programming with object-oriented and generic features.",
        enrolled: false,
        xpReward: 500,
        logo: "c-plus",
    },
    {
        id: "cat-java",
        title: "Java",
        language: "Java",
        level: "Intermediate",
        topics: ["oop", "generics", "collections", "exception-handling", "streams", "concurrency"],
        lessonsTotal: 20,
        lessonsCompleted: 0,
        durationHours: 14.0,
        description: "Enterprise-grade object-oriented programming language.",
        enrolled: false,
        xpReward: 480,
        logo: "java",
    },
    {
        id: "kotlin",
        title: "Kotlin",
        language: "Kotlin",
        level: "Intermediate",
        topics: ["oop", "null-safety", "coroutines", "android", "functional"],
        lessonsTotal: 16,
        lessonsCompleted: 0,
        durationHours: 12.0,
        description: "Modern concise language for Android and backend development.",
        enrolled: false,
        xpReward: 420,
        logo: "kotlin",
    },
    {
        id: "cat-swift",
        title: "Swift",
        language: "Swift",
        level: "Intermediate",
        topics: ["oop", "swiftui", "functional", "performance"],
        lessonsTotal: 18,
        lessonsCompleted: 0,
        durationHours: 13.0,
        description: "Apple's language for iOS and macOS development.",
        enrolled: false,
        xpReward: 440,
        logo: "swift",
    },
    {
        id: "cat-ruby",
        title: "Ruby",
        language: "JavaScript", // Using JavaScript as fallback; Ruby concepts mapped to relevant topics
        level: "Intermediate",
        topics: ["objects", "blocks", "modules", "metaprogramming", "testing"],
        lessonsTotal: 15,
        lessonsCompleted: 0,
        durationHours: 11.0,
        description: "Elegant dynamic language for web development and scripting.",
        enrolled: false,
        xpReward: 380,
        logo: "ruby",
    },
    {
        id: "cat-sql",
        title: "SQL",
        language: "SQL",
        level: "Intermediate",
        topics: ["queries", "joins", "migrations", "aggregation", "indexing", "transactions"],
        lessonsTotal: 14,
        lessonsCompleted: 0,
        durationHours: 10.0,
        description: "Standard database query language.",
        enrolled: false,
        xpReward: 350,
        logo: "database",
    },
    {
        id: "cat-html",
        title: "HTML",
        language: "HTML",
        level: "Beginner",
        topics: ["html-structure", "semantics", "forms", "accessibility", "media", "html-validation"],
        lessonsTotal: 16,
        lessonsCompleted: 0,
        durationHours: 9.0,
        description: "Semantic document structure, accessible forms and media, and valid markup.",
        enrolled: false,
        xpReward: 320,
        logo: "html",
    },
];

export const INITIAL_EXTERNAL_COURSES: ExternalCourse[] = [
    {
        id: "ext-git-github",
        title: "Git & GitHub",
        provider: "Self-Paced",
        topics: ["ci-cd"],
        duration: "Self-paced",
        url: "https://github.com",
        status: "Not Started",
        notes: "",
    },
    {
        id: "ext-os",
        title: "Operating Systems",
        provider: "Self-Paced",
        topics: ["concurrency"],
        duration: "Self-paced",
        url: "https://en.wikipedia.org/wiki/Operating_system",
        status: "Not Started",
        notes: "",
    },
    {
        id: "ext-linux",
        title: "Linux Distribution Systems",
        provider: "Self-Paced",
        topics: ["docker"],
        duration: "Self-paced",
        url: "https://www.linux.org",
        status: "Not Started",
        notes: "",
    },
    {
        id: "ext-devops",
        title: "DevOps",
        provider: "Self-Paced",
        topics: ["ci-cd"],
        duration: "Self-paced",
        url: "https://en.wikipedia.org/wiki/DevOps",
        status: "Not Started",
        notes: "",
    },
    {
        id: "ext-docker",
        title: "Docker",
        provider: "Self-Paced",
        topics: ["docker"],
        duration: "Self-paced",
        url: "https://www.docker.com",
        status: "Not Started",
        notes: "",
    },
    {
        id: "ext-kubernetes",
        title: "Kubernetes",
        provider: "Self-Paced",
        topics: ["kubernetes"],
        duration: "Self-paced",
        url: "https://kubernetes.io",
        status: "Not Started",
        notes: "",
    },
    {
        id: "ext-dbms",
        title: "DBMS",
        provider: "Self-Paced",
        topics: ["database", "sql"],
        duration: "Self-paced",
        url: "https://en.wikipedia.org/wiki/Database",
        status: "Not Started",
        notes: "",
    },
    {
        id: "ext-dsa",
        title: "DSA",
        provider: "Self-Paced",
        topics: ["dsa"],
        duration: "Self-paced",
        url: "https://en.wikipedia.org/wiki/Data_structure",
        status: "Not Started",
        notes: "",
    },
    {
        id: "ext-aiml",
        title: "AI & ML",
        provider: "Self-Paced",
        topics: ["concurrency"],
        duration: "Self-paced",
        url: "https://en.wikipedia.org/wiki/Machine_learning",
        status: "Not Started",
        notes: "",
    },
];

export const INITIAL_MENTOR_MESSAGES: MentorMessage[] = [
    {
        id: "mentor-welcome",
        role: "assistant",
        timestamp: "Ready",
        mode: "general",
        text: "Welcome to the AI Mentor. Ask me to explain systems concepts, review code from your Practice Center IDE, walk through architecture trade-offs, or untangle a stubborn bug.",
    },
];

export const HUB_RESOURCES: HubResource[] = [
    {
        id: "hub-atomics",
        title: "Acquire & Release Memory Ordering",
        category: "Cheatsheets",
        readTime: "5 min read",
        summary: "A concise reference mapping Rust atomic orderings to CPU fence guarantees on x86-64 and ARM64.",
        keyPoints: [
            "Relaxed guarantees atomicity only—never ordering across unrelated writes.",
            "Release on a store pairs with Acquire on a load to create a happens-before edge.",
            "SeqCst adds a total global modification order across all threads at higher barrier cost.",
        ],
        codeSnippet: `// Producer writes payload before publishing tail
unsafe { *buf[idx].get() = Some(value); }
tail.store(next, Ordering::Release);

// Consumer observes tail before reading payload
let t = tail.load(Ordering::Acquire);`,
        language: "Rust",
        mentorPrompt:
            "Explain Acquire vs Release memory ordering using a simple producer-consumer ring buffer example.",
    },
    {
        id: "hub-event-loop",
        title: "V8 Event Loop & Microtask Queue",
        category: "Guides",
        readTime: "6 min read",
        summary: "Trace synchronous call stacks, Promise microtasks, requestAnimationFrame, and macrotask timers.",
        keyPoints: [
            "The call stack always executes to completion before draining any queued callbacks.",
            "All Promise.then microtasks drain completely before the next timer or I/O callback runs.",
            "Starving the microtask queue with recursive promises freezes UI rendering frames.",
        ],
        codeSnippet: `console.log('sync-1');
setTimeout(() => console.log('timer'), 0);
queueMicrotask(() => console.log('microtask'));
console.log('sync-2');
// Output: sync-1, sync-2, microtask, timer`,
        language: "TypeScript",
        mentorPrompt:
            "Walk me through a tricky Node.js event loop execution order example with setTimeout, Promise.then, and process.nextTick.",
    },
    {
        id: "hub-raft",
        title: "Raft Consensus in Practice",
        category: "System Design",
        readTime: "9 min read",
        summary: "How leader election, term monotonicity, and majority quorums prevent split-brain commits.",
        keyPoints: [
            "A cluster of N nodes requires floor(N/2) + 1 votes to elect a leader or commit entries.",
            "Randomized election timeouts minimize repeated split votes during partitions.",
            "Log compaction snapshots keep recovery bounded for long-lived state machines.",
        ],
        codeSnippet: `// Majority quorum check
function hasQuorum(acks: number, clusterSize: number): boolean {
  return acks >= Math.floor(clusterSize / 2) + 1;
}`,
        language: "TypeScript",
        mentorPrompt:
            "What happens during a Raft network partition when an old leader stays isolated from the majority?",
    },
    {
        id: "hub-postgres-index",
        title: "Zero-Downtime Postgres Migrations",
        category: "Debugging",
        readTime: "7 min read",
        summary: "Expand-and-contract patterns and non-blocking index builds for high-write production tables.",
        keyPoints: [
            "Use CREATE INDEX CONCURRENTLY outside explicit transactions to avoid write stalls.",
            "Set lock_timeout before ALTER TABLE statements to prevent cascading queue pileups.",
            "Add nullable columns first, backfill in batches, then apply NOT NULL constraints safely.",
        ],
        codeSnippet: `SET lock_timeout = '2s';
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_events_user_created
  ON events (user_id, created_at DESC);`,
        language: "SQL",
        mentorPrompt: "Give me a safe step-by-step zero-downtime Postgres migration plan for renaming a hot column.",
    },
    {
        id: "hub-react-perf",
        title: "Diagnosing React Re-render Cascades",
        category: "Debugging",
        readTime: "5 min read",
        summary: "Pinpoint unstable object references, context churn, and expensive commit phases quickly.",
        keyPoints: [
            "Split fast-changing state from stable action dispatchers across separate contexts.",
            "Use useTransition for non-urgent filter/search updates to keep typing responsive.",
            "Memoize derived lists only when profiling confirms measurable render overhead.",
        ],
        codeSnippet: `const [isPending, startTransition] = useTransition();
const handleFilter = (next: string) => {
  startTransition(() => setFilter(next));
};`,
        language: "TSX",
        mentorPrompt: "How do I diagnose and fix excessive re-renders caused by a single large React Context provider?",
    },
    {
        id: "hub-cache-design",
        title: "LRU vs LFU Eviction Trade-Offs",
        category: "System Design",
        readTime: "6 min read",
        summary: "Choosing between recency-biased and frequency-biased eviction with TTL expiration policies.",
        keyPoints: [
            "LRU offers O(1) ops with a hash map + doubly linked list, ideal for temporal locality.",
            "LFU protects hot keys from one-time sequential scan bursts.",
            "Lazy TTL purging avoids background timer overhead while bounding stale reads.",
        ],
        codeSnippet: `// Refresh recency in an ordered JS Map
map.delete(key);
map.set(key, entry);`,
        language: "TypeScript",
        mentorPrompt: "Compare LRU, LFU, and TinyLFU cache eviction strategies and when to pick each one.",
    },
];

export const INITIAL_LEARNING_PATHS: LearningPath[] = [
    {
        id: "path-fullstack",
        title: "Full Stack Developer",
        roleTag: "ACTIVE PATH",
        description: "End-to-end architecture from reactive UIs and type-safe APIs to production deployment.",
        totalHours: 68,
        stages: [
            {
                id: "fs-1",
                order: 1,
                title: "TypeScript & Modern Web Foundations",
                summary: "Strict type modeling, async control flow, and DOM performance.",
                duration: "10h",
                completed: true,
                targetView: "main-courses",
            },
            {
                id: "fs-2",
                order: 2,
                title: "Advanced React Patterns",
                summary: "Hooks composition, concurrent updates, and accessible design systems.",
                duration: "12h",
                completed: true,
                targetView: "main-courses",
            },
            {
                id: "fs-3",
                order: 3,
                title: "API Design & Postgres Indexing",
                summary: "Schema migrations, query plans, and zero-downtime rollouts.",
                duration: "14h",
                completed: true,
                targetView: "main-courses",
            },
            {
                id: "fs-4",
                order: 4,
                title: "Distributed Auth & API Gateway",
                summary: "Token rotation, rate limiting, and caching strategies.",
                duration: "12h",
                completed: false,
                targetView: "practice-center",
                targetProblemId: "lru-ttl-cache",
            },
            {
                id: "fs-5",
                order: 5,
                title: "Containers & CI/CD Pipelines",
                summary: "Docker builds, automated suites, and observability.",
                duration: "10h",
                completed: false,
                targetView: "projects",
            },
            {
                id: "fs-6",
                order: 6,
                title: "Production Capstone Review",
                summary: "Ship a full-stack service and pass staff architecture critique.",
                duration: "10h",
                completed: false,
                targetView: "projects",
            },
        ],
    },
    {
        id: "path-systems",
        title: "Systems & Concurrency Engineer",
        roleTag: "SPECIALIZATION",
        description: "Low-level runtime performance, memory models, lock-free queues, and WebAssembly.",
        totalHours: 54,
        stages: [
            {
                id: "sys-1",
                order: 1,
                title: "Ownership, Borrowing & Lifetimes",
                summary: "Zero-cost memory safety without garbage collection pauses.",
                duration: "9h",
                completed: true,
                targetView: "main-courses",
            },
            {
                id: "sys-2",
                order: 2,
                title: "Cache Lines & False Sharing",
                summary: "Struct alignment, prefetching, and benchmark profiling.",
                duration: "10h",
                completed: true,
                targetView: "practice-center",
                targetProblemId: "ring-buffer",
            },
            {
                id: "sys-3",
                order: 3,
                title: "Acquire/Release Atomic Ordering",
                summary: "Build verified SPSC ring buffers without mutexes.",
                duration: "12h",
                completed: false,
                targetView: "practice-center",
                targetProblemId: "ring-buffer",
            },
            {
                id: "sys-4",
                order: 4,
                title: "Finite Automata & Parsers",
                summary: "Thompson NFA construction and zero-copy tokenizers.",
                duration: "11h",
                completed: false,
                targetView: "practice-center",
                targetProblemId: "regex-nfa",
            },
            {
                id: "sys-5",
                order: 5,
                title: "Consensus & Raft Replication",
                summary: "Leader election, heartbeats, and log compaction.",
                duration: "12h",
                completed: false,
                targetView: "projects",
            },
        ],
    },
    {
        id: "path-algorithms",
        title: "Algorithms & Competitive Speed",
        roleTag: "ARENA PREP",
        description: "Pattern fluency across graphs, dynamic programming, and timed technical sprints.",
        totalHours: 42,
        stages: [
            {
                id: "alg-1",
                order: 1,
                title: "Sliding Windows & Two Pointers",
                summary: "Linear array scans and prefix state tables.",
                duration: "8h",
                completed: true,
                targetView: "mcq-arena",
            },
            {
                id: "alg-2",
                order: 2,
                title: "Trees, Heaps & Tries",
                summary: "Priority scheduling and prefix lookup engines.",
                duration: "10h",
                completed: true,
                targetView: "main-courses",
            },
            {
                id: "alg-3",
                order: 3,
                title: "Graphs & Shortest Paths",
                summary: "Dijkstra, topological sort, and union-find.",
                duration: "12h",
                completed: false,
                targetView: "challenges",
            },
            {
                id: "alg-4",
                order: 4,
                title: "Memoized Dynamic Programming",
                summary: "State transitions and space-optimized tables.",
                duration: "12h",
                completed: false,
                targetView: "challenges",
            },
        ],
    },
];
