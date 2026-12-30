import React, { useMemo, useState } from "react";
import { Icon } from "../Icon";
import { PROJECT_TECH_ICONS } from "../../data/projectCatalog";
import type { ProjectCatalogItem } from "../../types/codeverse";

const TECH_GRADIENTS: Record<string, string> = {
    "HTML & CSS": "from-primary/30 via-ss-charcoal to-ss-dark-roast",
    JavaScript: "from-accent-amber/25 via-ss-charcoal to-ss-dark-roast",
    React: "from-primary/25 via-ss-slate/70 to-ss-dark-roast",
    TypeScript: "from-accent-cream/20 via-ss-charcoal to-ss-dark-roast",
    "Tailwind CSS": "from-accent-amber/20 via-ss-slate/60 to-ss-dark-roast",
    Python: "from-accent-cream/15 via-ss-charcoal to-ss-dark-roast",
    C: "from-ss-steel/60 via-ss-charcoal to-ss-dark-roast",
    "Full Stack": "from-primary/25 via-ss-charcoal to-ss-dark-roast",
    "AI & Automation": "from-accent-amber/25 via-primary/15 to-ss-dark-roast",
};

function hashString(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i += 1) {
        hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
    }
    return hash;
}

interface ProjectThumbnailProps {
    project: ProjectCatalogItem;
    className?: string;
    /** Larger typography and icon for the details page. */
    large?: boolean;
}

/**
 * Project preview: shows the uploaded thumbnail image when present, otherwise
 * a generated preview built from the existing CodeVerse palette.
 */
export const ProjectThumbnail: React.FC<ProjectThumbnailProps> = ({ project, className = "", large = false }) => {
    const hasImage = Boolean(project.thumbnail && project.thumbnail.trim());
    const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

    const primaryTech = project.technologies[0] ?? "JavaScript";
    const gradient = TECH_GRADIENTS[primaryTech] ?? TECH_GRADIENTS.JavaScript;
    const iconName = PROJECT_TECH_ICONS[primaryTech] ?? "code-2";
    const secondIcon = project.technologies[1] ? PROJECT_TECH_ICONS[project.technologies[1]] : null;

    const bars = useMemo(() => {
        const h = hashString(project.id);
        return [46 + (h % 34), 28 + ((h >> 3) % 44), 54 + ((h >> 5) % 30), 22 + ((h >> 7) % 38)];
    }, [project.id]);

    const showGenerated = !hasImage || status === "error";

    return (
        <div
            className={`relative overflow-hidden rounded-xl border hud-border bg-ss-dark-roast ${className}`}
            aria-label={`${project.title} preview`}
        >
            {hasImage && status !== "error" && (
                <>
                    {status === "loading" && (
                        <div className="absolute inset-0 animate-pulse bg-ss-charcoal/80" aria-hidden="true" />
                    )}
                    <img
                        src={project.thumbnail}
                        alt={`${project.title} preview`}
                        onLoad={() => setStatus("loaded")}
                        onError={() => setStatus("error")}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                            status === "loaded" ? "opacity-100" : "opacity-0"
                        }`}
                    />
                </>
            )}

            {showGenerated && (
                <div
                    className={`relative w-full h-full bg-gradient-to-br ${gradient} flex flex-col justify-between overflow-hidden`}
                >
                    {/* Grid pattern */}
                    <div
                        className="absolute inset-0 opacity-70 pointer-events-none"
                        style={{
                            backgroundImage:
                                "linear-gradient(rgba(253, 230, 138, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(253, 230, 138, 0.07) 1px, transparent 1px)",
                            backgroundSize: large ? "36px 36px" : "24px 24px",
                        }}
                        aria-hidden="true"
                    />
                    <div
                        className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-primary/20 blur-3xl pointer-events-none"
                        aria-hidden="true"
                    />
                    <div
                        className="absolute -left-12 -bottom-12 w-44 h-44 rounded-full bg-accent-amber/10 blur-3xl pointer-events-none"
                        aria-hidden="true"
                    />

                    {/* Top row: window dots + tech chip */}
                    <div className={`relative z-10 flex items-center justify-between ${large ? "p-5" : "p-3"}`}>
                        <div className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="w-2 h-2 rounded-full bg-primary/80" />
                            <span className="w-2 h-2 rounded-full bg-accent-amber/60" />
                            <span className="w-2 h-2 rounded-full bg-accent-cream/40" />
                        </div>
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-lg bg-ss-dark-roast/70 border hud-border text-white font-mono font-semibold ${
                                large ? "px-2.5 py-1 text-xs" : "px-2 py-0.5 text-[10px]"
                            }`}
                        >
                            <Icon name={iconName} className={large ? "w-3.5 h-3.5" : "w-3 h-3"} />
                            {primaryTech}
                        </span>
                    </div>

                    {/* Center icon */}
                    <div className={`relative z-10 flex items-center justify-center ${large ? "py-4" : "py-1"}`}>
                        <div
                            className={`rounded-2xl bg-ss-dark-roast/60 border hud-border flex items-center justify-center shadow-2xl ${
                                large ? "w-20 h-20" : "w-12 h-12"
                            }`}
                        >
                            <Icon
                                name={iconName}
                                className={large ? "w-10 h-10 text-accent-amber" : "w-6 h-6 text-accent-amber"}
                            />
                            {large && secondIcon && (
                                <span className="absolute -right-0.5 -bottom-0.5 w-7 h-7 rounded-lg bg-ss-charcoal border hud-border flex items-center justify-center">
                                    <Icon name={secondIcon} className="w-4 h-4 text-accent-cream" />
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Bottom: fake code bars + title */}
                    <div className={`relative z-10 ${large ? "p-5 pt-3" : "p-3 pt-2"} space-y-1.5`}>
                        {!large && (
                            <div className="space-y-1" aria-hidden="true">
                                {bars.slice(0, 3).map((w, i) => (
                                    <div
                                        key={i}
                                        className="h-1 rounded-full bg-accent-cream/15"
                                        style={{ width: `${w}%` }}
                                    />
                                ))}
                            </div>
                        )}
                        <p
                            className={`font-headline font-semibold text-text-primary truncate ${
                                large ? "text-xl lg:text-2xl" : "text-[11px]"
                            }`}
                        >
                            {project.title}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
