import React, { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';
import { MCQ_QUESTIONS } from '../data/seedData';

export const McqArenaPage: React.FC = () => {
  const { user, recordMcqReward, navigate, launchMentor } = useCodeVerse();
  const [index, setIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [completed, setCompleted] = useState(false);

  const current = MCQ_QUESTIONS[index];

  useEffect(() => {
    if (completed || locked) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [completed, locked, index]);

  const handleLock = () => {
    if (!selectedKey || locked) return;
    setLocked(true);
    if (selectedKey === current.correctKey) {
      setScore((s) => s + 1);
      setEarnedXp((x) => x + current.xp);
      setEarnedCoins((c) => c + current.coins);
    }
  };

  const handleNext = () => {
    if (index + 1 >= MCQ_QUESTIONS.length) {
      const finalXp = earnedXp;
      const finalCoins = earnedCoins;
      setCompleted(true);
      recordMcqReward(Math.max(finalXp, 25), Math.max(finalCoins, 20), score, MCQ_QUESTIONS.length);
      return;
    }
    setIndex((i) => i + 1);
    setSelectedKey(null);
    setLocked(false);
    setSecondsLeft(120);
  };

  const handleRestart = () => {
    setIndex(0);
    setSelectedKey(null);
    setLocked(false);
    setScore(0);
    setEarnedXp(0);
    setEarnedCoins(0);
    setSecondsLeft(120);
    setCompleted(false);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  if (completed) {
    return (
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        <section className="hud-glass rounded-2xl border border-accent-gold/70 p-8 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-accent-gold/20 text-accent-amber flex items-center justify-center">
            <Icon name="trophy" className="w-7 h-7" />
          </div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-amber">
            Sprint Complete
          </span>
          <h1 className="font-display text-3xl font-bold text-text-primary tabular-nums">
            {score} / {MCQ_QUESTIONS.length} Correct
          </h1>
          <p className="font-body text-sm text-text-secondary max-w-md">
            Your updated arena rating is{' '}
            <span className="font-mono text-accent-amber tabular-nums">{user.arenaRating}</span>.
            Rewards have been added to your wallet and leaderboard standings.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 py-3 px-6 rounded-xl bg-ss-dark-roast border hud-border font-mono text-sm">
            <div>
              <span className="block text-[11px] text-text-muted">XP EARNED</span>
              <span className="text-primary font-semibold tabular-nums">
                +{Math.max(earnedXp, 25)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-text-muted">COINS EARNED</span>
              <span className="text-highlight font-semibold tabular-nums">
                +{Math.max(earnedCoins, 20)}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold cursor-pointer"
            >
              <Icon name="rotate-ccw" className="w-4 h-4" />
              <span>Run Another Sprint</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('leaderboard')}
              className="px-5 py-2.5 rounded-lg bg-ss-charcoal border hud-border text-text-primary hover:border-primary/50 font-label text-sm font-semibold cursor-pointer"
            >
              View Leaderboard
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <section className="hud-glass rounded-2xl border p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-amber">
            Live Sprint · Question {index + 1} of {MCQ_QUESTIONS.length} · Rating {user.arenaRating}
          </span>
          <h1 className="font-headline text-2xl font-semibold text-text-primary mt-1">
            {current.topic}
          </h1>
        </div>
        <span className="px-4 py-1.5 rounded-lg bg-ss-dark-roast border border-accent-gold/70 font-mono text-sm font-semibold text-accent-amber tabular-nums">
          {mm}:{ss}
        </span>
      </section>

      <article className="hud-card rounded-2xl border p-6 lg:p-8 flex flex-col gap-6">
        <div className="h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
          <div
            className="h-full bg-accent-gold rounded-full transition-all duration-300"
            style={{ width: `${((index + 1) / MCQ_QUESTIONS.length) * 100}%` }}
          />
        </div>

        <pre className="rounded-xl bg-ss-dark-roast border hud-border p-5 font-mono text-[13px] leading-6 text-accent-cream overflow-x-auto">
          {current.code}
        </pre>

        <p className="font-body text-base text-text-primary font-medium">{current.prompt}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {current.options.map((opt) => {
            const isSelected = selectedKey === opt.key;
            const isCorrect = opt.key === current.correctKey;

            let styleClass =
              'bg-ss-dark-roast border hud-border text-text-secondary hover:border-accent-gold/70 hover:text-text-primary';
            if (!locked && isSelected) {
              styleClass = 'bg-accent-gold/10 border border-accent-gold text-accent-amber';
            } else if (locked && isCorrect) {
              styleClass = 'bg-success/10 border border-success text-success';
            } else if (locked && isSelected && !isCorrect) {
              styleClass = 'bg-error/10 border border-error text-error';
            }

            return (
              <button
                key={opt.key}
                type="button"
                disabled={locked}
                onClick={() => setSelectedKey(opt.key)}
                className={`p-4 rounded-xl text-left font-mono text-[13px] transition-colors ${
                  locked ? 'cursor-default' : 'cursor-pointer'
                } ${styleClass}`}
              >
                <span className="font-semibold mr-2">{opt.key})</span>
                <span>{opt.text}</span>
              </button>
            );
          })}
        </div>

        {locked && (
          <div className="rounded-xl bg-ss-dark-roast border hud-border p-4 text-sm">
            <p
              className={`font-title font-semibold mb-1 ${
                selectedKey === current.correctKey ? 'text-success' : 'text-error'
              }`}
            >
              {selectedKey === current.correctKey
                ? `Correct · +${current.xp} XP · +${current.coins} Coins`
                : `Not quite — Answer is ${current.correctKey}`}
            </p>
            <p className="text-text-secondary leading-relaxed">{current.explanation}</p>
            <button
              type="button"
              onClick={() => {
                if (!selectedKey) return;
                const isCorrect = selectedKey === current.correctKey;
                launchMentor({
                  prompt: isCorrect
                    ? `Explain why my answer (${selectedKey}) is correct for this question and reinforce the key idea.`
                    : `Explain why my answer (${selectedKey}) is incorrect for this question. Walk through why the correct answer (${current.correctKey}) is right.`,
                  mode: 'general',
                  action: 'mcq',
                  autoSend: true,
                  context: {
                    kind: 'mcq',
                    mcq: {
                      questionId: current.id,
                      topic: current.topic,
                      code: current.code,
                      prompt: current.prompt,
                      options: current.options,
                      selectedKey,
                      correctKey: current.correctKey,
                      explanation: current.explanation,
                      isCorrect,
                    },
                  },
                });
              }}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 text-primary font-label text-xs font-semibold cursor-pointer hover:bg-ss-charcoal/60"
            >
              <Icon name="sparkles" className="w-3.5 h-3.5" />
              {selectedKey === current.correctKey ? 'Explain with AI' : 'Explain my incorrect answer'}
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="font-mono text-xs text-text-muted tabular-nums">
            Score: {score} / {index + (locked ? 1 : 0)}
          </span>
          {!locked ? (
            <button
              type="button"
              disabled={!selectedKey}
              onClick={handleLock}
              className={`px-6 py-2.5 rounded-lg font-label text-sm font-semibold transition-colors ${
                selectedKey
                  ? 'bg-accent-gold text-text-on-gold hover:bg-accent-amber cursor-pointer'
                  : 'bg-ss-slate text-text-muted opacity-60 cursor-not-allowed'
              }`}
            >
              Lock Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold cursor-pointer"
            >
              {index + 1 >= MCQ_QUESTIONS.length ? 'Finish Sprint' : 'Next Question'}
            </button>
          )}
        </div>
      </article>
    </div>
  );
};
