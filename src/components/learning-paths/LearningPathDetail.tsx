import React from 'react';
import { Icon } from '../Icon';
import { useCodeVerse } from '../../context/CodeVerseContext';
import {
  PATH_REWARDS,
  getModuleCompletedLessons,
  getPathBadges,
  getPathProgress,
  getPathStats,
  isModuleComplete,
  isModuleLessonsComplete,
  isModuleUnlocked,
  lessonKey,
} from '../../data/learningPaths';
import { PathIllustration, pathTechLabel } from './PathIllustration';
import type { LearningPathDef } from '../../types/codeverse';

interface LearningPathDetailProps {
  path: LearningPathDef;
  onBack: () => void;
  onOpenModule: (
    moduleId: string,
    opts?: { lessonKey?: string | null; assessment?: boolean }
  ) => void;
}

const DIFFICULTY_CLASS: Record<LearningPathDef['difficulty'], string> = {
  Beginner: 'text-success border-success/30 bg-success/10',
  Intermediate: 'text-highlight border-primary/30 bg-primary/10',
  Advanced: 'text-rose-300 border-rose-400/30 bg-rose-500/10',
};

export const LearningPathDetail: React.FC<LearningPathDetailProps> = ({
  path,
  onBack,
  onOpenModule,
}) => {
  const {
    learningPathProgress,
    enrollLearningPath,
    toggleLearningPathSaved,
    user,
  } = useCodeVerse();

  const progress = getPathProgress(learningPathProgress, path.id);
  const stats = getPathStats(path, progress);
  const badges = getPathBadges(path, progress);
  const weeks = Math.ceil(path.durationHours / 5);
  const totalRewardXp =
    stats.totalLessons * PATH_REWARDS.lessonXp +
    stats.totalModules * PATH_REWARDS.moduleXp +
    PATH_REWARDS.pathXp;
  const totalRewardCoins =
    stats.totalLessons * PATH_REWARDS.lessonCoins +
    stats.totalModules * PATH_REWARDS.pathCoins;

  const openModuleById = (
    moduleId: string,
    opts?: { lessonKey?: string | null; assessment?: boolean }
  ) => {
    if (!progress.enrolled) enrollLearningPath(path.id);
    onOpenModule(moduleId, opts);
  };

  const startOrContinue = () => {
    if (!progress.enrolled) {
      const first = path.modules[0];
      const firstLesson = first
        ? lessonKey(first.id, first.courseId, first.lessonNumbers[0])
        : null;
      openModuleById(first.id, { lessonKey: firstLesson });
      return;
    }
    if (stats.isComplete) {
      const first = path.modules[0];
      openModuleById(first.id, {
        lessonKey: lessonKey(first.id, first.courseId, first.lessonNumbers[0]),
      });
      return;
    }
    if (stats.resumeModuleId) {
      openModuleById(stats.resumeModuleId, {
        lessonKey: stats.resumeLessonKey,
        assessment: stats.resumeLessonNumber === null,
      });
    }
  };

  const primaryLabel = !progress.enrolled
    ? 'Start Learning'
    : stats.isComplete
      ? 'Review Path'
      : 'Continue Learning';

  return (
    <div className="flex flex-col gap-6">
      {/* Back bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-label text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <Icon name="arrow-left" className="w-4 h-4" />
          <span>All learning paths</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] px-2 py-1 rounded-md bg-ss-dark-roast border hud-border text-text-muted">
            {path.category}
          </span>
          <button
            type="button"
            onClick={() => toggleLearningPathSaved(path.id)}
            aria-pressed={progress.saved}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer ${
              progress.saved
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-ss-dark-roast border hud-border text-text-secondary hover:text-primary hover:border-primary/40'
            }`}
          >
            <Icon name={progress.saved ? 'bookmark-check' : 'bookmark'} className="w-3.5 h-3.5" />
            {progress.saved ? 'Saved' : 'Save path'}
          </button>
        </div>
      </div>

      {/* Path overview */}
      <section className="hud-card rounded-2xl border p-5 md:p-7 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] gap-6 items-start">
          <PathIllustration path={path} size="lg" />

          <div className="min-w-0 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-md border font-mono text-[10px] font-semibold ${DIFFICULTY_CLASS[path.difficulty]}`}
              >
                {path.difficulty}
              </span>
              {progress.enrolled ? (
                <span
                  className={`px-2 py-0.5 rounded-md border font-mono text-[10px] font-semibold ${
                    stats.isComplete
                      ? 'text-success border-success/30 bg-success/10'
                      : 'text-highlight border-primary/30 bg-primary/10'
                  }`}
                >
                  {stats.isComplete ? 'Completed' : 'Enrolled'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-md border hud-border bg-ss-dark-roast/60 font-mono text-[10px] font-semibold text-text-muted">
                  Not enrolled
                </span>
              )}
              {progress.saved ? (
                <span className="px-2 py-0.5 rounded-md border hud-border bg-ss-dark-roast/60 font-mono text-[10px] text-text-muted">
                  Saved
                </span>
              ) : null}
            </div>

            <h1 className="font-display text-3xl lg:text-[36px] lg:leading-[42px] font-bold tracking-tight text-text-primary">
              {path.title}
            </h1>
            <p className="font-body text-sm md:text-[15px] text-text-secondary leading-relaxed max-w-3xl">
              {path.description}
            </p>

            {/* Technologies */}
            <div className="flex flex-wrap items-center gap-1.5">
              {path.technologies.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border hud-border bg-ss-dark-roast/55 text-text-secondary"
                >
                  <Icon name={tech} className="w-3.5 h-3.5" />
                  <span className="font-mono text-[10px]">{pathTechLabel(tech)}</span>
                </span>
              ))}
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-1">
              <div className="rounded-xl border hud-border bg-ss-dark-roast/60 px-3 py-2">
                <span className="font-mono text-[10px] text-text-muted block">DURATION</span>
                <span className="font-headline text-base font-semibold text-text-primary tabular-nums">
                  {path.durationHours}h
                </span>
                <span className="font-mono text-[10px] text-text-muted block">~{weeks} weeks</span>
              </div>
              <div className="rounded-xl border hud-border bg-ss-dark-roast/60 px-3 py-2">
                <span className="font-mono text-[10px] text-text-muted block">MODULES</span>
                <span className="font-headline text-base font-semibold text-text-primary tabular-nums">
                  {stats.completedModules}/{stats.totalModules}
                </span>
                <span className="font-mono text-[10px] text-text-muted block">completed</span>
              </div>
              <div className="rounded-xl border hud-border bg-ss-dark-roast/60 px-3 py-2">
                <span className="font-mono text-[10px] text-text-muted block">LESSONS</span>
                <span className="font-headline text-base font-semibold text-text-primary tabular-nums">
                  {stats.completedLessons}/{stats.totalLessons}
                </span>
                <span className="font-mono text-[10px] text-text-muted block">completed</span>
              </div>
              <div className="rounded-xl border hud-border bg-ss-dark-roast/60 px-3 py-2">
                <span className="font-mono text-[10px] text-text-muted block">PROGRESS</span>
                <span
                  className={`font-headline text-base font-semibold tabular-nums ${
                    stats.isComplete ? 'text-success' : 'text-highlight'
                  }`}
                >
                  {stats.pct}%
                </span>
                <span className="font-mono text-[10px] text-text-muted block">overall</span>
              </div>
            </div>

            {/* Overall progress */}
            <div className="flex flex-col gap-1.5">
              <div className="h-2 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    stats.isComplete ? 'bg-success' : 'bg-primary'
                  }`}
                  style={{ width: `${stats.pct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-text-muted">
                <span>
                  {progress.enrolled
                    ? `${stats.completedLessons} of ${stats.totalLessons} lessons complete`
                    : 'Enroll to track lessons, modules, and rewards.'}
                </span>
                <span className="text-highlight">
                  Earn up to +{totalRewardXp.toLocaleString()} XP · +{totalRewardCoins.toLocaleString()} Coins
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <button
                type="button"
                onClick={startOrContinue}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <Icon name={progress.enrolled ? 'play' : 'rocket'} className="w-4 h-4" />
                <span>{primaryLabel}</span>
              </button>
              {progress.enrolled && !stats.isComplete && stats.resumeModuleId ? (
                <span className="font-mono text-[11px] text-text-muted">
                  Resumes at Module{' '}
                  {String(
                    path.modules.findIndex((m) => m.id === stats.resumeModuleId) + 1
                  ).padStart(2, '0')}
                  {stats.resumeLessonNumber ? ` · Lesson ${stats.resumeLessonNumber}` : ' · Assessment'}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Skills + prerequisites */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-4 border-t hud-border">
          <div>
            <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">SKILLS YOU&apos;LL ACQUIRE</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {path.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border hud-border bg-ss-dark-roast/50 font-body text-xs text-text-secondary"
                >
                  <Icon name="check-circle-2" className="w-3.5 h-3.5 text-success" />
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">PREREQUISITES</p>
            <ul className="mt-3 space-y-2">
              {path.prerequisites.map((prereq) => (
                <li key={prereq} className="font-body text-sm text-text-secondary flex gap-2">
                  <span className="text-primary">•</span>
                  <span>{prereq}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2 font-mono text-[10px] text-text-muted">
              <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                +{PATH_REWARDS.lessonXp} XP / lesson
              </span>
              <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                +{PATH_REWARDS.moduleXp} XP / module
              </span>
              <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                +{PATH_REWARDS.pathXp} XP + certificate on completion
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Learning roadmap */}
      <section className="hud-card rounded-2xl border p-5 md:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-4 border-b hud-border">
          <div>
            <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">LEARNING ROADMAP</p>
            <h2 className="font-headline text-xl font-semibold text-text-primary mt-1">
              {path.modules.length} modules · {stats.completedModules} complete
            </h2>
          </div>
          <p className="font-mono text-[11px] text-text-muted">
            Modules unlock in order. Pass each module assessment to continue.
          </p>
        </div>

        <ol className="relative mt-5 flex flex-col gap-4">
          {/* Timeline connector */}
          <span
            className="pointer-events-none absolute left-[19px] top-5 bottom-5 w-px bg-gradient-to-b from-primary/50 via-primary/20 to-transparent hidden sm:block"
            aria-hidden="true"
          />
          {path.modules.map((m, idx) => {
            const unlocked = isModuleUnlocked(path, idx, progress);
            const complete = isModuleComplete(progress, m.id);
            const lessonsDoneCount = getModuleCompletedLessons(m, progress);
            const lessonsAllDone = isModuleLessonsComplete(m, progress);
            const inProgress = unlocked && !complete && (lessonsDoneCount > 0 || stats.currentModuleIndex === idx);
            const modulePct =
              m.lessonNumbers.length > 0
                ? Math.round((lessonsDoneCount / m.lessonNumbers.length) * 100)
                : 0;

            return (
              <li key={m.id} className="relative sm:pl-14">
                {/* Timeline node */}
                <span
                  className={`hidden sm:flex absolute left-0 top-5 w-10 h-10 rounded-xl border items-center justify-center font-mono text-xs font-semibold tabular-nums z-10 transition-colors ${
                    complete
                      ? 'bg-success/15 border-success/50 text-success'
                      : inProgress
                        ? 'bg-primary text-on-primary border-primary shadow-[0_0_0_4px_rgba(245,158,11,0.12)]'
                        : unlocked
                          ? 'bg-ss-charcoal border hud-border text-text-primary'
                          : 'bg-ss-dark-roast/80 border hud-border text-text-muted'
                  }`}
                >
                  {complete ? (
                    <Icon name="check" className="w-4 h-4" />
                  ) : unlocked ? (
                    String(idx + 1).padStart(2, '0')
                  ) : (
                    <Icon name="lock" className="w-3.5 h-3.5" />
                  )}
                </span>

                <div
                  className={`rounded-xl border p-4 md:p-5 transition-colors ${
                    complete
                      ? 'bg-ss-dark-roast/45 border-success/30'
                      : unlocked
                        ? 'bg-ss-dark-roast/70 hud-border hover:border-primary/40'
                        : 'bg-ss-dark-roast/40 hud-border opacity-70'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold tracking-wider">
                        <span className={complete ? 'text-success' : unlocked ? 'text-primary' : 'text-text-muted'}>
                          {String(idx + 1).padStart(2, '0')} —{' '}
                          {complete
                            ? 'COMPLETED'
                            : lessonsDoneCount > 0
                              ? 'IN PROGRESS'
                              : unlocked
                                ? 'AVAILABLE'
                                : 'LOCKED'}
                        </span>
                      </div>
                      <h3
                        className={`font-title text-base md:text-lg font-semibold mt-1 ${
                          complete ? 'text-text-secondary' : 'text-text-primary'
                        }`}
                      >
                        {m.title}
                      </h3>
                      <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">{m.description}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[10px] text-text-muted">
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                          <Icon name="book-open" className="w-3 h-3 text-primary" />
                          {m.lessonNumbers.length} lessons
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                          <Icon name="clock" className="w-3 h-3 text-primary" />
                          {m.durationHours}h
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                          {lessonsDoneCount}/{m.lessonNumbers.length} complete
                        </span>
                      </div>

                      {unlocked ? (
                        <div className="mt-3 max-w-md">
                          <div className="h-1 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                complete ? 'bg-success' : 'bg-primary'
                              }`}
                              style={{ width: `${complete ? 100 : modulePct}%` }}
                            />
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="shrink-0 flex items-center gap-2 md:pl-2">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() =>
                            openModuleById(m.id, {
                              lessonKey: complete
                                ? lessonKey(m.id, m.courseId, m.lessonNumbers[0])
                                : undefined,
                              assessment: !complete && lessonsAllDone,
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            complete
                              ? 'bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary hover:border-primary/40'
                              : lessonsAllDone
                                ? 'bg-primary text-on-primary hover:bg-accent-amber'
                                : 'bg-primary text-on-primary hover:bg-accent-amber'
                          }`}
                        >
                          <span>
                            {complete
                              ? 'Review Module'
                              : lessonsAllDone
                                ? 'Take Assessment'
                                : lessonsDoneCount > 0
                                  ? 'Continue Module'
                                  : 'Start Module'}
                          </span>
                          <Icon name="chevron-right" className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border hud-border bg-ss-dark-roast/60 font-label text-xs font-semibold text-text-muted whitespace-nowrap">
                          <Icon name="lock" className="w-3.5 h-3.5" />
                          Locked
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Badges + Certificate */}
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-4 items-stretch">
        <div className="hud-card rounded-2xl border p-5 md:p-6">
          <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">ACHIEVEMENT BADGES</p>
          <h2 className="font-headline text-lg font-semibold text-text-primary mt-1">Path milestones</h2>
          <div className="mt-4 flex flex-col gap-3">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border p-3.5 flex items-center gap-3 transition-colors ${
                  badge.earned
                    ? 'border-primary/45 bg-primary/5'
                    : 'border hud-border bg-ss-dark-roast/40'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    badge.earned
                      ? 'bg-primary/15 border-primary/45 text-highlight'
                      : 'bg-ss-dark-roast border hud-border text-text-muted'
                  }`}
                >
                  <Icon name={badge.earned ? badge.icon : 'lock'} className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className={`font-label text-sm font-semibold ${badge.earned ? 'text-text-primary' : 'text-text-secondary'}`}>
                    {badge.title}
                  </p>
                  <p className="font-body text-xs text-text-secondary mt-0.5">{badge.description}</p>
                </div>
                <span
                  className={`ml-auto font-mono text-[10px] font-semibold shrink-0 ${
                    badge.earned ? 'text-success' : 'text-text-muted'
                  }`}
                >
                  {badge.earned ? 'EARNED' : 'LOCKED'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`hud-card rounded-2xl border p-5 md:p-6 flex flex-col ${
            stats.isComplete && progress.certificateId ? 'border-primary/50' : ''
          }`}
        >
          <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">COMPLETION CERTIFICATE</p>
          {stats.isComplete && progress.certificateId ? (
            <div className="mt-4 flex-1 rounded-xl border border-primary/40 bg-gradient-to-br from-ss-dark-roast via-ss-charcoal to-ss-dark-roast p-5 flex flex-col gap-3 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-primary/15 blur-3xl" />
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold tracking-wider text-highlight">
                  <Icon name="graduation-cap" className="w-4 h-4" />
                  CODEVERSE · CERTIFICATE OF COMPLETION
                </span>
                <span className="font-mono text-[10px] text-text-muted">{progress.certificateId}</span>
              </div>
              <div>
                <p className="font-body text-xs text-text-muted">Awarded to</p>
                <p className="font-display text-2xl font-bold text-text-primary">{user.name}</p>
              </div>
              <div>
                <p className="font-body text-xs text-text-muted">For completing all modules and assessments of</p>
                <p className="font-headline text-lg font-semibold text-highlight">{path.title}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-text-muted pt-3 border-t hud-border">
                <span>Issued {progress.completedAt}</span>
                <span className="inline-flex items-center gap-1.5 text-success">
                  <Icon name="badge-check" className="w-3.5 h-3.5" /> Verified completion
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex-1 rounded-xl border hud-border bg-ss-dark-roast/40 p-4 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl border hud-border bg-ss-dark-roast flex items-center justify-center text-text-muted shrink-0">
                  <Icon name="graduation-cap" className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-label text-sm font-semibold text-text-primary">Certificate locked</p>
                  <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">
                    Complete all {stats.totalModules} modules and pass each module assessment to earn your
                    certificate for {path.title}.
                  </p>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] text-text-muted mb-1.5">
                  <span>Completion progress</span>
                  <span className="tabular-nums">{stats.pct}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${stats.pct}%` }} />
                </div>
              </div>
              <p className="font-mono text-[10px] text-text-muted mt-auto">
                Path rewards: +{PATH_REWARDS.pathXp} XP · +{PATH_REWARDS.pathCoins} Code Coins
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
