import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';
import { HUB_RESOURCES } from '../data/seedData';
import type { HubResource } from '../types/codeverse';

const CATEGORIES: Array<'All' | HubResource['category']> = [
  'All',
  'Guides',
  'Cheatsheets',
  'System Design',
  'Debugging',
];

export const LearningHubPage: React.FC = () => {
  const { askMentorAbout, pushToast } = useCodeVerse();
  const [selectedCategory, setSelectedCategory] = useState<'All' | HubResource['category']>('All');
  const [query, setQuery] = useState('');
  const [activeResource, setActiveResource] = useState<HubResource | null>(null);

  useEffect(() => {
    if (!activeResource) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveResource(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeResource]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HUB_RESOURCES.filter((res) => {
      const matchesCat = selectedCategory === 'All' || res.category === selectedCategory;
      const matchesQuery =
        !q ||
        res.title.toLowerCase().includes(q) ||
        res.summary.toLowerCase().includes(q) ||
        res.language.toLowerCase().includes(q) ||
        res.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, query]);

  const handleCopySnippet = async (snippet: string) => {
    try {
      await navigator.clipboard.writeText(snippet);
      pushToast('Snippet copied', 'Reference code copied to clipboard.', 'success');
    } catch {
      pushToast('Copy unavailable', 'Select the snippet manually to copy.', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Summary */}
      <section className="hud-card rounded-2xl border p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
            01 — Learning · Engineering Knowledge Base
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary">
            Learning Hub
          </h1>
          <p className="font-body text-sm text-text-secondary leading-relaxed">
            Concise technical guides, cheatsheets, architecture references, and debugging playbooks ready to inspect or discuss with AI Mentor.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 shrink-0">
          <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
            <span className="font-mono text-[11px] font-semibold text-text-muted block">REFERENCES</span>
            <span className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
              {HUB_RESOURCES.length}
            </span>
          </div>
          <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
            <span className="font-mono text-[11px] font-semibold text-text-muted block">CATEGORIES</span>
            <span className="font-headline text-2xl font-semibold text-highlight tabular-nums">
              {CATEGORIES.length - 1}
            </span>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0"
          role="tablist"
          aria-label="Learning Hub category filters"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 rounded-lg font-label text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-ss-charcoal/80 text-text-secondary hud-border hover:text-text-primary hover:border-primary/40'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <label htmlFor="hub-search" className="sr-only">
            Search Learning Hub
          </label>
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none flex items-center">
            <Icon name="search" className="w-4 h-4" />
          </span>
          <input
            id="hub-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides or languages..."
            className="w-full rounded-lg bg-ss-dark-roast/90 border hud-border pl-9 pr-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold focus-visible:ring-2 focus-visible:ring-primary/50"
          />
        </div>
      </section>

      {/* Resource Cards */}
      {filtered.length === 0 ? (
        <div className="hud-card rounded-2xl border p-12 text-center">
          <p className="font-headline text-base font-semibold text-text-primary">
            No matching reference guides
          </p>
          <p className="font-body text-sm text-text-secondary mt-1">
            Try clearing your search or choosing another category.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filtered.map((res) => (
            <article
              key={res.id}
              className="hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-semibold">
                  <span className="text-primary">{res.category.toUpperCase()}</span>
                  <span className="text-text-muted">{res.readTime}</span>
                </div>
                <h2 className="font-headline text-lg font-semibold text-text-primary">
                  {res.title}
                </h2>
                <p className="font-body text-sm text-text-secondary leading-relaxed">
                  {res.summary}
                </p>
                <div className="mt-1 font-mono text-xs text-text-muted">
                  {res.language} · {res.keyPoints.length} key takeaways
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveResource(res)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-ss-dark-roast border border-primary/45 text-primary hover:bg-primary hover:text-on-primary font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Icon name="layers" className="w-4 h-4 shrink-0" />
                  <span>Open Reference</span>
                </button>
                <button
                  type="button"
                  onClick={() => askMentorAbout(res.mentorPrompt)}
                  title="Ask AI Mentor"
                  aria-label={`Ask AI Mentor about ${res.title}`}
                  className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-accent-amber hover:border-primary/50 transition-colors cursor-pointer shrink-0"
                >
                  <Icon name="sparkles" className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Reader Modal */}
      {activeResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hub-modal-title"
        >
          <button
            type="button"
            aria-label="Close reference modal"
            onClick={() => setActiveResource(null)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm cursor-pointer"
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto hud-glass rounded-2xl border hud-border shadow-2xl p-6 lg:p-7 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-4 border-b hud-border pb-4">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {activeResource.category.toUpperCase()} · {activeResource.language} ·{' '}
                  {activeResource.readTime}
                </span>
                <h2
                  id="hub-modal-title"
                  className="font-headline text-2xl font-bold text-text-primary mt-1"
                >
                  {activeResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                aria-label="Close modal"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary cursor-pointer shrink-0"
              >
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>

            <p className="font-body text-sm text-text-secondary leading-relaxed">
              {activeResource.summary}
            </p>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-highlight">
                Key Takeaways
              </h3>
              <ul className="flex flex-col gap-2">
                {activeResource.keyPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 font-body text-sm text-text-primary leading-relaxed"
                  >
                    <Icon name="check-circle-2" className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Reference Snippet · {activeResource.language}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopySnippet(activeResource.codeSnippet)}
                  className="font-mono text-xs text-accent-amber hover:underline cursor-pointer"
                >
                  Copy code
                </button>
              </div>
              <pre className="rounded-xl bg-ss-dark-roast border hud-border p-4 overflow-x-auto font-mono text-xs text-text-primary leading-relaxed">
                <code>{activeResource.codeSnippet}</code>
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t hud-border">
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                className="px-4 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const prompt = activeResource.mentorPrompt;
                  setActiveResource(null);
                  askMentorAbout(prompt);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Icon name="sparkles" className="w-4 h-4" />
                <span>Ask AI Mentor</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
