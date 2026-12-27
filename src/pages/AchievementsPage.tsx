import React, { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

type FilterMode = 'all' | 'unlocked' | 'locked';

export const AchievementsPage: React.FC = () => {
  const { achievements } = useCodeVerse();
  const [filter, setFilter] = useState<FilterMode>('all');

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const pct = Math.round((unlockedCount / Math.max(achievements.length, 1)) * 100);

  const visible = useMemo(() => {
    if (filter === 'unlocked') return achievements.filter((a) => a.unlocked);
    if (filter === 'locked') return achievements.filter((a) => !a.unlocked);
    return achievements;
  }, [achievements, filter]);

  return (
    <div className="flex flex-col gap-7">
      <section className="hud-glass rounded-2xl border p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-amber">
            04 — Rewards / Achievements
          </span>
          <h1 className="font-display text-3xl lg:text-[36px] lg:leading-[42px] font-bold text-text-primary mt-1">
            Mastery Badges
          </h1>
          <p className="font-body text-sm text-text-secondary mt-1">
            {unlockedCount} of {achievements.length} tracked Season 09 engineering milestones
            unlocked.
          </p>
        </div>
        <span className="font-headline text-4xl font-bold text-accent-amber tabular-nums">
          {pct}%
        </span>
      </section>

      <div className="flex items-center gap-2">
        {(['all', 'unlocked', 'locked'] as FilterMode[]).map((mode) => {
          const active = filter === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setFilter(mode)}
              className={`px-4 py-1.5 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer capitalize ${
                active
                  ? 'bg-accent-gold text-text-on-gold'
                  : 'bg-ss-charcoal text-text-secondary border hud-border hover:text-text-primary'
              }`}
            >
              {mode === 'all' ? 'All Badges' : mode}
            </button>
          );
        })}
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
        {visible.map((ach) => {
          const ratio = Math.min(100, Math.round((ach.progressCurrent / ach.progressTarget) * 100));
          return (
            <article
              key={ach.id}
              className={`hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-4 ${
                ach.unlocked ? 'border-accent-gold/75' : ''
              }`}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                      ach.unlocked ? 'text-accent-amber' : 'text-text-muted'
                    }`}
                  >
                    {ach.rarity} ·{' '}
                    {ach.unlocked
                      ? 'Unlocked'
                      : `${ach.progressCurrent} / ${ach.progressTarget}`}
                  </span>
                  <Icon
                    name={ach.unlocked ? ach.icon : 'lock'}
                    className={`w-5 h-5 ${ach.unlocked ? 'text-accent-amber' : 'text-text-muted'}`}
                  />
                </div>
                <h2 className="font-headline text-lg font-semibold text-text-primary">
                  {ach.title}
                </h2>
                <p className="font-body text-sm text-text-secondary leading-relaxed">
                  {ach.description}
                </p>
              </div>

              <div className="pt-2">
                <div className="h-1.5 rounded-full bg-ss-dark-roast overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      ach.unlocked ? 'bg-accent-gold' : 'bg-outline'
                    }`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
                {ach.unlockedAt && (
                  <p className="font-mono text-[11px] text-text-muted mt-2">{ach.unlockedAt}</p>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
