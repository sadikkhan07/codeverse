import React, { useEffect, useMemo, useRef, useState } from "react";
import { useCodeVerse } from "../context/CodeVerseContext";
import { HUB_RESOURCES, NAV_GROUPS, STORE_ITEMS, VIEW_META } from "../data/seedData";
import { LEARNING_PATH_DEFS } from "../data/learningPaths";
import { ViewId } from "../types/codeverse";
import { Icon } from "./Icon";

interface SearchResult {
    id: string;
    label: string;
    meta: string;
    icon: string;
    action: () => void;
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const {
        activeView,
        navigate,
        sidebarCompact,
        setSidebarCompact,
        mobileMenuOpen,
        setMobileMenuOpen,
        user,
        unreadMessagesCount,
        activeChallengesCount,
        unreadNotificationsCount,
        notifications,
        markAllNotificationsRead,
        problems,
        projectCatalog,
        challenges,
        catalogCourses,
        learningPaths,
        externalCourses,
        openProblem,
        openLearningPath,
        openProject,
    } = useCodeVerse();

    const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());
    const [searchQuery, setSearchQuery] = useState("");
    const [searchFocused, setSearchFocused] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const searchInputRef = useRef<HTMLInputElement>(null);
    const searchWrapRef = useRef<HTMLDivElement>(null);
    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (
                e.key === "/" &&
                document.activeElement?.tagName !== "INPUT" &&
                document.activeElement?.tagName !== "TEXTAREA"
            ) {
                e.preventDefault();
                searchInputRef.current?.focus();
            } else if (e.key === "Escape") {
                setSearchFocused(false);
                setNotifOpen(false);
                setProfileOpen(false);
                setMobileMenuOpen(false);
                searchInputRef.current?.blur();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [setMobileMenuOpen]);

    useEffect(() => {
        const onClickOutside = (e: MouseEvent) => {
            if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
                setSearchFocused(false);
            }
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setNotifOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
                setProfileOpen(false);
            }
        };
        document.addEventListener("mousedown", onClickOutside);
        return () => document.removeEventListener("mousedown", onClickOutside);
    }, []);

    const toggleGroup = (gid: string) => {
        setCollapsedGroups((prev) => {
            const next = new Set(prev);
            if (next.has(gid)) next.delete(gid);
            else next.add(gid);
            return next;
        });
    };

    const searchResults = useMemo<SearchResult[]>(() => {
        const q = searchQuery.trim().toLowerCase();
        const pages: SearchResult[] = NAV_GROUPS.flatMap((g) =>
            g.items.map((item) => ({
                id: `view-${item.id}`,
                label: item.label,
                meta: g.sectionTag,
                icon: item.icon,
                action: () => {
                    navigate(item.id);
                    setSearchQuery("");
                    setSearchFocused(false);
                },
            })),
        );

        if (!q) return pages.slice(0, 6);

        const problemHits: SearchResult[] = problems
            .filter((p) => p.title.toLowerCase().includes(q) || p.stack.toLowerCase().includes(q))
            .map((p) => ({
                id: `prob-${p.id}`,
                label: p.title,
                meta: `IDE · ${p.difficulty}`,
                icon: "code-2",
                action: () => {
                    openProblem(p.id);
                    setSearchQuery("");
                    setSearchFocused(false);
                },
            }));

        const challengeHits: SearchResult[] = challenges
            .filter((c) => c.title.toLowerCase().includes(q))
            .map((c) => ({
                id: `chal-${c.id}`,
                label: c.title,
                meta: `Challenge · +${c.xpReward} XP`,
                icon: "swords",
                action: () => {
                    navigate("challenges");
                    setSearchQuery("");
                    setSearchFocused(false);
                },
            }));

        const projectHits: SearchResult[] = projectCatalog
            .filter(
                (p) =>
                    p.published &&
                    (p.title.toLowerCase().includes(q) ||
                        p.description.toLowerCase().includes(q) ||
                        p.category.toLowerCase().includes(q) ||
                        p.technologies.some((t) => t.toLowerCase().includes(q))),
            )
            .map((p) => ({
                id: `proj-${p.id}`,
                label: p.title,
                meta: `Project · ${p.technologies.join(" · ")}`,
                icon: "folder-git-2",
                action: () => {
                    openProject(p.id);
                    setSearchQuery("");
                    setSearchFocused(false);
                },
            }));

        const storeHits: SearchResult[] = STORE_ITEMS.filter(
            (s) => s.title.toLowerCase().includes(q) || s.category.toLowerCase().includes(q),
        ).map((s) => ({
            id: `store-${s.id}`,
            label: s.title,
            meta: `Store · ${s.cost.toLocaleString()} Coins`,
            icon: s.icon,
            action: () => {
                navigate("store");
                setSearchQuery("");
                setSearchFocused(false);
            },
        }));

        const courseHits: SearchResult[] = catalogCourses
            .filter(
                (c) =>
                    c.title.toLowerCase().includes(q) ||
                    c.language.toLowerCase().includes(q) ||
                    c.topics.some((t) => t.toLowerCase().includes(q)),
            )
            .map((c) => ({
                id: `course-${c.id}`,
                label: c.title,
                meta: `Course · ${c.language}`,
                icon: c.logo ? c.logo : "book-open",
                action: () => {
                    navigate("main-courses");
                    setSearchQuery("");
                    setSearchFocused(false);
                },
            }));

        const pathHits: SearchResult[] = [
            ...LEARNING_PATH_DEFS.filter(
                (p) =>
                    p.title.toLowerCase().includes(q) ||
                    p.description.toLowerCase().includes(q) ||
                    p.skills.some((s) => s.toLowerCase().includes(q)),
            ).map((p) => ({
                id: `learning-path-${p.id}`,
                label: p.title,
                meta: `Learning Path · ${p.modules.length} modules`,
                icon: "git-fork",
                action: () => {
                    openLearningPath(p.id);
                    setSearchQuery("");
                    setSearchFocused(false);
                },
            })),
            ...learningPaths
                .filter((p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
                .map((p) => ({
                    id: `path-${p.id}`,
                    label: p.title,
                    meta: `Path · ${p.stages.length} stages`,
                    icon: "git-fork",
                    action: () => {
                        navigate("learning-paths");
                        setSearchQuery("");
                        setSearchFocused(false);
                    },
                })),
        ];

        const hubHits: SearchResult[] = HUB_RESOURCES.filter(
            (r) =>
                r.title.toLowerCase().includes(q) ||
                r.category.toLowerCase().includes(q) ||
                r.language.toLowerCase().includes(q),
        ).map((r) => ({
            id: `hub-${r.id}`,
            label: r.title,
            meta: `Hub · ${r.category}`,
            icon: "layers",
            action: () => {
                navigate("main-courses");
                setSearchQuery("");
                setSearchFocused(false);
            },
        }));

        const extHits: SearchResult[] = externalCourses
            .filter(
                (e) =>
                    e.title.toLowerCase().includes(q) ||
                    e.provider.toLowerCase().includes(q) ||
                    e.topics.some((t) => t.toLowerCase().includes(q)),
            )
            .map((e) => ({
                id: `ext-${e.id}`,
                label: e.title,
                meta: `External · ${e.provider}`,
                icon: "external-link",
                action: () => {
                    navigate("external-courses");
                    setSearchQuery("");
                    setSearchFocused(false);
                },
            }));

        return [
            ...pages.filter((p) => p.label.toLowerCase().includes(q) || p.meta.toLowerCase().includes(q)),
            ...courseHits,
            ...pathHits,
            ...hubHits,
            ...extHits,
            ...problemHits,
            ...challengeHits,
            ...projectHits,
            ...storeHits,
        ].slice(0, 8);
    }, [
        searchQuery,
        problems,
        challenges,
        projectCatalog,
        catalogCourses,
        learningPaths,
        externalCourses,
        navigate,
        openProblem,
        openProject,
    ]);

    const currentMeta = VIEW_META[activeView] ?? {
    section:
        NAV_GROUPS.find((group) =>
            group.items.some((item) => item.id === activeView)
        )?.sectionTag ?? "CODEVERSE",
    title:
        NAV_GROUPS.flatMap((group) => group.items)
            .find((item) => item.id === activeView)?.label
        ?? "Dashboard",
};

    const getBadgeValue = (badgeKey?: "challenges" | "messages") => {
        if (badgeKey === "messages") return unreadMessagesCount > 0 ? String(unreadMessagesCount) : null;
        if (badgeKey === "challenges") return activeChallengesCount > 0 ? String(activeChallengesCount) : null;
        return null;
    };

    const renderSidebarContent = (isMobile = false) => {
        const compact = isMobile ? false : sidebarCompact;
        return (
            <div className="flex flex-col h-full justify-between">
                <div className="flex flex-col flex-1 min-h-0">
                    {/* Brand Header */}
                    <div className="h-16 px-4 flex items-center justify-between border-b hud-border shrink-0">
                        <button
                            type="button"
                            onClick={() => navigate("dashboard")}
                            className="flex items-center gap-2.5 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                        >
                            <div className="w-8 h-8 rounded bg-ss-charcoal border border-outline flex items-center justify-center shrink-0">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path
                                        d="M8 7L3 12L8 17"
                                        stroke="#f59e0b"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M16 7L21 12L16 17"
                                        stroke="#fbbf24"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M13.5 5L10.5 19"
                                        stroke="#f8fafc"
                                        strokeWidth="1.75"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </div>
                            {!compact && (
                                <div className="flex items-baseline gap-1.5 whitespace-nowrap shrink-0">
                                    <span className="font-headline text-[18px] font-semibold text-text-primary tracking-tight">
                                        Code<span className="text-primary">Verse</span>
                                    </span>
                                    <span className="font-mono text-[11px] font-semibold text-accent-amber">OS</span>
                                </div>
                            )}
                        </button>

                        {isMobile ? (
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(false)}
                                aria-label="Close navigation menu"
                                className="w-8 h-8 inline-flex items-center justify-center rounded bg-ss-charcoal text-text-secondary border hud-border hover:text-text-primary cursor-pointer"
                            >
                                <Icon name="x" className="w-4 h-4" />
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setSidebarCompact(!sidebarCompact)}
                                aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
                                aria-expanded={!compact}
                                className="w-8 h-8 inline-flex items-center justify-center rounded bg-ss-charcoal text-text-secondary border hud-border hover:bg-ss-slate hover:text-text-primary transition-colors cursor-pointer shrink-0"
                            >
                                <Icon name={compact ? "panel-left-open" : "panel-left-close"} className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {/* Navigation Groups */}
                    <nav
                        aria-label="Primary Navigation"
                        className="flex-1 overflow-y-auto px-2.5 py-4 flex flex-col gap-4"
                    >
                        {NAV_GROUPS.map((group) => {
                            const isCollapsed = !compact && collapsedGroups.has(group.id);
                            const showGroupHeader = group.id !== "overview";
                            return (
                                <section key={group.id} className="flex flex-col gap-1">
                                    {showGroupHeader && !compact && (
                                        <button
                                            type="button"
                                            onClick={() => !compact && toggleGroup(group.id)}
                                            className={`w-full flex items-center ${compact ? "justify-center" : "justify-between"} px-2 py-1 rounded text-text-muted hover:text-text-secondary transition-colors cursor-pointer`}
                                            title={compact ? group.label : undefined}
                                        >
                                            <span className="flex items-center gap-1.5 min-w-0">
                                                <Icon name={group.icon} className="w-3.5 h-3.5 shrink-0" />
                                                {!compact && (
                                                    <span className="font-mono text-[11px] font-semibold tracking-wider truncate">
                                                        {group.sectionTag}
                                                    </span>
                                                )}
                                            </span>
                                            {!compact && (
                                                <Icon
                                                    name="chevron-down"
                                                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                                                        isCollapsed ? "-rotate-90" : ""
                                                    }`}
                                                />
                                            )}
                                        </button>
                                    )}

                                    <div className="group-panel" data-collapsed={isCollapsed ? "true" : "false"}>
                                        <div className="flex flex-col gap-1 pt-0.5">
                                            {group.items.map((item) => {
                                                const isActive = activeView === item.id;
                                                const badgeVal = getBadgeValue(item.badgeKey);
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => navigate(item.id)}
                                                        title={compact ? item.label : undefined}
                                                        className={`relative w-full flex items-center ${
                                                            compact ? "justify-center px-2" : "justify-between px-2.5"
                                                        } py-2 rounded border border-transparent text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                                                            isActive
                                                                ? "nav-item-active text-text-primary"
                                                                : "nav-item-hover text-text-secondary hover:text-text-primary"
                                                        }`}
                                                    >
                                                        <span className="flex items-center gap-2.5 min-w-0">
                                                            <Icon
                                                                name={item.icon}
                                                                className={`w-4 h-4 shrink-0 ${
                                                                    isActive ? "text-accent-amber" : "text-text-muted"
                                                                }`}
                                                            />
                                                            {!compact && (
                                                                <span className="font-label text-[13px] font-semibold truncate whitespace-nowrap">
                                                                    {item.label}
                                                                </span>
                                                            )}
                                                        </span>
                                                        {!compact && badgeVal && (
                                                            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-accent-gold text-text-on-gold font-mono text-[11px] font-semibold tabular-nums shrink-0">
                                                                {badgeVal}
                                                            </span>
                                                        )}
                                                        {!compact && item.live && (
                                                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-accent-amber shrink-0">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-accent-amber" />
                                                                LIVE
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </section>
                            );
                        })}
                    </nav>
                </div>

                {/* Bottom Level & Profile Card */}
                <div className="p-3 border-t hud-border shrink-0">
                    <button
                        type="button"
                        onClick={() => navigate("profile")}
                        className={`w-full rounded-xl bg-ss-charcoal/80 border hud-border p-2.5 flex items-center ${
                            compact ? "justify-center" : "gap-2.5"
                        } hover:border-accent-gold/50 transition-colors cursor-pointer text-left`}
                        title={`${user.fname} · Level ${user.level}`}
                    >
                        <div className="w-8 h-8 rounded bg-ss-slate flex items-center justify-center shrink-0 text-accent-amber">
                            <Icon name="cpu" className="w-4 h-4" />
                        </div>
                        {!compact && (
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[11px] font-semibold text-text-primary truncate">
                                        Lvl {user.level} · {user.title}
                                    </span>
                                    <span className="font-mono text-[11px] font-semibold text-accent-amber tabular-nums shrink-0">
                                        {user.levelProgress}%
                                    </span>
                                </div>
                                <div className="mt-1.5 h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-accent-gold transition-all duration-300"
                                        style={{ width: `${user.levelProgress}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen flex w-full md:p-3 lg:p-4 md:gap-3 lg:gap-4">
            {/* Desktop Collapsible Sidebar */}
            <aside
                className={`hidden md:flex md:h-[calc(100vh-1.5rem)] lg:h-[calc(100vh-2rem)] md:sticky md:top-3 lg:top-4 ${
                    sidebarCompact ? "w-[72px]" : "w-64"
                } shrink-0 hud-sidebar border md:rounded-2xl flex-col transition-[width] duration-200 ease-out overflow-hidden`}
            >
                {renderSidebarContent(false)}
            </aside>

            {/* Mobile Drawer Sidebar */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                    <button
                        type="button"
                        aria-label="Close navigation overlay"
                        onClick={() => setMobileMenuOpen(false)}
                        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
                    />
                    <aside className="relative z-10 w-72 max-w-[82vw] h-full hud-sidebar border-r flex flex-col">
                        {renderSidebarContent(true)}
                    </aside>
                </div>
            )}

            {/* Main Content Shell */}
            <div className="flex-1 min-w-0 flex flex-col min-h-screen bg-transparent md:gap-3 lg:gap-4">
                {/* Top HUD Bar */}
                <header className="sticky top-0 md:top-3 lg:top-4 z-30 h-16 hud-glass border-b md:border md:rounded-2xl px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0">
                    <div className="flex items-center gap-3 lg:gap-5 flex-1 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Open navigation menu"
                            className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded bg-ss-charcoal border hud-border text-text-primary shrink-0 cursor-pointer"
                        >
                            <Icon name="menu" className="w-4 h-4" />
                        </button>

                        <nav aria-label="Breadcrumb" className="hidden lg:flex items-center gap-1.5 text-sm shrink-0">
                            <span className="font-mono text-[11px] font-semibold tracking-wider text-text-muted whitespace-nowrap">
                                {currentMeta.section}
                            </span>
                            <Icon name="chevron-right" className="w-3.5 h-3.5 text-text-muted" />
                            <span className="font-title text-[15px] font-semibold text-text-primary whitespace-nowrap">
                                {currentMeta.title}
                            </span>
                        </nav>

                        {/* Live Global Search */}
                        <div ref={searchWrapRef} className="relative w-full max-w-md min-w-0">
                            <label htmlFor="global-search-input" className="sr-only">
                                Global search
                            </label>
                            <div className="relative flex items-center">
                                <span className="absolute left-3 text-text-muted pointer-events-none flex items-center">
                                    <Icon name="search" className="w-4 h-4" />
                                </span>
                                <input
                                    ref={searchInputRef}
                                    id="global-search-input"
                                    type="search"
                                    value={searchQuery}
                                    onFocus={() => setSearchFocused(true)}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setSearchFocused(true);
                                    }}
                                    placeholder="Search views, problems, store perks..."
                                    className="w-full rounded bg-ss-dark-roast/90 border border-outline/80 pl-9 pr-10 py-1.5 font-body text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold focus-visible:ring-2 focus-visible:ring-primary/50"
                                />
                                <kbd className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-ss-charcoal border hud-border font-mono text-[11px] text-text-muted absolute right-2 pointer-events-none">
                                    /
                                </kbd>
                            </div>

                            {searchFocused && (
                                <div className="absolute left-0 right-0 mt-2 rounded-xl hud-glass border hud-border p-1.5 shadow-2xl z-40 max-h-80 overflow-y-auto">
                                    {searchResults.length === 0 ? (
                                        <p className="px-3 py-4 text-center text-xs text-text-muted">
                                            No matching views or problems for “{searchQuery}”.
                                        </p>
                                    ) : (
                                        searchResults.map((res) => (
                                            <button
                                                key={res.id}
                                                type="button"
                                                onClick={res.action}
                                                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left hover:bg-ss-slate/70 transition-colors cursor-pointer"
                                            >
                                                <span className="flex items-center gap-2.5 min-w-0">
                                                    <Icon
                                                        name={res.icon}
                                                        className="w-4 h-4 text-accent-amber shrink-0"
                                                    />
                                                    <span className="text-sm text-text-primary truncate">
                                                        {res.label}
                                                    </span>
                                                </span>
                                                <span className="font-mono text-[11px] text-text-muted shrink-0 whitespace-nowrap">
                                                    {res.meta}
                                                </span>
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => navigate("code-coins")}
                            aria-label="Open Code Coins wallet"
                            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-ss-charcoal border hud-border hover:border-accent-gold/60 transition-colors cursor-pointer whitespace-nowrap"
                        >
                            <Icon name="coins" className="w-4 h-4 text-accent-amber" />
                            <span className="font-mono text-[13px] font-medium text-text-primary tabular-nums">
                                {user.coins.toLocaleString()}
                            </span>
                        </button>

                        {/* Notifications Dropdown */}
                        <div ref={notifRef} className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setNotifOpen((v) => !v);
                                    setProfileOpen(false);
                                }}
                                aria-label="Notifications"
                                className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-ss-charcoal text-text-secondary border border-outline/80 hover:bg-ss-slate hover:text-text-primary transition-colors cursor-pointer"
                            >
                                <Icon name="bell" className="w-4 h-4" />
                                {unreadNotificationsCount > 0 && (
                                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-amber" />
                                )}
                            </button>

                            {notifOpen && (
                                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl hud-glass border hud-border shadow-2xl z-40 overflow-hidden">
                                    <div className="px-4 py-3 border-b hud-border flex items-center justify-between">
                                        <span className="font-title text-sm font-semibold text-text-primary">
                                            Notifications
                                        </span>
                                        {unreadNotificationsCount > 0 && (
                                            <button
                                                type="button"
                                                onClick={markAllNotificationsRead}
                                                className="font-mono text-[11px] text-accent-amber hover:underline cursor-pointer"
                                            >
                                                Mark all read
                                            </button>
                                        )}
                                    </div>
                                    <div className="divide-y divide-outline/30 max-h-72 overflow-y-auto">
                                        {notifications.map((n) => (
                                            <button
                                                key={n.id}
                                                type="button"
                                                onClick={() => {
                                                    navigate(n.targetView);
                                                    setNotifOpen(false);
                                                }}
                                                className={`w-full text-left px-4 py-3 hover:bg-ss-slate/50 transition-colors cursor-pointer ${
                                                    !n.read ? "bg-accent-gold/5" : ""
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-sm font-semibold text-text-primary truncate">
                                                        {n.title}
                                                    </span>
                                                    <span className="font-mono text-[11px] text-text-muted shrink-0">
                                                        {n.time}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-text-secondary mt-1">{n.detail}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Account Menu */}
                        <div ref={profileRef} className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setProfileOpen((v) => !v);
                                    setNotifOpen(false);
                                }}
                                aria-label="Account menu"
                                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded bg-ss-charcoal border border-outline/80 hover:bg-ss-slate transition-colors cursor-pointer"
                            >
                                <span className="w-7 h-7 rounded bg-accent-gold text-text-on-gold font-mono text-xs flex items-center justify-center font-semibold shrink-0">
                                    {user.initials}
                                </span>
                                <span className="hidden md:inline font-label text-[13px] font-semibold text-text-primary whitespace-nowrap">
                                    {user.fname}
                                </span>
                                <Icon name="chevron-down" className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 mt-2 w-56 rounded-xl hud-glass border hud-border shadow-2xl z-40 p-1.5">
                                    <div className="px-3 py-2 border-b hud-border mb-1">
                                        <p className="text-sm font-semibold text-text-primary truncate">{user.fname}</p>
                                        <p className="font-mono text-xs text-accent-amber truncate">
                                            {user.handle} · Rank #{user.rank}
                                        </p>
                                    </div>
                                    {(
                                        [
                                            { id: "profile", label: "Profile", icon: "user-check" },
                                            { id: "progress", label: "Progress", icon: "trending-up" },
                                            { id: "code-coins", label: "Code Coins", icon: "coins" },
                                            { id: "settings", label: "Settings", icon: "sliders-horizontal" },
                                        ] as { id: ViewId; label: string; icon: string }[]
                                    ).map((entry) => (
                                        <button
                                            key={entry.id}
                                            type="button"
                                            onClick={() => {
                                                navigate(entry.id);
                                                setProfileOpen(false);
                                            }}
                                            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-ss-slate/60 transition-colors cursor-pointer"
                                        >
                                            <Icon name={entry.icon} className="w-4 h-4 text-accent-amber" />
                                            <span>{entry.label}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Main Viewport */}
                <main className={`flex-1 min-w-0 p-4 lg:p-7 ${activeView === 'messages' ? 'pb-4 overflow-hidden flex flex-col' : 'pb-12 max-w-7xl mx-auto'}`}>{children}</main>
            </div>
        </div>
    );
};
