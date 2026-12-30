import React from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, Clock, Play, Rocket } from 'lucide-react';
import { ProjectThumbnail } from './ProjectThumbnail';
import type {
  ProjectCatalogItem,
  ProjectDifficulty,
  ProjectUserProgress,
} from '../../types/codeverse';

export const difficultyClass = (difficulty: ProjectDifficulty): string => {
  if (difficulty === 'Beginner') return 'bg-success/10 text-success border-success/30';
  if (difficulty === 'Intermediate') return 'bg-accent-gold/10 text-accent-amber border-accent-gold/35';
  return 'bg-primary/10 text-accent-cream border-primary/40';
};

interface ProjectCardProps {
  project: ProjectCatalogItem;
  progress?: ProjectUserProgress;
  bookmarked: boolean;
  onOpen: () => void;
  onToggleBookmark: () => void;
  onContinue?: () => void;
  continueLabel?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  progress,
  bookmarked,
  onOpen,
  onToggleBookmark,
  onContinue,
  continueLabel,
}) => {
  const totalSteps = project.steps.length;
  const doneSteps = progress
    ? project.steps.filter((s) => progress.completedSteps.includes(s.id)).length
    : 0;
  const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
  const statusLabel = progress
    ? progress.status === 'submitted'
      ? 'Submitted'
      : progress.status === 'completed'
        ? 'Completed'
        : 'In Progress'
    : null;

  return (
    <article className="hud-card hud-card-hover rounded-2xl border p-4 flex flex-col gap-4 h-full min-w-0">
      <button
        type="button"
        onClick={onOpen}
        className="text-left cursor-pointer group"
        aria-label={`View ${project.title}`}
      >
        <ProjectThumbnail project={project} className="aspect-[16/9] w-full" />
      </button>

      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="text-left min-w-0 cursor-pointer"
          >
            <h3 className="font-headline text-base font-semibold text-text-primary leading-snug group-hover:text-accent-amber transition-colors">
              {project.title}
            </h3>
          </button>
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={bookmarked ? `Remove ${project.title} from saved projects` : `Save ${project.title}`}
            aria-pressed={bookmarked}
            title={bookmarked ? 'Remove bookmark' : 'Bookmark project'}
            className={`shrink-0 w-8 h-8 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              bookmarked
                ? 'bg-accent-gold/15 border-accent-gold/50 text-accent-amber'
                : 'bg-ss-dark-roast border-outline/70 text-text-muted hover:text-accent-amber hover:border-accent-gold/40'
            }`}
          >
            {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>
        </div>

        <p className="font-body text-xs text-text-secondary leading-relaxed line-clamp-2">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mt-0.5">
          {project.technologies.slice(0, 3).map((tech) => (
            <span
              key={tech}
              className="font-mono text-[10px] font-medium px-2 py-0.5 rounded-full bg-ss-dark-roast border hud-border text-text-secondary"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 3 && (
            <span className="font-mono text-[10px] font-medium px-2 py-0.5 rounded-full bg-ss-dark-roast border hud-border text-text-muted">
              +{project.technologies.length - 3}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-auto pt-1">
          <span
            className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full border ${difficultyClass(project.difficulty)}`}
          >
            {project.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-text-muted">
            <Clock className="w-3 h-3" />
            {project.duration}
          </span>
        </div>

        {progress && (
          <div className="pt-1">
            <div className="flex items-center justify-between font-mono text-[10px] mb-1">
              <span
                className={
                  progress.status === 'submitted'
                    ? 'text-success font-semibold'
                    : progress.status === 'completed'
                      ? 'text-accent-amber font-semibold'
                      : 'text-text-muted font-semibold'
                }
              >
                {statusLabel}
              </span>
              <span className="text-text-secondary tabular-nums">{doneSteps}/{totalSteps} steps · {pct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-ss-dark-roast overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progress.status === 'submitted' || progress.status === 'completed'
                    ? 'bg-success'
                    : 'bg-accent-gold'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 min-w-0">
        {onContinue && (
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {progress?.status === 'submitted' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            {continueLabel ?? (progress?.status === 'in-progress' ? 'Continue' : 'Open Workspace')}
          </button>
        )}
        <button
          type="button"
          onClick={onOpen}
          className={`${
            onContinue ? 'flex-1' : 'w-full'
          } inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-ss-charcoal border border-outline text-text-primary hover:bg-ss-slate hover:border-accent-gold/40 font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap`}
        >
          <Rocket className="w-3.5 h-3.5 text-accent-amber" />
          View Project
        </button>
      </div>
    </article>
  );
};
