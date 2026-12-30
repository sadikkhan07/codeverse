import React from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";

export const CodeCoinsPage: React.FC = () => {
    const { user, ledger, claimDailyCoins, navigate } = useCodeVerse();
    const today = new Date().toISOString().slice(0, 10);
    const claimedToday = user.dailyClaimedDate === today;
    const nextMilestone = Math.ceil((user.coins + 1) / 500) * 500;
    const remaining = Math.max(0, nextMilestone - user.coins);

    return (
        <div className="flex flex-col gap-7">
            <section className="hud-glass rounded-2xl border border-accent-gold/80 p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
                        CodeCoins Balance
                    </span>
                    <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                        <span className="font-display text-3xl font-bold  tracking-wider text-primary">
                            {user.coins.toLocaleString()}
                        </span>
                        Code Coins
                    </h1>

                    <p className="font-body text-sm text-text-secondary mt-1.5">
                        Lifetime earned:{" "}
                        <span className="font-mono text-text-primary tabular-nums">
                            {user.lifetimeCoins.toLocaleString()} Coins
                        </span>{" "}
                        · {remaining.toLocaleString()} coins away from your {nextMilestone.toLocaleString()} milestone.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                        type="button"
                        onClick={() => navigate("store")}
                        className="px-4 py-2.5 rounded-lg bg-ss-charcoal border hud-border text-text-primary hover:border-primary/50 font-label text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                        Browse Store
                    </button>
                    <button
                        type="button"
                        disabled={claimedToday}
                        onClick={claimDailyCoins}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-label text-sm font-semibold transition-colors whitespace-nowrap ${
                            claimedToday
                                ? "bg-ss-slate text-success cursor-default"
                                : "bg-accent-gold text-text-on-gold hover:bg-accent-amber cursor-pointer"
                        }`}
                    >
                        <Icon name={claimedToday ? "check-circle-2" : "coins"} className="w-4 h-4" />
                        <span>{claimedToday ? "Daily Claimed" : "Claim Daily +75"}</span>
                    </button>
                </div>
            </section>

            <section className="hud-card rounded-2xl border overflow-hidden">
                <div className="px-6 py-4 border-b hud-border flex items-center justify-between">
                    <h2 className="font-headline text-lg font-semibold text-text-primary">Transaction Ledger</h2>
                    <span className="font-mono text-xs text-text-muted tabular-nums">{ledger.length} entries</span>
                </div>
                <div className="divide-y divide-outline/30">
                    {ledger.map((entry) => (
                        <div
                            key={entry.id}
                            className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-ss-slate/20 transition-colors"
                        >
                            <div className="min-w-0">
                                <p className="font-title text-sm font-semibold text-text-primary truncate">
                                    {entry.title}
                                </p>
                                <span className="font-mono text-xs text-text-muted">{entry.timestamp}</span>
                            </div>
                            <span
                                className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                                    entry.amount >= 0 ? "text-accent-amber" : "text-error"
                                }`}
                            >
                                {entry.amount >= 0
                                    ? `+${entry.amount.toLocaleString()}`
                                    : entry.amount.toLocaleString()}{" "}
                                Coins
                            </span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};
