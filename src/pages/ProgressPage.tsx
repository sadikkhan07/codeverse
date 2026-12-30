import React from "react";
import { useCodeVerse } from "../context/CodeVerseContext";
import { SKILL_TRACKS, WEEKLY_ACTIVITY } from "../data/seedData";

export const ProgressPage: React.FC = () => {
    const { user, navigate } = useCodeVerse();

    return (
        <div className="flex flex-col gap-7">
            <section className="hud-glass rounded-2xl border p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                        {" "}
                        Skill {""}
                        <span className="font-display text-3xl font-bold  tracking-wider text-primary">&</span>
                        {""} Learning {""}
                        <span className="font-display text-3xl font-bold  tracking-wider text-primary"> Progress</span>
                    </h1>

                    <p className="font-body text-sm text-text-secondary mt-1.5">
                        {user.hoursThisWeek.toFixed(1)} hours logged this week · {user.accuracyPct}% average accuracy
                        across {user.topicsMastered} mastered topics.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => navigate("practice-center")}
                    className="px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                    Open Practice IDE
                </button>
            </section>

            {/* Skill Tracks */}
            <section className="flex flex-col gap-4">
                {SKILL_TRACKS.map((track) => (
                    <article key={track.id} className="hud-card rounded-2xl border p-6">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                            <div>
                                <h2 className="font-headline text-lg font-semibold text-text-primary">{track.title}</h2>
                                <span className="font-mono text-xs text-text-muted">
                                    {track.modules} · {track.hours}h logged
                                </span>
                            </div>
                            <span className="font-mono text-base font-semibold text-accent-amber tabular-nums">
                                {track.pct}%
                            </span>
                        </div>
                        <div className="h-2 rounded-full bg-ss-dark-roast overflow-hidden">
                            <div
                                className="h-full bg-accent-gold rounded-full transition-all duration-300"
                                style={{ width: `${track.pct}%` }}
                            />
                        </div>
                    </article>
                ))}
            </section>

            {/* Weekly Cadence */}
            <section className="hud-card rounded-2xl border p-6">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="font-headline text-lg font-semibold text-text-primary">
                            Weekly Focus Distribution
                        </h2>
                        <p className="text-xs text-text-secondary mt-0.5">
                            Daily engineering time across IDE drills, reviews, and quizzes
                        </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                        {user.hoursTotal.toFixed(1)}h cumulative
                    </span>
                </div>

                <div className="grid grid-cols-7 gap-3 items-end h-40 pt-2 border-b hud-border pb-3">
                    {WEEKLY_ACTIVITY.map((bar) => (
                        <div key={bar.day} className="flex flex-col items-center gap-2 h-full justify-end">
                            <span className="font-mono text-[11px] text-text-muted tabular-nums">{bar.hours}h</span>
                            <div
                                className={`w-full max-w-[40px] rounded-t-md ${
                                    bar.highlight ? "bg-accent-amber" : "bg-accent-gold/65"
                                }`}
                                style={{ height: `${bar.pct}%` }}
                            />
                            <span className="font-mono text-[11px] font-semibold text-text-secondary">{bar.day}</span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};
