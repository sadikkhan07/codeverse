import React from 'react';
import { Icon } from '../Icon';
import { PathIllustration, pathTechLabel } from './PathIllustration';
import { getPathStats } from '../../data/learningPaths';
import type { LearningPathDef, LearningPathProgress } from '../../types/codeverse';

interface LearningPathCardProps {
  path: LearningPathDef;
  progress: LearningPathProgress;
  onExplore: () => void;
  onToggleSave: () => void;
}

const DIFFICULTY_CLASS: Record<LearningPathDef['difficulty'], string> = {
  Beginner: 'text-success border-success/30 bg-success/10',
  Intermediate: 'text-highlight border-primary/30 bg-primary/10',
  Advanced: 'text-rose-300 border-rose-400/30 bg-rose-500/10',
};

export const LearningPathCard: React.FC<LearningPathCardProps> = ({
  path,
  progress,
  onExplore,
  onToggleSave,
}) => {
  const stats = getPathStats(path, progress);
  const totalLessons = stats.totalLessons;
  const completedLessons = stats.completedLessons;
  const pct = stats.pct;
  const isComplete = stats.isComplete;
  const enrolled = progress.enrolled;
  const weeks = Math.ceil(path.durationHours / 5);

  return (
    <article className="hud-card hud-card-hover group rounded-2xl border p-4 flex flex-col gap-4">
      <div className="relative">
        <PathIllustration path={path} size="md" />
        <div className="absolute left-3 bottom-3 flex flex-wrap items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-md bg-ss-dark-roast/90 border hud-border font-mono text-[10px] font-semibold text-text-secondary">
            {path.category}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleSave}
          aria-label={progress.saved ? `Remove ${path.title} from saved` : `Save ${path.title}`}
          aria-pressed={progress.saved}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            progress.saved
              ? 'bg-primary text-on-primary border-primary'
              : 'bg-ss-dark-roast/85 border hud-border text-text-secondary hover:text-primary hover:border-primary/40'
          }`}
        >
          <Icon name={progress.saved ? 'bookmark-check' : 'bookmark'} className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-headline text-lg font-semibold text-text-primary leading-snug">{path.title}</h3>
          <span className={`px-2 py-0.5 rounded-md border font-mono text-[10px] font-semibold shrink-0 ${DIFFICULTY_CLASS[path.difficulty]}`}>
            {path.difficulty}
          </span>
        </div>
        <p className="font-body text-sm text-text-secondary leading-relaxed">{path.description}</p>

        {/* Technologies */}
        <div className="flex flex-wrap items-center gap-1.5 mt-1">
          {path.technologies.slice(0, 4).map((tech) => (
            <span
              key={tech}
              title={pathTechLabel(tech)}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border hud-border bg-ss-dark-roast/55 text-text-secondary"
            >
              <Icon name={tech} className="w-3.5 h-3.5" />
              <span className="font-mono text-[10px]">{pathTechLabel(tech)}</span>
            </span>
          ))}
          {path.technologies.length > 4 ? (
            <span className="font-mono text-[10px] text-text-muted">+{path.technologies.length - 4}</span>
          ) : null}
        </div>
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Icon name="layers" className="w-3.5 h-3.5 text-primary" />
          {path.modules.length} modules
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Icon name="clock" className="w-3.5 h-3.5 text-primary" />
          {path.durationHours}h · ~{weeks}w
        </span>
      </div>

      {/* Enrollment status + progress */}
      {enrolled ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className={isComplete ? 'text-success font-semibold' : 'text-highlight font-semibold'}>
              {isComplete ? 'Completed' : 'Enrolled · In progress'}
            </span>
            <span className="text-text-muted tabular-nums">{completedLessons}/{totalLessons} lessons · {pct}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isComplete ? 'bg-success' : 'bg-primary'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="px-2 py-0.5 rounded-md border hud-border bg-ss-dark-roast/60 font-mono text-[10px] font-semibold text-text-muted">
            Not enrolled
          </span>
          <span className="font-mono text-[10px] text-text-muted">Free · self-paced</span>
        </div>
      )}

      <button
        type="button"
        onClick={onExplore}
        className="mt-auto inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
      >
        <span>Explore Path</span>
        <Icon name="arrow-right" className="w-4 h-4" />
      </button>
    </article>
  );
};
