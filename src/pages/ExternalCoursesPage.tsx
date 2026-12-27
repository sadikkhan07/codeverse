import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';
import type { ExternalCourse } from '../types/codeverse';

const STATUS_FILTERS: Array<'All' | ExternalCourse['status']> = [
  'All',
  'Not Started',
  'In Progress',
  'Completed',
];

function getSafeHref(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export const ExternalCoursesPage: React.FC = () => {
  const { externalCourses, cycleExternalCourseStatus, addExternalCourse } = useCodeVerse();
  const [statusFilter, setStatusFilter] = useState<'All' | ExternalCourse['status']>('All');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [provider, setProvider] = useState('');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState('');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const counts = useMemo(() => {
    const inProgress = externalCourses.filter((c) => c.status === 'In Progress').length;
    const completed = externalCourses.filter((c) => c.status === 'Completed').length;
    return { total: externalCourses.length, inProgress, completed };
  }, [externalCourses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return externalCourses.filter((course) => {
      const matchesStatus = statusFilter === 'All' || course.status === statusFilter;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.provider.toLowerCase().includes(q) ||
        course.topic.toLowerCase().includes(q) ||
        course.notes.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [externalCourses, statusFilter, query]);

  const resetForm = () => {
    setTitle('');
    setProvider('');
    setTopic('');
    setDuration('');
    setUrl('');
    setNotes('');
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Please enter a course title.');
      return;
    }
    const candidateUrl = url.trim();
    if (candidateUrl) {
      const withScheme = /^https?:\/\//i.test(candidateUrl)
        ? candidateUrl
        : `https://${candidateUrl}`;
      if (!getSafeHref(withScheme)) {
        setFormError('Please enter a valid http(s) URL.');
        return;
      }
    }
    addExternalCourse(title, provider, topic, duration, url, notes);
    resetForm();
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Summary */}
      <section className="hud-card rounded-2xl border p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
            01 — Learning · External Bookmarks
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary">
            External Courses
          </h1>
          <p className="font-body text-sm text-text-secondary leading-relaxed">
            Track university lectures, engineering books, and self-paced courses alongside your CodeVerse progression.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-3.5 py-2.5">
              <span className="font-mono text-[11px] font-semibold text-text-muted block">TOTAL</span>
              <span className="font-headline text-xl font-semibold text-text-primary tabular-nums">
                {counts.total}
              </span>
            </div>
            <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-3.5 py-2.5">
              <span className="font-mono text-[11px] font-semibold text-text-muted block">ACTIVE</span>
              <span className="font-headline text-xl font-semibold text-highlight tabular-nums">
                {counts.inProgress}
              </span>
            </div>
            <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-3.5 py-2.5">
              <span className="font-mono text-[11px] font-semibold text-text-muted block">DONE</span>
              <span className="font-headline text-xl font-semibold text-success tabular-nums">
                {counts.completed}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Icon name="plus" className="w-4 h-4" />
            <span>Add Course</span>
          </button>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0"
          role="tablist"
          aria-label="External course status filters"
        >
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-2 rounded-lg font-label text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-ss-charcoal/80 text-text-secondary hud-border hover:text-text-primary hover:border-primary/40'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <label htmlFor="ext-courses-search" className="sr-only">
            Search external courses
          </label>
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none flex items-center">
            <Icon name="search" className="w-4 h-4" />
          </span>
          <input
            id="ext-courses-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by provider or topic..."
            className="w-full rounded-lg bg-ss-dark-roast/90 border hud-border pl-9 pr-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold focus-visible:ring-2 focus-visible:ring-primary/50"
          />
        </div>
      </section>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="hud-card rounded-2xl border p-12 text-center">
          <p className="font-headline text-base font-semibold text-text-primary">
            No external courses found
          </p>
          <p className="font-body text-sm text-text-secondary mt-1">
            Add a course link to start tracking your outside study progress.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filtered.map((course) => {
            const safeHref = getSafeHref(course.url);
            const statusTone =
              course.status === 'Completed'
                ? 'border-success/45 text-success hover:bg-success/10'
                : course.status === 'In Progress'
                  ? 'border-highlight/45 text-highlight hover:bg-highlight/10'
                  : 'hud-border text-text-secondary hover:text-text-primary hover:border-primary/40';

            return (
              <article
                key={course.id}
                className="hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-primary">
                    <span className="truncate">{course.provider.toUpperCase()}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-text-muted shrink-0">{course.duration}</span>
                  </div>

                  <h2 className="font-headline text-lg font-semibold text-text-primary">
                    {course.title}
                  </h2>

                  <p className="font-mono text-xs text-text-muted">{course.topic}</p>

                  {course.notes && (
                    <p className="font-body text-sm text-text-secondary leading-relaxed mt-1">
                      {course.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => cycleExternalCourseStatus(course.id)}
                    title="Click to cycle status"
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-ss-dark-roast border font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${statusTone}`}
                  >
                    <Icon
                      name={course.status === 'Completed' ? 'check-circle-2' : 'rotate-ccw'}
                      className="w-3.5 h-3.5 shrink-0"
                    />
                    <span>{course.status}</span>
                  </button>

                  {safeHref && (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-primary hover:border-primary hover:text-accent-amber font-label text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Open</span>
                      <Icon name="external-link" className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Add External Course Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-external-course-title"
        >
          <button
            type="button"
            aria-label="Close modal overlay"
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm cursor-pointer"
          />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-lg hud-glass rounded-2xl border hud-border shadow-2xl p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b hud-border pb-3">
              <h2
                id="add-external-course-title"
                className="font-headline text-xl font-semibold text-text-primary"
              >
                Add External Course
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary cursor-pointer"
              >
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <p className="rounded-lg border border-error/50 bg-error/10 px-3 py-2 font-body text-xs text-error">
                {formError}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ext-title" className="font-mono text-xs font-semibold text-text-secondary">
                COURSE TITLE *
              </label>
              <input
                id="ext-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Operating Systems: Three Easy Pieces"
                className="rounded-lg bg-ss-dark-roast border hud-border px-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ext-provider" className="font-mono text-xs font-semibold text-text-secondary">
                  PROVIDER
                </label>
                <input
                  id="ext-provider"
                  type="text"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  placeholder="e.g., UW-Madison"
                  className="rounded-lg bg-ss-dark-roast border hud-border px-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="ext-topic" className="font-mono text-xs font-semibold text-text-secondary">
                  TOPIC
                </label>
                <input
                  id="ext-topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Operating Systems"
                  className="rounded-lg bg-ss-dark-roast border hud-border px-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ext-duration" className="font-mono text-xs font-semibold text-text-secondary">
                  DURATION
                </label>
                <input
                  id="ext-duration"
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g., 18 chapters"
                  className="rounded-lg bg-ss-dark-roast border hud-border px-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="ext-url" className="font-mono text-xs font-semibold text-text-secondary">
                  URL
                </label>
                <input
                  id="ext-url"
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://pages.cs.wisc.edu/~remzi/OSTEP/"
                  className="rounded-lg bg-ss-dark-roast border hud-border px-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ext-notes" className="font-mono text-xs font-semibold text-text-secondary">
                NOTES
              </label>
              <textarea
                id="ext-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key chapters, lab progress, or why you bookmarked it..."
                className="rounded-lg bg-ss-dark-roast border hud-border px-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t hud-border">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary font-label text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Save Course
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
