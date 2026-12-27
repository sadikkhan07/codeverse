import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';
import type { LearningPathStage } from '../types/codeverse';

function getStageActionLabel(stage: LearningPathStage): string {
  if (stage.targetProblemId) return 'Open IDE Lab';
  switch (stage.targetView) {
    case 'main-courses':
      return 'Open Courses';
    case 'learning-hub':
      return 'Open Hub';
    case 'projects':
      return 'Open Projects';
    case 'mcq-arena':
      return 'Start Arena';
    case 'challenges':
      return 'View Challenges';
    default:
      return 'Open Module';
  }
}

export const LearningPathsPage: React.FC = () => {
  const { learningPaths, togglePathStage, navigate, openProblem } = useCodeVerse();
  const [selectedPathId, setSelectedPathId] = useState<string>(learningPaths[0]?.id ?? '');

  const activePath = useMemo(
    () => learningPaths.find((p) => p.id === selectedPathId) ?? learningPaths[0],
    [learningPaths, selectedPathId]
  );

  const summary = useMemo(() => {
    const totalStages = learningPaths.reduce((acc, p) => acc + p.stages.length, 0);
    const completedStages = learningPaths.reduce(
      (acc, p) => acc + p.stages.filter((s) => s.completed).length,
      0
    );
    const totalHours = learningPaths.reduce((acc, p) => acc + p.totalHours, 0);
    return { totalStages, completedStages, totalHours };
  }, [learningPaths]);

  if (!activePath) {
    return null;
  }

  const activeCompleted = activePath.stages.filter((s) => s.completed).length;
  const activeTotal = activePath.stages.length;
  const activePct = activeTotal > 0 ? Math.round((activeCompleted / activeTotal) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Summary */}
      <section className="hud-card rounded-2xl border p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
            01 — Learning · Role Roadmaps
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary">
            Learning Paths
          </h1>
          <p className="font-body text-sm text-text-secondary leading-relaxed">
            Follow sequential engineering roadmaps linking courses, reference guides, IDE labs, and shipped projects.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 shrink-0">
          <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
            <span className="font-mono text-[11px] font-semibold text-text-muted block">TRACKS</span>
            <span className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
              {learningPaths.length}
            </span>
          </div>
          <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
            <span className="font-mono text-[11px] font-semibold text-text-muted block">STAGES</span>
            <span className="font-headline text-2xl font-semibold text-highlight tabular-nums">
              {summary.completedStages}/{summary.totalStages}
            </span>
          </div>
          <div className="rounded-xl bg-ss-dark-roast/80 border hud-border px-4 py-3">
            <span className="font-mono text-[11px] font-semibold text-text-muted block">EST. TIME</span>
            <span className="font-headline text-2xl font-semibold text-text-primary tabular-nums">
              {summary.totalHours}h
            </span>
          </div>
        </div>
      </section>

      {/* Selectable Path Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {learningPaths.map((path) => {
          const done = path.stages.filter((s) => s.completed).length;
          const total = path.stages.length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const isSelected = path.id === activePath.id;

          return (
            <button
              key={path.id}
              type="button"
              onClick={() => setSelectedPathId(path.id)}
              className={`text-left hud-card hud-card-hover rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer ${
                isSelected ? 'border-primary/70 bg-primary/5' : ''
              }`}
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-semibold">
                  <span className={isSelected ? 'text-highlight' : 'text-primary'}>
                    {path.roleTag}
                  </span>
                  <span className="text-text-muted tabular-nums">{path.totalHours}h</span>
                </div>
                <h2 className="font-headline text-lg font-semibold text-text-primary">
                  {path.title}
                </h2>
                <p className="font-body text-xs text-text-secondary leading-relaxed">
                  {path.description}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                  <span className="text-text-muted">
                    {done}/{total} stages complete
                  </span>
                  <span className={pct === 100 ? 'text-success font-semibold' : 'text-primary font-semibold'}>
                    {pct}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pct === 100 ? 'bg-success' : 'bg-primary'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Active Roadmap Stages */}
      <section className="hud-card rounded-2xl border p-6 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b hud-border">
          <div>
            <span className="font-mono text-xs font-semibold text-highlight tracking-wider">
              {activePath.roleTag} · {activePct}% COMPLETE
            </span>
            <h2 className="font-headline text-xl font-semibold text-text-primary mt-0.5">
              {activePath.title} Roadmap
            </h2>
          </div>
          <span className="font-mono text-xs text-text-muted tabular-nums">
            {activeCompleted} of {activeTotal} stages verified · {activePath.totalHours}h total
          </span>
        </div>

        <ol className="flex flex-col gap-3">
          {activePath.stages.map((stage) => (
            <li
              key={stage.id}
              className={`rounded-xl border p-4 lg:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                stage.completed
                  ? 'bg-ss-dark-roast/45 border-success/30'
                  : 'bg-ss-dark-roast/80 hud-border hover:border-primary/40'
              }`}
            >
              <div className="flex items-start gap-4 min-w-0">
                <button
                  type="button"
                  onClick={() => togglePathStage(activePath.id, stage.id)}
                  aria-label={
                    stage.completed
                      ? `Mark stage ${stage.order} incomplete`
                      : `Mark stage ${stage.order} complete`
                  }
                  className={`mt-0.5 w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer font-mono text-xs font-semibold tabular-nums ${
                    stage.completed
                      ? 'bg-success/15 border-success/50 text-success'
                      : 'bg-ss-charcoal border-outline text-text-secondary hover:border-primary hover:text-primary'
                  }`}
                >
                  {stage.completed ? (
                    <Icon name="check-circle-2" className="w-4 h-4" />
                  ) : (
                    String(stage.order).padStart(2, '0')
                  )}
                </button>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3
                      className={`font-title text-base font-semibold ${
                        stage.completed ? 'text-text-secondary line-through' : 'text-text-primary'
                      }`}
                    >
                      {stage.title}
                    </h3>
                    <span className="font-mono text-xs text-text-muted tabular-nums">
                      · {stage.duration}
                    </span>
                  </div>
                  <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">
                    {stage.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 md:pl-4">
                <button
                  type="button"
                  onClick={() => togglePathStage(activePath.id, stage.id)}
                  className="px-3.5 py-2 rounded-lg bg-ss-charcoal border hud-border text-text-secondary hover:text-text-primary hover:border-primary/40 font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {stage.completed ? 'Undo' : 'Mark Done'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (stage.targetProblemId) {
                      openProblem(stage.targetProblemId);
                    } else {
                      navigate(stage.targetView);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{getStageActionLabel(stage)}</span>
                  <Icon name="chevron-right" className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
