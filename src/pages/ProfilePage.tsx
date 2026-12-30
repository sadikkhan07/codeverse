import React, { useState } from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";

export const ProfilePage: React.FC = () => {
    const { user, achievements, problems, projects, updateProfile, navigate } = useCodeVerse();
    const [editing, setEditing] = useState(false);
    const [fname, setfName] = useState(user.fname);
    const [lname, setlName] = useState(user.lname);
    const [handle, setHandle] = useState(user.handle);
    const [title, setTitle] = useState(user.title);
    const [bio, setBio] = useState(user.bio);
    const [stacksInput, setStacksInput] = useState(user.verifiedStacks.join(", "));

    const solvedCount = problems.filter((p) => p.solved).length;
    const unlockedCount = achievements.filter((a) => a.unlocked).length;

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        const verifiedStacks = stacksInput
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        updateProfile({
            fname: fname.trim() || user.fname,
            lname: lname.trim() || user.lname,
            handle: handle.trim() || user.handle,
            title: title.trim() || user.title,
            bio: bio.trim() || user.bio,
            verifiedStacks: verifiedStacks.length > 0 ? verifiedStacks : user.verifiedStacks,
        });
        setEditing(false);
    };

    return (
        <div className="flex flex-col gap-7">
            <section className="hud-glass rounded-2xl border border-accent-gold/80 p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-5 min-w-0">
                    <div className="w-16 h-16 rounded-2xl bg-accent-gold text-text-on-gold font-headline text-2xl flex items-center justify-center font-bold shrink-0">
                        {user.initials}
                    </div>
                    <div className="min-w-0">
                        <h1 className="font-display text-3xl lg:text-[36px] lg:leading-10.5 font-bold text-text-primary truncate">
                            {user.fname}
                            <span className="font-display text-3xl lg:text-[36px] lg:leading-10.5 font-bold text-primary truncate ">
                                {" "}
                                {user.lname}
                            </span>
                        </h1>
                        <p className="font-mono text-xs font-semibold text-accent-amber mt-1">
                            {user.handle} · {user.title} · Rank #{user.rank}
                        </p>
                        <p className="font-body text-sm text-text-secondary mt-2 max-w-2xl leading-relaxed">
                            {user.bio}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setfName(user.fname);
                        setlName(user.lname);
                        setHandle(user.handle);
                        setTitle(user.title);
                        setBio(user.bio);
                        setStacksInput(user.verifiedStacks.join(", "));
                        setEditing(true);
                    }}
                    className="px-5 py-2.5 rounded-lg bg-ss-charcoal border border-outline text-text-primary hover:border-accent-gold font-label text-sm font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                    Edit Profile
                </button>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <article className="hud-card rounded-2xl border p-6">
                    <span className="font-mono text-xs font-semibold text-text-muted">LEVEL</span>
                    <p className="font-headline text-3xl font-semibold text-text-primary mt-1.5 tabular-nums">
                        {user.level}
                    </p>
                    <p className="font-body text-xs text-text-secondary mt-1 tabular-nums">
                        {user.levelProgress}% toward Level {user.level + 1}
                    </p>
                </article>

                <article className="hud-card rounded-2xl border p-6">
                    <span className="font-mono text-xs font-semibold text-text-muted">VERIFIED STACKS</span>
                    <p className="font-headline text-2xl font-semibold text-accent-amber mt-2">
                        {user.verifiedStacks.join(", ")}
                    </p>
                    <p className="font-body text-xs text-text-secondary mt-1">Verified via lab integration suites</p>
                </article>

                <article className="hud-card rounded-2xl border p-6">
                    <span className="font-mono text-xs font-semibold text-text-muted">REPUTATION</span>
                    <p className="font-headline text-3xl font-semibold text-text-primary mt-1.5 tabular-nums">
                        {user.reputation}%
                    </p>
                    <p className="font-body text-xs text-text-secondary mt-1">Peer review helpfulness rating</p>
                </article>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <button
                    type="button"
                    onClick={() => navigate("practice-center")}
                    className="hud-card hud-card-hover rounded-2xl border p-6 text-left cursor-pointer"
                >
                    <span className="font-mono text-xs text-text-muted">IDE PROBLEMS SOLVED</span>
                    <p className="font-headline text-2xl font-semibold text-text-primary mt-1 tabular-nums">
                        {solvedCount} / {problems.length}
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() => navigate("projects")}
                    className="hud-card hud-card-hover rounded-2xl border p-6 text-left cursor-pointer"
                >
                    <span className="font-mono text-xs text-text-muted">ACTIVE WORKSPACES</span>
                    <p className="font-headline text-2xl font-semibold text-text-primary mt-1 tabular-nums">
                        {projects.length}
                    </p>
                </button>

                <button
                    type="button"
                    onClick={() => navigate("achievements")}
                    className="hud-card hud-card-hover rounded-2xl border p-6 text-left cursor-pointer"
                >
                    <span className="font-mono text-xs text-text-muted">ACHIEVEMENTS</span>
                    <p className="font-headline text-2xl font-semibold text-accent-amber mt-1 tabular-nums">
                        {unlockedCount} / {achievements.length}
                    </p>
                </button>
            </section>

            {editing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Close modal"
                        onClick={() => setEditing(false)}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
                    />
                    <form
                        onSubmit={handleSave}
                        className="relative z-10 w-full max-w-md hud-glass rounded-2xl border p-6 flex flex-col gap-4"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="font-headline text-xl font-semibold text-text-primary">Edit Profile</h2>
                            <button
                                type="button"
                                onClick={() => setEditing(false)}
                                aria-label="Close"
                                className="text-text-muted hover:text-text-primary cursor-pointer"
                            >
                                <Icon name="x" className="w-4 h-4" />
                            </button>
                        </div>
                        <label className="flex flex-col gap-1 text-sm">
                            <span className="text-text-secondary">First name</span>
                            <input
                                type="text"
                                value={fname}
                                onChange={(e) => setfName(e.target.value)}
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                            />
                        </label>
                        <label className="flex flex-col gap-1 text-sm">
                            <span className="text-text-secondary">last name</span>
                            <input
                                type="text"
                                value={lname}
                                onChange={(e) => setfName(e.target.value)}
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                            />
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex flex-col gap-1 text-sm">
                                <span className="text-text-secondary">Handle</span>
                                <input
                                    type="text"
                                    value={handle}
                                    onChange={(e) => setHandle(e.target.value)}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                                />
                            </label>
                            <label className="flex flex-col gap-1 text-sm">
                                <span className="text-text-secondary">Title</span>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                                />
                            </label>
                        </div>
                        <label className="flex flex-col gap-1 text-sm">
                            <span className="text-text-secondary">Verified stacks (comma-separated)</span>
                            <input
                                type="text"
                                value={stacksInput}
                                onChange={(e) => setStacksInput(e.target.value)}
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
                            />
                        </label>
                        <label className="flex flex-col gap-1 text-sm">
                            <span className="text-text-secondary">Bio</span>
                            <textarea
                                rows={3}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold resize-none"
                            />
                        </label>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setEditing(false)}
                                className="px-4 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary text-sm font-semibold cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber text-sm font-semibold cursor-pointer"
                            >
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};
