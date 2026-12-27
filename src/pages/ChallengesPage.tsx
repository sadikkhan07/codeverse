import React from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

export const ChallengesPage: React.FC = () => {
  const { challenges, joinChallenge } = useCodeVerse();
  const featured = challenges.find((c) => c.featured) ?? challenges[0];
  const others = challenges.filter((c) => c.id !== featured.id);

  return (
    <div className="flex flex-col gap-7">
      {/* Featured Contest */}
      <section className="hud-glass rounded-2xl border border-accent-gold/80 p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-amber">
            Featured Contest · {featured.meta}
          </span>
          <h1 className="font-display text-3xl lg:text-[36px] lg:leading-[42px] font-bold text-text-primary mt-1">
            {featured.title}
          </h1>
          <p className="font-body text-sm text-text-secondary mt-2 leading-relaxed">
            {featured.description}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-xs text-text-muted">
            <span className="text-accent-amber">+{featured.xpReward} XP</span>
            <span aria-hidden="true">·</span>
            <span className="text-highlight">+{featured.coinReward} Coins</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{featured.participants.toLocaleString()} developers</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => joinChallenge(featured.id)}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Icon name="swords" className="w-4 h-4" />
          <span>{featured.joined ? 'Resume Arena' : featured.ctaLabel}</span>
        </button>
      </section>

      {/* Speedruns & Archive Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {others.map((chal) => (
          <article
            key={chal.id}
            className="hud-card hud-card-hover rounded-2xl border p-6 flex flex-col justify-between gap-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="font-semibold text-accent-amber">{chal.meta}</span>
                <span className="text-text-muted">{chal.difficulty}</span>
              </div>
              <h2 className="font-headline text-xl font-semibold text-text-primary mt-2">
                {chal.title}
              </h2>
              <p className="font-body text-sm text-text-secondary mt-1.5 leading-relaxed">
                {chal.description}
              </p>
              <div className="mt-4 flex items-center gap-2 font-mono text-xs text-text-muted tabular-nums">
                <span>+{chal.xpReward} XP</span>
                <span aria-hidden="true">·</span>
                <span>+{chal.coinReward} Coins</span>
                <span aria-hidden="true">·</span>
                <span>{chal.participants.toLocaleString()} entered</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => joinChallenge(chal.id)}
              className="w-full py-2.5 rounded-lg bg-ss-slate text-text-primary hover:bg-accent-gold hover:text-text-on-gold font-label text-sm font-semibold transition-colors cursor-pointer"
            >
              {chal.joined ? 'Open in IDE' : chal.ctaLabel}
            </button>
          </article>
        ))}
      </section>
    </div>
  );
};
