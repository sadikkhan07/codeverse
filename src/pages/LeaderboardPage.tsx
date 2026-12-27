import React, { useMemo, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

type DivFilter = 'all' | 'Grandmaster' | 'Platinum' | 'Gold';

export const LeaderboardPage: React.FC = () => {
  const { leaderboard, user } = useCodeVerse();
  const [division, setDivision] = useState<DivFilter>('all');
  const [highlightYou, setHighlightYou] = useState(false);
  const youRowRef = useRef<HTMLTableRowElement>(null);

  const topThree = leaderboard.slice(0, 3);
  const rows = useMemo(
    () => (division === 'all' ? leaderboard : leaderboard.filter((e) => e.division === division)),
    [leaderboard, division]
  );

  const xpToPlatinum = Math.max(0, 16000 - user.seasonXp);

  const jumpToMyRank = () => {
    setDivision('all');
    setHighlightYou(true);
    window.setTimeout(() => {
      youRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    window.setTimeout(() => setHighlightYou(false), 2000);
  };

  return (
    <div className="flex flex-col gap-7">
      {/* Header & Personal Standing */}
      <section className="hud-glass rounded-2xl border p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-amber">
            Season 09 · Global Standings
          </span>
          <h1 className="font-display text-3xl lg:text-[36px] lg:leading-[42px] font-bold text-text-primary">
            Challenge Leaderboard
          </h1>
          <p className="font-body text-sm text-text-secondary mt-1">
            You are ranked{' '}
            <span className="font-mono text-accent-amber tabular-nums">#{user.rank}</span> globally
            with{' '}
            <span className="font-mono text-text-primary tabular-nums">
              {user.seasonXp.toLocaleString()} XP
            </span>{' '}
            —{' '}
            {xpToPlatinum > 0
              ? `${xpToPlatinum.toLocaleString()} XP away from Platinum Division.`
              : 'Platinum Division threshold reached.'}
          </p>
        </div>
        <button
          type="button"
          onClick={jumpToMyRank}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Icon name="crosshair" className="w-4 h-4" strokeWidth={2} />
          <span>Jump to My Rank</span>
        </button>
      </section>

      {/* Top 3 Podium */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {topThree.map((entry, idx) => (
          <article
            key={entry.handle}
            className={`hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-5 ${
              idx === 0 ? 'border-accent-gold' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-mono text-xs font-semibold ${
                  idx === 0
                    ? 'text-accent-amber'
                    : idx === 1
                      ? 'text-accent-cream'
                      : 'text-text-secondary'
                }`}
              >
                #{entry.rank} · {entry.division.toUpperCase()}
              </span>
              <Icon
                name={idx === 0 ? 'crown' : 'award'}
                className={`w-5 h-5 ${
                  idx === 0 ? 'text-accent-amber' : idx === 1 ? 'text-text-secondary' : 'text-text-muted'
                }`}
              />
            </div>
            <div>
              <h2 className="font-headline text-xl font-semibold text-text-primary">
                {entry.handle}
              </h2>
              <p className="font-body text-sm text-text-secondary mt-0.5">
                {entry.stack} · {entry.streak}-day streak
              </p>
            </div>
            <div className="pt-3 border-t hud-border flex items-center justify-between font-mono text-xs tabular-nums">
              <span className={idx === 0 ? 'text-accent-amber font-semibold' : 'text-text-primary'}>
                {entry.xp.toLocaleString()} XP
              </span>
              <span className="text-text-muted">{entry.wins} wins</span>
            </div>
          </article>
        ))}
      </section>

      {/* Division Filter & Table */}
      <section className="hud-card rounded-2xl border overflow-hidden">
        <div className="px-6 py-4 border-b hud-border flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-headline text-lg font-semibold text-text-primary">
            Division Standings
          </h2>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter by division">
            {(['all', 'Grandmaster', 'Platinum', 'Gold'] as DivFilter[]).map((div) => {
              const active = division === div;
              return (
                <button
                  key={div}
                  type="button"
                  onClick={() => setDivision(div)}
                  className={`px-3 py-1 rounded-md font-mono text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-accent-gold text-text-on-gold'
                      : 'bg-ss-dark-roast text-text-secondary border hud-border hover:text-text-primary'
                  }`}
                >
                  {div === 'all' ? 'All' : div}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b hud-border bg-ss-dark-roast/90 font-mono text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                <th className="py-3 px-6">Rank</th>
                <th className="py-3 px-4">Developer</th>
                <th className="py-3 px-4">Division</th>
                <th className="py-3 px-4">Stack</th>
                <th className="py-3 px-4">Streak</th>
                <th className="py-3 px-6 text-right">Season XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline/30 text-sm">
              {rows.map((r) => (
                <tr
                  key={r.handle}
                  ref={r.isYou ? youRowRef : undefined}
                  className={`transition-colors ${
                    r.isYou
                      ? highlightYou
                        ? 'bg-accent-gold/20'
                        : 'bg-ss-slate/50'
                      : 'hover:bg-ss-slate/30'
                  }`}
                >
                  <td
                    className={`py-3.5 px-6 font-mono text-xs font-semibold tabular-nums ${
                      r.isYou ? 'text-accent-amber' : 'text-text-primary'
                    }`}
                  >
                    #{r.rank}
                  </td>
                  <td
                    className={`py-3.5 px-4 font-title font-semibold ${
                      r.isYou ? 'text-accent-amber' : 'text-text-primary'
                    }`}
                  >
                    {r.handle}
                    {r.isYou ? ' (You)' : ''}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-text-secondary">
                    {r.division}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-text-secondary">{r.stack}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-text-secondary tabular-nums">
                    {r.streak}d
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono text-xs font-semibold text-accent-amber tabular-nums">
                    {r.xp.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
