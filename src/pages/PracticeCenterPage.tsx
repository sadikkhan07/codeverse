import React, { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { useCodeVerse } from '../context/CodeVerseContext';

export const PracticeCenterPage: React.FC = () => {
  const {
    problems,
    activeProblemId,
    openProblem,
    codeDrafts,
    updateCodeDraft,
    runProblemTests,
    submitProblemSolution,
    settings,
  } = useCodeVerse();

  const problem = problems.find((p) => p.id === activeProblemId) ?? problems[0];
  const [specTab, setSpecTab] = useState<'prompt' | 'hints' | 'submissions'>('prompt');
  const [elapsedSeconds, setElapsedSeconds] = useState(14 * 60 + 22);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [problem.id]);

  const mm = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const ss = String(elapsedSeconds % 60).padStart(2, '0');
  const code = codeDrafts[problem.id] ?? problem.starterCode;
  const lineCount = Math.max(code.split('\n').length, 16);
  const passingCount = problem.defaultTests.filter((t) => t.status === 'PASS').length;

  return (
    <div className="flex flex-col gap-5">
      {/* Problem Switcher Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {problems.map((p) => {
          const active = p.id === problem.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => openProblem(p.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-accent-gold text-text-on-gold border-accent-gold'
                  : 'bg-ss-charcoal/70 text-text-secondary hud-border hover:text-text-primary hover:border-primary/40'
              }`}
            >
              <span>{p.title}</span>
              {p.solved && (
                <Icon
                  name="check-circle-2"
                  className={`w-3.5 h-3.5 ${active ? 'text-text-on-gold' : 'text-success'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Problem Header Strip */}
      <section className="hud-glass rounded-2xl border px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-text-muted">
            <span className="font-semibold text-accent-amber">{problem.stack}</span>
            <span aria-hidden="true">·</span>
            <span className="text-text-secondary font-semibold">{problem.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{mm}:{ss} elapsed</span>
          </div>
          <h1 className="font-headline text-2xl font-semibold text-text-primary">{problem.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="px-3 py-1.5 rounded-lg bg-ss-dark-roast border hud-border font-mono text-xs font-semibold text-accent-amber tabular-nums">
            +{problem.xpReward} XP · +{problem.coinReward} Coins
          </span>
          <button
            type="button"
            onClick={() => runProblemTests(problem.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ss-charcoal text-text-primary border border-outline hover:bg-ss-slate font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Icon name="play" className="w-4 h-4 text-accent-amber" strokeWidth={2} />
            <span>Run Tests</span>
          </button>
          <button
            type="button"
            onClick={() => submitProblemSolution(problem.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent-gold text-text-on-gold hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Icon name="check-circle-2" className="w-4 h-4" strokeWidth={2} />
            <span>{problem.solved ? 'Resubmit Solution' : 'Submit Solution'}</span>
          </button>
        </div>
      </section>

      {/* Split Pane Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Spec Pane */}
        <article className="lg:col-span-5 hud-card rounded-2xl border flex flex-col overflow-hidden min-h-[460px]">
          <div className="px-4 py-2.5 border-b hud-border bg-ss-dark-roast/90 flex items-center gap-1.5">
            {(
              [
                { id: 'prompt', label: 'Prompt' },
                { id: 'hints', label: `Hints (${problem.hints.length})` },
                { id: 'submissions', label: `Submissions (${problem.submissions.length})` },
              ] as const
            ).map((tab) => {
              const active = specTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSpecTab(tab.id)}
                  className={`px-3 py-1 rounded-md font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-ss-charcoal border border-outline text-accent-amber'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {specTab === 'prompt' && (
            <div className="p-6 flex flex-col gap-5 text-sm text-text-secondary flex-1">
              <p className="leading-relaxed">{problem.prompt}</p>

              <div className="flex flex-col gap-2">
                <h2 className="font-title text-sm font-semibold text-text-primary">Requirements</h2>
                <ul className="list-disc pl-5 flex flex-col gap-1.5 text-[13px] leading-relaxed">
                  {problem.requirements.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-ss-dark-roast border hud-border p-4 flex flex-col gap-1 font-mono text-xs leading-6">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-1">
                  Example Trace
                </span>
                {problem.exampleTrace.map((line, idx) => (
                  <span key={line} className={idx === 0 ? 'text-text-primary' : 'text-accent-amber'}>
                    {line}
                  </span>
                ))}
              </div>
            </div>
          )}

          {specTab === 'hints' && (
            <div className="p-6 flex flex-col gap-3 flex-1">
              {problem.hints.map((h) => (
                <div key={h.title} className="rounded-xl bg-ss-dark-roast border hud-border p-4">
                  <p className="font-title text-sm font-semibold text-accent-amber mb-1">
                    {h.title}
                  </p>
                  <p className="text-[13px] text-text-secondary leading-relaxed">{h.body}</p>
                </div>
              ))}
            </div>
          )}

          {specTab === 'submissions' && (
            <div className="p-6 flex flex-col gap-3 flex-1">
              {problem.submissions.length === 0 ? (
                <div className="rounded-xl bg-ss-dark-roast border hud-border p-6 text-center text-sm text-text-muted">
                  No submissions yet. Run your tests and submit when ready.
                </div>
              ) : (
                problem.submissions.map((sub, i) => (
                  <div
                    key={sub.id}
                    className="rounded-xl bg-ss-dark-roast border hud-border p-4 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-text-primary">
                        Attempt #{problem.submissions.length - i}
                      </p>
                      <p className="font-mono text-[11px] text-text-muted">
                        {sub.timestamp} · {sub.runtime}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        sub.status === 'ACCEPTED' ? 'text-success' : 'text-accent-amber'
                      }`}
                    >
                      {sub.passed}/{sub.total} {sub.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </article>

        {/* Right Code Editor + Test Runner */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <article className="rounded-2xl bg-ss-dark-roast border hud-border flex flex-col overflow-hidden flex-1 min-h-[360px]">
            <div className="px-4 py-2.5 border-b hud-border bg-ss-charcoal flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Icon name="file-code-2" className="w-4 h-4 text-accent-amber shrink-0" />
                <span className="font-mono text-xs font-medium text-text-primary truncate">
                  {problem.fileName}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] text-text-muted shrink-0">
                <span>{settings.vimKeybindings ? 'Vim mode' : 'Standard mode'}</span>
                <span aria-hidden="true">·</span>
                <span className="text-text-secondary">{problem.languageLabel}</span>
              </div>
            </div>

            <div className="flex flex-1 overflow-auto">
              <div
                aria-hidden="true"
                className="py-4 px-3 bg-ss-dark-roast border-r hud-border/50 text-right font-mono text-[13px] leading-6 text-text-muted select-none tabular-nums shrink-0"
              >
                {Array.from({ length: lineCount }, (_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>
              <textarea
                aria-label="Code editor"
                value={code}
                onChange={(e) => updateCodeDraft(problem.id, e.target.value)}
                spellCheck={false}
                className={`flex-1 w-full min-h-[320px] p-4 bg-transparent text-accent-cream font-mono text-[13px] leading-6 resize-none focus:outline-none ${
                  settings.fontLigatures ? 'font-ligatures-on' : 'font-ligatures-off'
                }`}
              />
            </div>
          </article>

          {/* Test Runner Console */}
          <article className="hud-card rounded-2xl border p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b hud-border pb-2.5">
              <div className="flex items-center gap-2">
                <Icon name="terminal" className="w-4 h-4 text-accent-amber" />
                <span className="font-title text-sm font-semibold text-text-primary">
                  Test Runner
                </span>
              </div>
              <span
                className={`font-mono text-xs font-semibold tabular-nums ${
                  passingCount === problem.defaultTests.length ? 'text-success' : 'text-accent-amber'
                }`}
              >
                {passingCount}/{problem.defaultTests.length} cases passing
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
              {problem.defaultTests.map((tc) => (
                <div
                  key={tc.id}
                  className="rounded-xl bg-ss-dark-roast border hud-border p-3 flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-text-secondary truncate">{tc.name}</span>
                    <span
                      className={`font-semibold shrink-0 ${
                        tc.status === 'PASS'
                          ? 'text-success'
                          : tc.status === 'FAIL'
                            ? 'text-error'
                            : 'text-accent-amber'
                      }`}
                    >
                      {tc.status}
                    </span>
                  </div>
                  <span className="text-[11px] text-text-muted">{tc.detail}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
};
