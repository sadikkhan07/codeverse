import React, { useState } from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";

export const PartiesPage: React.FC = () => {
    const { parties, togglePartyJoin, createParty } = useCodeVerse();
    const [modalOpen, setModalOpen] = useState(false);
    const [name, setName] = useState("");
    const [stack, setStack] = useState("TypeScript · Rust");
    const [description, setDescription] = useState("");

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        createParty(name, stack, description);
        setName("");
        setDescription("");
        setModalOpen(false);
    };

    return (
        <div className="flex flex-col gap-7">
            <section className="hud-glass rounded-2xl border p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-2xl">
                    <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                        <span className="font-display text-3xl font-bold  tracking-wider text-primary"> Par</span>
                        ties
                    </h1>

                    <p className="font-body text-sm text-text-secondary mt-1.5 leading-relaxed">
                        Pair up with engineers for multi-service builds and earn a +25% Co-Op XP multiplier.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                    <Icon name="plus" className="w-4 h-4" strokeWidth={2} />
                    <span>Create Party</span>
                </button>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
                {parties.map((party) => (
                    <article
                        key={party.id}
                        className={`hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-6 ${
                            party.joined ? "border-accent-gold" : ""
                        }`}
                    >
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-2 font-mono text-xs">
                                <span className={party.joined ? "text-accent-amber font-semibold" : "text-text-muted"}>
                                    {party.status} · {party.membersCurrent}/{party.membersMax} members
                                </span>
                            </div>
                            <h2 className="font-headline text-xl font-semibold text-text-primary">{party.name}</h2>
                            <p className="font-body text-sm text-text-secondary leading-relaxed">{party.description}</p>
                            <span className="font-mono text-xs text-text-muted mt-1">
                                {party.stack} · {party.xpBonus}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => togglePartyJoin(party.id)}
                            className={`w-full py-2.5 rounded-lg font-label text-sm font-semibold transition-colors cursor-pointer ${
                                party.joined
                                    ? "bg-accent-gold text-text-on-gold hover:bg-accent-amber"
                                    : party.requested
                                      ? "bg-ss-dark-roast border border-accent-gold/60 text-accent-amber hover:bg-ss-slate"
                                      : "bg-ss-slate text-text-primary hover:bg-accent-gold hover:text-text-on-gold"
                            }`}
                        >
                            {party.joined
                                ? "Enter Lobby"
                                : party.requested
                                  ? "Request Pending (Withdraw)"
                                  : "Request Join"}
                        </button>
                    </article>
                ))}
            </section>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close modal"
                        onClick={() => setModalOpen(false)}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
                    />
                    <form
                        onSubmit={handleCreate}
                        className="relative z-10 w-full max-w-md hud-glass rounded-2xl border p-6 flex flex-col gap-4"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="font-headline text-xl font-semibold text-text-primary">
                                Create Engineering Party
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                aria-label="Close"
                                className="text-text-muted hover:text-text-primary cursor-pointer"
                            >
                                <Icon name="x" className="w-4 h-4" />
                            </button>
                        </div>
                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="text-text-secondary font-medium">Squad name</span>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. WebAssembly Compilers"
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                            />
                        </label>
                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="text-text-secondary font-medium">Focus stack</span>
                            <input
                                type="text"
                                value={stack}
                                onChange={(e) => setStack(e.target.value)}
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                            />
                        </label>
                        <label className="flex flex-col gap-1.5 text-sm">
                            <span className="text-text-secondary font-medium">Goal</span>
                            <textarea
                                rows={3}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe what your squad is building together."
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold resize-none"
                            />
                        </label>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="px-4 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary text-sm font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber text-sm font-semibold cursor-pointer"
                            >
                                Create Party
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
