import React, { useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";
import { STORE_ITEMS } from "../data/seedData";

type CatFilter = "all" | "Compute" | "Hardware" | "Cosmetics";

export const StorePage: React.FC = () => {
    const { user, redeemedIds, redeemStoreItem } = useCodeVerse();
    const [category, setCategory] = useState<CatFilter>("all");

    const items = useMemo(
        () => (category === "all" ? STORE_ITEMS : STORE_ITEMS.filter((i) => i.category === category)),
        [category],
    );

    return (
        <div className="flex flex-col gap-7">
            {/* Treasury Banner */}
            <section className="hud-glass rounded-2xl border p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                        <span className="font-display text-3xl font-bold  tracking-wider text-primary">Rewards</span>
                        Store
                    </h1>

                    <p className="font-body text-sm text-text-secondary mt-1.5">
                        Redeem Code Coins earned from streaks, arena wins, and peer code reviews.
                    </p>
                </div>

                <div className="rounded-xl bg-ss-dark-roast border border-accent-gold px-6 py-4 flex items-center gap-4 shrink-0">
                    <Icon name="coins" className="w-6 h-6 text-accent-amber" />
                    <div>
                        <span className="block font-mono text-[11px] font-semibold uppercase text-text-muted">
                            Available Balance
                        </span>
                        <span className="font-headline text-2xl font-semibold text-accent-amber tabular-nums">
                            {user.coins.toLocaleString()} Coins
                        </span>
                    </div>
                </div>
            </section>

            {/* Category Filter Tabs */}
            <section className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter store items">
                    {(["all", "Compute", "Hardware", "Cosmetics"] as CatFilter[]).map((cat) => {
                        const active = category === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setCategory(cat)}
                                className={`px-4 py-1.5 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                    active
                                        ? "bg-accent-gold text-text-on-gold"
                                        : "bg-ss-charcoal text-text-secondary border hud-border hover:text-text-primary"
                                }`}
                            >
                                {cat === "all" ? "All Perks" : cat}
                            </button>
                        );
                    })}
                </div>
                <span className="font-mono text-xs text-text-muted tracking-wider">SEASON 09 DROPS</span>
            </section>

            {/* Store Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
                {items.map((item) => {
                    const isRedeemed = redeemedIds.includes(item.id);
                    const canAfford = user.coins >= item.cost;

                    return (
                        <article
                            key={item.id}
                            className="hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-6 hover:border-accent-gold/70"
                        >
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                                        {item.category}
                                    </span>
                                    <Icon name={item.icon} className="w-5 h-5 text-accent-amber" />
                                </div>
                                <h2 className="font-headline text-xl font-semibold text-text-primary">{item.title}</h2>
                                <p className="font-body text-sm text-text-secondary leading-relaxed">{item.desc}</p>
                            </div>

                            <footer className="pt-4 border-t hud-border flex items-center justify-between gap-3">
                                <span className="font-mono text-sm font-semibold text-accent-amber tabular-nums">
                                    {item.cost.toLocaleString()} Coins
                                </span>
                                <button
                                    type="button"
                                    disabled={isRedeemed || !canAfford}
                                    onClick={() => redeemStoreItem(item.id)}
                                    className={`px-4 py-1.5 rounded-lg font-label text-xs font-semibold transition-colors whitespace-nowrap ${
                                        isRedeemed
                                            ? "bg-ss-slate text-success cursor-default"
                                            : canAfford
                                              ? "bg-accent-gold text-text-on-gold hover:bg-accent-amber cursor-pointer"
                                              : "bg-ss-slate text-text-muted opacity-60 cursor-not-allowed"
                                    }`}
                                >
                                    {isRedeemed ? "Redeemed" : canAfford ? "Redeem" : "Need Coins"}
                                </button>
                            </footer>
                        </article>
                    );
                })}
            </section>
        </div>
    );
};
