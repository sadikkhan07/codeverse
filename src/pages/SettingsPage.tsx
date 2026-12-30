import React from "react";
import { Icon } from "../components/Icon";
import { useCodeVerse } from "../context/CodeVerseContext";
import { UserSettings } from "../types/codeverse";

interface ToggleRowProps {
    title: string;
    description: string;
    checked: boolean;
    onLabel?: string;
    offLabel?: string;
    onToggle: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
    title,
    description,
    checked,
    onLabel = "ENABLED",
    offLabel = "OFF",
    onToggle,
}) => (
    <div className="flex items-center justify-between gap-4 py-1">
        <div className="min-w-0">
            <p className="font-title text-sm font-semibold text-text-primary">{title}</p>
            <p className="text-xs text-text-muted mt-0.5">{description}</p>
        </div>
        <button
            type="button"
            onClick={onToggle}
            role="switch"
            aria-checked={checked}
            className={`px-3 py-1 rounded-lg font-mono text-[11px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                checked
                    ? "bg-accent-gold text-text-on-gold"
                    : "bg-ss-dark-roast border hud-border text-text-muted hover:text-text-primary"
            }`}
        >
            {checked ? onLabel : offLabel}
        </button>
    </div>
);

export const SettingsPage: React.FC = () => {
    const { settings, updateSettings, pushToast, resetDemoData } = useCodeVerse();

    const toggle = (key: keyof UserSettings) => {
        const val = settings[key];
        if (typeof val === "boolean") {
            updateSettings({ [key]: !val });
        }
    };

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-7">
            <section className="hud-glass rounded-2xl border p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary mt-1">
                        <span className="font-display text-3xl font-bold  tracking-wider text-primary">Set</span>
                        tings
                    </h1>
                </div>
                <button
                    type="button"
                    onClick={() =>
                        pushToast("Preferences saved", "All workspace settings are persisted locally.", "success")
                    }
                    className="px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                    Save Changes
                </button>
            </section>

            <section className="hud-card rounded-2xl border p-6 flex flex-col gap-4">
                <h2 className="font-headline text-lg font-semibold text-text-primary border-b hud-border pb-3">
                    Editor & Runtime
                </h2>
                <ToggleRow
                    title="Vim Keybindings"
                    description="Enable modal editing indicator in Practice Center and Voice Scratchpads"
                    checked={settings.vimKeybindings}
                    onToggle={() => toggle("vimKeybindings")}
                />
                <ToggleRow
                    title="Font Ligatures"
                    description="Render Red Hat Mono operator ligatures across code surfaces"
                    checked={settings.fontLigatures}
                    onToggle={() => toggle("fontLigatures")}
                />
                <ToggleRow
                    title="Auto-Sync Scratchpad"
                    description="Automatically persist Voice Room scratchpad edits as you type"
                    checked={settings.autoSyncScratchpad}
                    onToggle={() => toggle("autoSyncScratchpad")}
                />
                <ToggleRow
                    title="Compact Sidebar Default"
                    description="Start desktop navigation collapsed to icon-only mode"
                    checked={settings.compactSidebarDefault}
                    onToggle={() => toggle("compactSidebarDefault")}
                />
            </section>

            <section className="hud-card rounded-2xl border p-6 flex flex-col gap-4">
                <h2 className="font-headline text-lg font-semibold text-text-primary border-b hud-border pb-3">
                    Security & Visibility
                </h2>
                <ToggleRow
                    title="Passkey + TOTP 2FA"
                    description="Hardware security key verification for account actions"
                    checked={settings.twoFactorEnabled}
                    onLabel="ACTIVE"
                    offLabel="DISABLED"
                    onToggle={() => toggle("twoFactorEnabled")}
                />
                <ToggleRow
                    title="Public Leaderboard Rank"
                    description="Display @kael_dev in Season 09 global standings"
                    checked={settings.publicLeaderboardRank}
                    onLabel="PUBLIC"
                    offLabel="PRIVATE"
                    onToggle={() => toggle("publicLeaderboardRank")}
                />
                <ToggleRow
                    title="Weekly Progress Digest"
                    description="Receive a summary of solved challenges and streak status"
                    checked={settings.weeklyDigestEmail}
                    onToggle={() => toggle("weeklyDigestEmail")}
                />
            </section>

            <section className="hud-card rounded-2xl border p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-headline text-base font-semibold text-text-primary">Reset Local Workspace</h2>
                    <p className="text-xs text-text-muted mt-0.5">
                        Restore coins, XP, messages, and drafts back to the initial CodeVerse OS demo state.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={resetDemoData}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-ss-dark-roast border border-error/50 text-error hover:bg-error/10 font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                    <Icon name="rotate-ccw" className="w-3.5 h-3.5" />
                    <span>Reset Demo Data</span>
                </button>
            </section>
        </div>
    );
};
