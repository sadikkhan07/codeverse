import React, { useMemo, useState } from "react";
import { AlertCircle, Check, ChevronDown, ChevronUp, FileCode2, RotateCcw, ShieldCheck } from "lucide-react";
import { diffLines, summarizeDiff, type DiffLine } from "../../lib/mentorClient";
import type { MentorFileChange, MentorFileProposal } from "../../types/codeverse";

interface ProposalCardProps {
    proposals: MentorFileProposal[];
    existingFiles: Record<string, string> | null;
    projectTitle?: string;
    changeRecords: MentorFileChange[];
    conversationId: string;
    onApply: (proposals: MentorFileProposal[]) => void;
    onRollback: (changeId: string) => void;
}

const DiffPreview: React.FC<{ before: string; after: string; path: string }> = ({ before, after, path }) => {
    const [expanded, setExpanded] = useState(false);
    const lines = useMemo(() => diffLines(before, after), [before, after]);
    const counts = useMemo(() => summarizeDiff(lines), [lines]);
    const visible = expanded ? lines : lines.slice(0, 80);
    const hidden = lines.length - visible.length;

    const renderLine = (line: DiffLine, index: number) => {
        const prefix = line.kind === "add" ? "+" : line.kind === "remove" ? "-" : " ";
        const cls =
            line.kind === "add"
                ? "bg-success/10 text-success"
                : line.kind === "remove"
                  ? "bg-error/10 text-error"
                  : "text-text-muted";
        return (
            <div key={`${index}-${prefix}`} className={`px-3 whitespace-pre ${cls}`}>
                {prefix} {line.text}
            </div>
        );
    };

    return (
        <div className="rounded-lg border hud-border bg-ss-dark-roast/80 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b hud-border bg-ss-charcoal/40">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-text-primary truncate">
                    <FileCode2 className="w-3.5 h-3.5 text-accent-amber shrink-0" />
                    <span className="truncate">{path}</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums shrink-0">
                    <span className="text-success">+{counts.added}</span>{" "}
                    <span className="text-error">-{counts.removed}</span>
                </span>
            </div>
            <div className="overflow-x-auto font-mono text-[11px] leading-5 py-1 max-h-72 overflow-y-auto">
                {visible.map(renderLine)}
                {visible.length === 0 && (
                    <div className="px-3 py-2 text-text-muted italic">No line changes. The file content is unchanged.</div>
                )}
                {hidden > 0 && (
                    <button
                        type="button"
                        onClick={() => setExpanded(true)}
                        className="mx-3 my-1 text-[10px] font-label font-semibold text-accent-amber hover:text-accent-cream cursor-pointer"
                    >
                        Show {hidden} more lines
                    </button>
                )}
                {expanded && lines.length > 80 && (
                    <button
                        type="button"
                        onClick={() => setExpanded(false)}
                        className="mx-3 my-1 text-[10px] font-label font-semibold text-accent-amber hover:text-accent-cream cursor-pointer"
                    >
                        Collapse diff
                    </button>
                )}
            </div>
        </div>
    );
};

export const ProposalCard: React.FC<ProposalCardProps> = ({
    proposals,
    existingFiles,
    projectTitle,
    changeRecords,
    conversationId,
    onApply,
    onRollback,
}) => {
    const [open, setOpen] = useState(true);

    const appliedRecord = useMemo(() => {
        return (
            changeRecords.find(
                (record) =>
                    record.conversationId === conversationId &&
                    !record.rolledBackAt &&
                    record.changes.length === proposals.length &&
                    proposals.every((p) =>
                        record.changes.some((c) => c.path === p.path && c.after === p.content),
                    ),
            ) ?? null
        );
    }, [changeRecords, conversationId, proposals]);

    if (proposals.length === 0) return null;

    const canApply = Boolean(existingFiles);
    const totalLines = proposals.length;

    return (
        <section
            className="rounded-xl border border-accent-gold/35 bg-ss-charcoal/50 overflow-hidden"
            aria-label="Proposed file changes"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b hud-border">
                <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-accent-amber shrink-0" />
                    <div className="min-w-0">
                        <p className="font-title text-xs font-semibold text-text-primary">
                            Proposed file changes · {totalLines} file{totalLines === 1 ? "" : "s"}
                        </p>
                        <p className="font-mono text-[10px] text-text-muted truncate">
                            {appliedRecord
                                ? `Applied to ${appliedRecord.projectTitle}`
                                : projectTitle
                                  ? `Review before applying to ${projectTitle}`
                                  : "Connect a project in the context panel to apply"}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border hud-border text-text-secondary hover:text-text-primary font-label text-[11px] font-semibold cursor-pointer"
                    aria-expanded={open}
                >
                    {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    {open ? "Hide" : "Review"}
                </button>
            </div>

            {open && (
                <div className="p-3 flex flex-col gap-3">
                    {proposals.map((proposal) => {
                        const exists = Boolean(existingFiles && Object.prototype.hasOwnProperty.call(existingFiles, proposal.path));
                        const before = existingFiles?.[proposal.path] ?? "";
                        return (
                            <div key={proposal.id} className="flex flex-col gap-1.5">
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                                            exists
                                                ? "text-accent-cream border-accent-gold/40 bg-accent-gold/10"
                                                : "text-success border-success/40 bg-success/10"
                                        }`}
                                    >
                                        {exists ? "MODIFY" : "NEW FILE"}
                                    </span>
                                    <span className="font-mono text-[11px] text-text-secondary truncate">{proposal.path}</span>
                                </div>
                                <DiffPreview before={before} after={proposal.content} path={proposal.path} />
                            </div>
                        );
                    })}

                    {!canApply && (
                        <div className="flex items-start gap-2 rounded-lg border hud-border bg-ss-dark-roast/60 px-3 py-2 text-[11px] font-body text-text-secondary">
                            <AlertCircle className="w-3.5 h-3.5 text-accent-amber shrink-0 mt-0.5" />
                            Connect a CodeVerse project in the context panel first. Nothing is changed until you approve and apply.
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                        {appliedRecord ? (
                            <>
                                <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-success">
                                    <Check className="w-3.5 h-3.5" /> Applied
                                </span>
                                <button
                                    type="button"
                                    onClick={() => onRollback(appliedRecord.id)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border hud-border bg-ss-dark-roast text-text-secondary hover:text-text-primary font-label text-xs font-semibold cursor-pointer"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" /> Roll back
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    disabled={!canApply}
                                    onClick={() => onApply(proposals)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber disabled:opacity-45 disabled:cursor-not-allowed font-label text-xs font-semibold cursor-pointer"
                                >
                                    <Check className="w-3.5 h-3.5" /> Approve &amp; apply
                                </button>
                                <span className="font-body text-[11px] text-text-muted">
                                    Files change only after you click apply.
                                </span>
                            </>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
};
