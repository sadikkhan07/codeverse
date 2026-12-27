import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

export const ProjectsPage: React.FC = () => {
  const { projects, createProject, advanceProject } = useCodeVerse();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [stack, setStack] = useState('TypeScript · Full-Stack');
  const [description, setDescription] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.stack.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [projects, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createProject(title, stack, description);
    setTitle('');
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-7">
      <section className="hud-glass rounded-2xl border p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-amber">
            01 — Learning / Engineering Projects
          </span>
          <h1 className="font-display text-3xl lg:text-[36px] lg:leading-[42px] font-bold text-text-primary mt-1">
            Production Build Workspaces
          </h1>
          <p className="font-body text-sm text-text-secondary mt-1.5 leading-relaxed">
            Build real-world repositories verified by automated integration suites and staff reviews.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Icon name="plus" className="w-4 h-4" strokeWidth={2} />
          <span>New Workspace</span>
        </button>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Icon
            name="search"
            className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter repositories or stacks..."
            className="w-full rounded-lg bg-ss-dark-roast border border-outline/80 pl-9 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
          />
        </div>
        <span className="font-mono text-xs text-text-muted tabular-nums">
          {filtered.length} workspaces
        </span>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
        {filtered.map((proj) => {
          const isComplete = proj.progress === 100;
          const isReadyToSubmit = proj.progress >= 90 && !isComplete;
          return (
            <article
              key={proj.id}
              className="hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="font-semibold text-accent-amber truncate">{proj.stack}</span>
                  <span
                    className={`font-semibold shrink-0 ${
                      proj.status === 'CI PASSING' || proj.status === '92% SCORE'
                        ? 'text-success'
                        : 'text-text-muted'
                    }`}
                  >
                    {proj.status}
                  </span>
                </div>
                <h2 className="font-headline text-xl font-semibold text-text-primary">
                  {proj.title}
                </h2>
                <p className="font-body text-sm text-text-secondary leading-relaxed">
                  {proj.description}
                </p>
                <span className="font-mono text-[11px] text-text-muted">{proj.repoSlug}</span>
              </div>

              <div>
                <div className="flex justify-between font-mono text-xs text-text-muted mb-1.5">
                  <span>{proj.milestoneLabel}</span>
                  <span className="tabular-nums text-text-secondary">{proj.progress}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-ss-dark-roast overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isComplete ? 'bg-success' : 'bg-accent-gold'
                    }`}
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
                <button
                  type="button"
                  disabled={isComplete}
                  onClick={() => advanceProject(proj.id)}
                  className={`mt-4 w-full py-2.5 rounded-lg font-label text-sm font-semibold transition-colors ${
                    isComplete
                      ? 'bg-ss-slate/60 text-success cursor-default'
                      : isReadyToSubmit
                        ? 'bg-accent-gold text-text-on-gold hover:bg-accent-amber cursor-pointer'
                        : 'bg-ss-slate text-text-primary hover:bg-accent-gold hover:text-text-on-gold cursor-pointer'
                  }`}
                >
                  {proj.ctaLabel}
                </button>
              </div>
            </article>
          );
        })}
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
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-md hud-glass rounded-2xl border p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-semibold text-text-primary">
                New Build Workspace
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
              <span className="text-text-secondary font-medium">Project title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Distributed Task Scheduler"
                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-text-secondary font-medium">Primary stack</span>
              <input
                type="text"
                value={stack}
                onChange={(e) => setStack(e.target.value)}
                placeholder="Rust · Tokio"
                className="rounded-lg bg-ss-dark-roast border border-outline px-3 py-2 text-text-primary focus:outline-none focus:border-accent-gold"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-text-secondary font-medium">Short description</span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What are you building and verifying?"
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
                Create Workspace
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
