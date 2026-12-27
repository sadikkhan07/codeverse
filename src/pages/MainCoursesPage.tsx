import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';
import type { CatalogCourse } from '../types/codeverse';

const CATEGORIES: Array<'All' | CatalogCourse['category']> = [
  'All',
  'Frontend',
  'Systems',
  'Backend',
  'DSA',
  'DevOps',
];

export const MainCoursesPage: React.FC = () => {
  const { catalogCourses, enrollOrAdvanceCatalogCourse, askMentorAbout } = useCodeVerse();
  const [selectedCategory, setSelectedCategory] = useState<'All' | CatalogCourse['category']>('All');
  const [query, setQuery] = useState('');

  const stats = useMemo(() => {
    const enrolled = catalogCourses.filter((c) => c.enrolled).length;
    const completed = catalogCourses.filter(
      (c) => c.lessonsCompleted >= c.lessonsTotal && c.lessonsTotal > 0
    ).length;
    const lessonsDone = catalogCourses.reduce((acc, c) => acc + c.lessonsCompleted, 0);
    const lessonsTotal = catalogCourses.reduce((acc, c) => acc + c.lessonsTotal, 0);
    return { enrolled, completed, lessonsDone, lessonsTotal };
  }, [catalogCourses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalogCourses.filter((course) => {
      const matchesCat = selectedCategory === 'All' || course.category === selectedCategory;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.level.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [catalogCourses, selectedCategory, query]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header Summary */}
      <section className="hud-card rounded-2xl border p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
            01 — Learning · Curriculum Catalog
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary">
            Main Courses
          </h1>
          <p className="font-body text-sm text-text-secondary leading-relaxed">
            Structured engineering tracks with hands-on labs, memory model drills, and verified XP milestones.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 shrink-0">
          <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
            <span className="font-mono text-[11px] font-semibold text-text-muted block">ENROLLED</span>
            <span className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
              {stats.enrolled}
            </span>
          </div>
          <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
            <span className="font-mono text-[11px] font-semibold text-text-muted block">COMPLETED</span>
            <span className="font-headline text-2xl font-semibold text-success tabular-nums">
              {stats.completed}
            </span>
          </div>
          <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
            <span className="font-mono text-[11px] font-semibold text-text-muted block">LESSONS</span>
            <span className="font-headline text-2xl font-semibold text-highlight tabular-nums">
              {stats.lessonsDone}/{stats.lessonsTotal}
            </span>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0"
          role="tablist"
          aria-label="Course category filters"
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
          <label htmlFor="courses-search" className="sr-only">
            Search courses
          </label>
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none flex items-center">
            <Icon name="search" className="w-4 h-4" />
          </span>
          <input
            id="courses-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title or level..."
            className="w-full rounded-lg bg-ss-dark-roast/90 border hud-border pl-9 pr-3 py-2 font-body text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-gold focus-visible:ring-2 focus-visible:ring-primary/50"
          />
        </div>
      </section>

      {/* Course Grid */}
      {filtered.length === 0 ? (
        <div className="hud-card rounded-2xl border p-12 text-center">
          <p className="font-headline text-base font-semibold text-text-primary">
            No courses match your filter
          </p>
          <p className="font-body text-sm text-text-secondary mt-1">
            Try switching categories or clearing your search query.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {filtered.map((course) => {
            const pct =
              course.lessonsTotal > 0
                ? Math.round((course.lessonsCompleted / course.lessonsTotal) * 100)
                : 0;
            const isCompleted = course.lessonsCompleted >= course.lessonsTotal;
            const nextLesson = Math.min(course.lessonsTotal, course.lessonsCompleted + 1);

            return (
              <article
                key={course.id}
                className={`hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-5 ${
                  isCompleted ? 'border-success/35' : ''
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-semibold">
                    <span className={isCompleted ? 'text-success' : 'text-primary'}>
                      {course.category.toUpperCase()} · {course.level.toUpperCase()}
                    </span>
                    <span className="text-highlight tabular-nums">+{course.xpReward} XP</span>
                  </div>

                  <h2 className="font-headline text-lg font-semibold text-text-primary">
                    {course.title}
                  </h2>

                  <p className="font-body text-sm text-text-secondary leading-relaxed">
                    {course.description}
                  </p>

                  <div className="mt-2 flex items-center gap-2 font-mono text-xs text-text-muted tabular-nums">
                    <span>{course.lessonsTotal} lessons</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.durationHours.toFixed(1)}h</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.enrolled ? `${pct}% complete` : 'Not enrolled'}</span>
                  </div>

                  <div className="mt-1 h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? 'bg-success' : 'bg-primary'
                      }`}
                      style={{ width: `${course.enrolled ? pct : 0}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => enrollOrAdvanceCatalogCourse(course.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      !course.enrolled
                        ? 'bg-primary text-on-primary hover:bg-accent-amber'
                        : isCompleted
                          ? 'bg-ss-dark-roast border border-success/45 text-success hover:bg-success/10'
                          : 'bg-ss-dark-roast border border-primary/45 text-primary hover:bg-primary hover:text-on-primary'
                    }`}
                  >
                    <Icon
                      name={isCompleted ? 'check-circle-2' : course.enrolled ? 'play' : 'book-open'}
                      className="w-4 h-4 shrink-0"
                    />
                    <span>
                      {!course.enrolled
                        ? 'Enroll in Course'
                        : isCompleted
                          ? 'Review Completed'
                          : `Continue Lesson ${nextLesson}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      askMentorAbout(
                        `Help me build a focused study plan for "${course.title}" (${course.level}, ${course.category}). What core concepts should I master first?`
                      )
                    }
                    title="Ask AI Mentor about this course"
                    aria-label={`Ask AI Mentor about ${course.title}`}
                    className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-accent-amber hover:border-primary/50 transition-colors cursor-pointer shrink-0"
                  >
                    <Icon name="sparkles" className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
