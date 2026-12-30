import React from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";
import { RECOMMENDED_COURSES, WEEKLY_ACTIVITY } from "../data/seedData";

export const DashboardPage: React.FC = () => {
    const {
        user,
        courses,
        learningPaths,
        goals,
        achievements,
        navigate,
        openProblem,
        advanceCourseLesson,
        toggleGoal,
    } = useCodeVerse();

    const unlockedAchievements = achievements.filter((a) => a.unlocked).slice(0, 2);
    const activePath = learningPaths[0];
    const activePathDone = activePath ? activePath.stages.filter((s) => s.completed).length : 0;
    const activePathTotal = activePath ? activePath.stages.length : 6;
    const activePathPct = activePathTotal > 0 ? Math.round((activePathDone / activePathTotal) * 100) : 0;
    const nextStage = activePath?.stages.find((s) => !s.completed);

    return (
        <div className="flex flex-col gap-7">
            {/* Welcome Banner */}
            <section className="hud-card rounded-2xl border p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex flex-col gap-1.5 max-w-2xl">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                        Developer Workspace · Day {user.streakDays} Streak
                    </span>
                    <h1 className="font-display text-3xl lg:text-[36px] lg:leading-[42px] font-bold tracking-tight text-text-primary text-balance">
                        Welcome back, {user.name.split(" ")[0]}
                    </h1>
                    <p className="font-body text-sm text-text-secondary leading-relaxed">
                        You are 64% through your Full Stack Architect path. Complete today’s 30-minute module to keep
                        your {user.streakDays}-day streak alive.
                    </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={() => openProblem("lru-ttl-cache")}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary font-label text-sm font-semibold hover:bg-accent-amber transition-colors cursor-pointer whitespace-nowrap"
                    >
                        <Icon name="play" className="w-4 h-4" strokeWidth={2} />
                        <span>Resume Learning</span>
                    </button>
                </div>
            </section>

            {/* 6 Core Analytics Cards */}
            <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <article className="hud-card hud-card-hover rounded-2xl border p-4 flex flex-col gap-1">
                    <span className="font-mono text-[11px] font-semibold text-text-muted tracking-wider">STREAK</span>
                    <span className="font-headline text-2xl font-semibold text-highlight tabular-nums">
                        {user.streakDays} Days
                    </span>
                    <span className="font-body text-xs text-primary">Personal best</span>
                </article>

                <article className="hud-card hud-card-hover rounded-2xl border p-4 flex flex-col gap-1">
                    <span className="font-mono text-[11px] font-semibold text-text-muted tracking-wider">HOURS</span>
                    <span className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
                        {user.hoursTotal.toFixed(1)}h
                    </span>
                    <span className="font-body text-xs text-primary">+{user.hoursThisWeek.toFixed(1)}h wk</span>
                </article>

                <article className="hud-card hud-card-hover rounded-2xl border p-4 flex flex-col gap-1">
                    <span className="font-mono text-[11px] font-semibold text-text-muted tracking-wider">
                        IN PROGRESS
                    </span>
                    <span className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
                        {user.coursesInProgress}
                    </span>
                    <span className="font-body text-xs text-text-secondary">Courses active</span>
                </article>

                <article className="hud-card hud-card-hover rounded-2xl border p-4 flex flex-col gap-1">
                    <span className="font-mono text-[11px] font-semibold text-text-muted tracking-wider">
                        COMPLETED
                    </span>
                    <span className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
                        {user.coursesCompleted}
                    </span>
                    <span className="font-body text-xs text-success">Verified paths</span>
                </article>

                <article className="hud-card hud-card-hover rounded-2xl border p-4 flex flex-col gap-1">
                    <span className="font-mono text-[11px] font-semibold text-text-muted tracking-wider">TOTAL XP</span>
                    <span className="font-headline text-2xl font-semibold text-primary tabular-nums">
                        {user.lifetimeXp.toLocaleString()}
                    </span>
                    <span className="font-body text-xs text-text-secondary">Top 4% global</span>
                </article>

                <button
                    type="button"
                    onClick={() => navigate("code-coins")}
                    className="hud-card hud-card-hover rounded-2xl border p-4 flex flex-col gap-1 text-left cursor-pointer"
                >
                    <span className="font-mono text-[11px] font-semibold text-text-muted tracking-wider">
                        CODE COINS
                    </span>
                    <span className="font-headline text-2xl font-semibold text-highlight tabular-nums">
                        {user.coins.toLocaleString()}
                    </span>
                    <span className="font-body text-xs text-text-secondary">Store ready</span>
                </button>
            </section>

            {/* Weekly Activity Graph + Daily Coding Challenge */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                <article className="lg:col-span-2 hud-card rounded-2xl border p-6 flex flex-col justify-between gap-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                            <h2 className="font-headline text-lg font-semibold text-text-primary">
                                Weekly Learning Activity
                            </h2>
                            <p className="font-body text-xs text-text-secondary mt-0.5">
                                Hours logged across courses, labs, and arena drills
                            </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                            {user.hoursThisWeek.toFixed(1)} HRS TOTAL
                        </span>
                    </div>

                    <div className="grid grid-cols-7 gap-1 items-end h-44 pt-4 border-b hud-border pb-3">
                        {WEEKLY_ACTIVITY.map((bar) => (
                            <div
                                key={bar.day}
                                className="flex flex-col items-center gap-2 h-full justify-end group"
                                title={`${bar.day}: ${bar.hours}h`}
                            >
                                <span className="font-mono text-[11px] text-text-muted opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                                    {bar.hours}h
                                </span>
                                <div
                                    className={`w-full max-w-15 rounded-t transition-all duration-300 ${
                                        bar.day === "THU"
                                            ? "bg-primary"
                                            : bar.highlight
                                              ? "bg-highlight"
                                              : "bg-primary/65 group-hover:bg-primary/90"
                                    }`}
                                    style={{ height: `${bar.pct}%` }}
                                />
                                <span
                                    className={`font-mono text-[11px] font-semibold ${
                                        bar.day === "THU"
                                            ? "text-primary"
                                            : bar.highlight
                                              ? "text-highlight"
                                              : "text-text-secondary"
                                    }`}
                                >
                                    {bar.day}
                                </span>
                            </div>
                        ))}
                    </div>
                </article>

                <article className="hud-card rounded-2xl border border-primary/45 p-6 flex flex-col justify-between gap-5">
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-highlight tracking-wider">
                                DAILY CHALLENGE
                            </span>
                            <span className="font-mono text-xs font-semibold text-primary tabular-nums">+250 XP</span>
                        </div>
                        <h2 className="font-headline text-xl font-semibold text-text-primary mt-2">
                            LRU Cache with TTL Eviction
                        </h2>
                        <p className="font-body text-sm text-text-secondary mt-1.5 leading-relaxed">
                            Implement O(1) get and put operations with automatic timestamp expiry in TypeScript.
                        </p>
                        <div className="mt-4 flex items-center gap-2 font-mono text-xs text-text-muted">
                            <span>Medium</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">1,420 solved</span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => openProblem("lru-ttl-cache")}
                        className="w-full py-2.5 rounded-lg bg-primary text-on-primary font-label text-sm font-semibold hover:bg-accent-amber transition-colors cursor-pointer"
                    >
                        Solve Challenge
                    </button>
                </article>
            </section>

            {/* Continue Learning + Current Learning Path */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                <div className="lg:col-span-2 flex flex-col gap-4">
                    <h2 className="font-headline text-lg font-semibold text-text-primary">Continue Learning</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                        {courses.map((course) => (
                            <article
                                key={course.id}
                                className="hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-5"
                            >
                                <div>
                                    <span className="font-mono text-xs font-semibold text-primary">{course.tag}</span>
                                    <h3 className="font-headline text-lg font-semibold text-text-primary mt-1">
                                        {course.title}
                                    </h3>
                                    <p className="font-body text-sm text-text-secondary mt-1">{course.description}</p>
                                    <div className="mt-4 h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full transition-all duration-300"
                                            style={{ width: `${course.progress}%` }}
                                        />
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => advanceCourseLesson(course.id)}
                                    className="w-full py-2 rounded-lg bg-ss-dark-roast border hud-border text-text-primary hover:border-primary hover:text-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer"
                                >
                                    {course.ctaLabel}
                                </button>
                            </article>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    <h2 className="font-headline text-lg font-semibold text-text-primary">Current Learning Path</h2>
                    <article className="hud-card rounded-2xl border p-6 flex-1 flex flex-col justify-between gap-5">
                        <div>
                            <span className="font-mono text-xs font-semibold text-highlight">
                                STAGE {Math.min(activePathDone + 1, activePathTotal)} OF {activePathTotal} ·{" "}
                                {activePathPct}%
                            </span>
                            <h3 className="font-headline text-lg font-semibold text-text-primary mt-1">
                                {activePath?.title ?? "Full Stack Developer"}
                            </h3>
                            <p className="font-body text-sm text-text-secondary mt-1.5 leading-relaxed">
                                {nextStage
                                    ? `Next milestone: ${nextStage.title} — ${nextStage.summary}`
                                    : "All roadmap stages verified. Explore another specialization track."}
                            </p>
                            <div className="mt-4 h-2 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                                <div
                                    className="h-full bg-primary rounded-full transition-all duration-300"
                                    style={{ width: `${activePathPct}%` }}
                                />
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigate("learning-paths")}
                            className="w-full py-2 rounded-lg bg-ss-dark-roast border border-primary/45 text-primary hover:bg-primary hover:text-on-primary font-label text-sm font-semibold transition-colors cursor-pointer"
                        >
                            Open Roadmap
                        </button>
                    </article>
                </div>
            </section>

            {/* Recommended Courses + Recent Achievements + Upcoming Goals */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                <article className="hud-card rounded-2xl border p-6 flex flex-col gap-3">
                    <h2 className="font-headline text-lg font-semibold text-text-primary">Recommended for You</h2>
                    {RECOMMENDED_COURSES.map((rec) => (
                        <button
                            key={rec.id}
                            type="button"
                            onClick={() => navigate("main-courses")}
                            className="text-left p-4 rounded-xl bg-ss-dark-roast/80 border hud-border hover:border-primary/50 transition-colors cursor-pointer"
                        >
                            <span className="font-mono text-[11px] font-semibold text-primary">{rec.tag}</span>
                            <p className="font-title text-sm font-semibold text-text-primary mt-0.5">{rec.title}</p>
                            <p className="font-body text-xs text-text-muted mt-1">{rec.summary}</p>
                        </button>
                    ))}
                </article>

                <article className="hud-card rounded-2xl border p-6 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                        <h2 className="font-headline text-lg font-semibold text-text-primary">Recent Achievements</h2>
                        <button
                            type="button"
                            onClick={() => navigate("achievements")}
                            className="font-mono text-xs text-accent-amber hover:underline cursor-pointer"
                        >
                            View all
                        </button>
                    </div>
                    {unlockedAchievements.map((ach) => (
                        <button
                            key={ach.id}
                            type="button"
                            onClick={() => navigate("achievements")}
                            className="flex items-center gap-3 p-3.5 rounded-xl bg-ss-dark-roast/80 border hud-border hover:border-primary/50 transition-colors text-left cursor-pointer"
                        >
                            <div className="w-9 h-9 rounded-lg bg-highlight/15 text-highlight flex items-center justify-center shrink-0">
                                <Icon name={ach.icon} className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                                <p className="font-title text-sm font-semibold text-text-primary truncate">
                                    {ach.title}
                                </p>
                                <p className="font-mono text-[11px] text-text-muted">{ach.unlockedAt ?? ach.rarity}</p>
                            </div>
                        </button>
                    ))}
                </article>

                <article className="hud-card rounded-2xl border p-6 flex flex-col gap-3">
                    <h2 className="font-headline text-lg font-semibold text-text-primary">Upcoming Goals</h2>
                    {goals.map((goal) => (
                        <button
                            key={goal.id}
                            type="button"
                            onClick={() => toggleGoal(goal.id)}
                            className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-ss-dark-roast/80 border hud-border hover:border-primary/50 transition-colors text-left cursor-pointer"
                        >
                            <span
                                className={`font-body text-sm ${
                                    goal.completed ? "line-through text-text-muted" : "text-text-primary"
                                }`}
                            >
                                {goal.title}
                            </span>
                            <span
                                className={`font-mono text-[11px] font-semibold shrink-0 tabular-nums ${
                                    goal.completed
                                        ? "text-success"
                                        : goal.accent === "highlight"
                                          ? "text-highlight"
                                          : "text-primary"
                                }`}
                            >
                                {goal.statusLabel}
                            </span>
                        </button>
                    ))}
                </article>
            </section>
        </div>
    );
};
