import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from './Icon';
import { useCodeVerse } from '../context/CodeVerseContext';
import { getLessonContent, getLessonStatus, getModuleForLesson, getTechnologyLabel, getTechnologyLogo } from '../data/courseContent';
import type { CatalogCourse } from '../types/codeverse';

function clamp(n: number, min: number, max: number) { return Math.max(min, Math.min(max, n)); }

export const CourseLessonView: React.FC<{ course: CatalogCourse; onClose: () => void; getContent?: (lesson: number) => any; onEnroll?: () => void; onAdvance?: () => void }> = ({ course, onClose, getContent, onEnroll, onAdvance }) => {
  const { enrollOrAdvanceCatalogCourse, launchMentor } = useCodeVerse();
  // allow overrides
  const enrollFn = onEnroll || (() => enrollOrAdvanceCatalogCourse(course.id));
  const advanceFn = onAdvance || (() => enrollOrAdvanceCatalogCourse(course.id));
  const [activeLesson, setActiveLesson] = useState(1);
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});
  const [practiceDone, setPracticeDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveLesson(clamp(course.lessonsCompleted + 1, 1, course.lessonsTotal));
  }, [course.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const lessonKey = (lesson: number) => `${course.id}::${lesson}`;

  const canMarkComplete = (lesson: number) => {
    if (!course.enrolled) return false;
    if (lesson !== course.lessonsCompleted + 1) return false;
    const k = lessonKey(lesson);
    const quizOk = !!quizSubmitted[k];
    const practiceOk = !!practiceDone[k];
    return quizOk && practiceOk;
  };

  const markComplete = () => {
    if (canMarkComplete(activeLesson)) advanceFn();
  };

  const goPrev = () => setActiveLesson((l) => Math.max(1, l - 1));
  const goNext = () => setActiveLesson((l) => Math.min(course.lessonsTotal, l + 1));

  const content = getLessonContent(course, activeLesson);
  const pct = course.lessonsTotal > 0 ? Math.round((course.lessonsCompleted / course.lessonsTotal) * 100) : 0;
  const status = getLessonStatus(activeLesson, course.lessonsCompleted, course.lessonsTotal);
  const k = lessonKey(activeLesson);
  const quizDone = !!quizSubmitted[k];
  const quizScore = content.quiz.reduce((acc, q) => acc + ((quizChoice[`${k}::${q.id}`] ?? -1) === q.answerIndex ? 1 : 0), 0);
  const canComplete = canMarkComplete(activeLesson);

  const buildLessonContext = (onlyQuestion?: { q: any; selected: number }) => {
    const quizList = onlyQuestion
      ? [onlyQuestion]
      : quizDone
        ? content.quiz.map((q: any) => ({ q, selected: quizChoice[`${k}::${q.id}`] ?? -1 }))
        : [];
    const submittedQuiz = quizList
      .filter((entry: { q: any; selected: number }) => entry.selected >= 0)
      .map((entry: { q: any; selected: number }) => ({
        question: entry.q.question,
        options: entry.q.options,
        selectedIndex: entry.selected,
        answerIndex: entry.q.answerIndex,
        explanation: entry.q.explanation,
      }));
    return {
      courseId: course.id,
      courseTitle: course.title,
      technology: getTechnologyLabel(course),
      lessonNumber: activeLesson,
      lessonTitle: content.lessonTitle,
      lessonDescription: content.lessonDescription,
      difficulty: getModuleForLesson(activeLesson, course.lessonsTotal),
      summary: content.summary,
      syntax: content.syntax,
      submittedQuiz: submittedQuiz.length > 0 ? submittedQuiz : undefined,
    };
  };

  const askAiAboutLesson = () => {
    launchMentor({
      prompt: `Help me understand "${content.lessonTitle}" from the ${course.title} course (${getTechnologyLabel(course)}). Explain the key idea in simple terms with one practical example.`,
      mode: "general",
      action: "lesson",
      context: { kind: "lesson", lesson: buildLessonContext() },
    });
  };

  const askAiAboutQuestion = (q: any, selected: number) => {
    launchMentor({
      prompt: `Explain why my answer to this quiz question is not correct. Walk through the right answer step by step.\n\nQuestion: ${q.question}`,
      mode: "general",
      action: "lesson",
      autoSend: true,
      context: { kind: "lesson", lesson: buildLessonContext({ q, selected }) },
    });
  };

  const modules = [
    { name: 'Module 1 · Foundations', range: [1, Math.ceil(course.lessonsTotal * 0.25)] as const },
    { name: 'Module 2 · Core Concepts', range: [Math.ceil(course.lessonsTotal * 0.25) + 1, Math.ceil(course.lessonsTotal * 0.5)] as const },
    { name: 'Module 3 · Applied Practice', range: [Math.ceil(course.lessonsTotal * 0.5) + 1, Math.ceil(course.lessonsTotal * 0.75)] as const },
    { name: 'Module 4 · Advanced Patterns', range: [Math.ceil(course.lessonsTotal * 0.75) + 1, course.lessonsTotal] as const },
  ].filter((m) => m.range[0] <= m.range[1]);

  return (
    <section className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)] gap-4 items-start">
      {/* Sidebar */}
      <aside className="hud-card rounded-2xl border p-4 xl:sticky xl:top-4">
        <button type="button" onClick={onClose} className="inline-flex items-center gap-2 font-label text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors cursor-pointer mb-4">
          <Icon name="arrow-left" className="w-4 h-4" /><span>Back to course catalog</span>
        </button>
        <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">COURSE CURRICULUM</p>
        <div className="mt-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl border hud-border bg-ss-dark-roast/60 flex items-center justify-center text-primary shrink-0">
            <Icon name={getTechnologyLogo(course)} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-headline text-lg font-semibold text-text-primary truncate">{course.title}</h2>
            <p className="font-body text-xs text-text-muted mt-0.5">{getTechnologyLabel(course)} • {course.lessonsCompleted}/{course.lessonsTotal} lessons completed</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
          <div className="h-full rounded-full bg-amber-500 transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>

        <div className="mt-4 space-y-4 max-h-[65vh] overflow-y-auto pr-1">
          {modules.map((mod) => {
            const lessons = Array.from({ length: mod.range[1] - mod.range[0] + 1 }, (_, i) => mod.range[0] + i);
            return (
              <div key={mod.name}>
                <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider mb-2">{mod.name.toUpperCase()}</p>
                <div className="space-y-1">
                  {lessons.map((n) => {
                    const st = getLessonStatus(n, course.lessonsCompleted, course.lessonsTotal);
                    const active = n === activeLesson;
                    return (
                      <button key={n} type="button" disabled={st.locked} onClick={() => !st.locked && setActiveLesson(n)}
                        className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors flex items-center gap-2 ${active ? 'border-amber-400 bg-amber-500/10' : 'border-transparent hover:bg-ss-charcoal/50 hover:border-amber-400/30'} ${st.locked ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}`}>
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${st.done ? 'bg-success/15 border-success/40 text-success' : active ? 'border-amber-400 text-primary' : 'border-ss-border text-text-muted'}`}>
                          {st.done ? <Icon name="check" className="w-3 h-3" /> : <span className="font-mono text-[10px]">{n}</span>}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block font-label text-[11px] font-semibold truncate ${active ? 'text-text-primary' : 'text-text-secondary'}`}>Lesson {n}: {getLessonContent(course, n).lessonTitle}</span>
                          {(() => { const d = getModuleForLesson(n, course.lessonsTotal); return <span className={`inline-block font-mono text-[9px] px-1.5 py-0.5 rounded border mt-0.5 ${d === 'Beginner' ? 'text-success/90 border-success/25 bg-success/5' : d === 'Intermediate' ? 'text-amber-300/90 border-amber-400/25 bg-amber-500/5' : 'text-rose-300/90 border-rose-400/25 bg-rose-500/5'}`}>{d}</span>; })()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main lesson */}
      <div className="min-w-0 space-y-4">
        <article className="hud-card rounded-2xl border p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl border hud-border bg-ss-dark-roast/60 flex items-center justify-center text-primary shrink-0">
                  <Icon name={getTechnologyLogo(course)} className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">{getTechnologyLabel(course)} COURSE</p>
                  <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-text-primary mt-0.5">{course.title}</h1>
                </div>
              </div>
              <p className="font-body text-sm md:text-[15px] text-text-secondary mt-3 max-w-3xl leading-relaxed">{course.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-mono text-text-muted">
                <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">{content.moduleName}</span>
                <span className={`px-2 py-1 rounded-md border ${getModuleForLesson(activeLesson, course.lessonsTotal) === 'Beginner' ? 'text-success border-success/30 bg-success/10' : getModuleForLesson(activeLesson, course.lessonsTotal) === 'Intermediate' ? 'text-amber-300 border-amber-400/30 bg-amber-500/10' : 'text-rose-300 border-rose-400/30 bg-rose-500/10'}`}>{getModuleForLesson(activeLesson, course.lessonsTotal)}</span>
                <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">Lesson {activeLesson} of {course.lessonsTotal}</span>
                <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">~{content.estimatedMinutes} min read</span>
                <span className={`px-2 py-1 rounded-md border ${status.done ? 'bg-success/10 border-success/30 text-success' : status.current ? 'bg-amber-500/10 border-amber-400/30 text-amber-300' : 'bg-ss-dark-roast border hud-border text-text-muted'}`}>{status.done ? 'Completed' : status.current ? 'Current lesson' : 'Locked until previous completed'}</span>
              </div>
              <h2 className="font-headline text-xl md:text-2xl font-semibold text-text-primary mt-5">{content.lessonTitle}</h2>
              <p className="font-body text-sm text-text-secondary mt-1 max-w-3xl leading-relaxed">{content.lessonDescription}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button type="button" onClick={askAiAboutLesson} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-400/40 bg-amber-500/10 text-primary font-label text-xs font-semibold cursor-pointer hover:bg-ss-charcoal/60 whitespace-nowrap">
                <Icon name="sparkles" className="w-3.5 h-3.5" /> Ask AI
              </button>
              <button type="button" onClick={goPrev} disabled={activeLesson <= 1} className="px-3 py-2 rounded-lg border hud-border bg-ss-dark-roast/70 text-text-secondary font-label text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:text-text-primary cursor-pointer">Previous</button>
              <button type="button" onClick={goNext} disabled={activeLesson >= course.lessonsTotal} className="px-3 py-2 rounded-lg border hud-border bg-ss-dark-roast/70 text-text-secondary font-label text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:text-text-primary cursor-pointer">Next</button>
            </div>
          </div>
        </article>

        <article className="hud-card rounded-2xl border p-5 md:p-7 space-y-8">
          <section>
            <h2 className="font-headline text-xl font-semibold text-text-primary">Introduction</h2>
            <p className="font-body text-sm md:text-[15px] text-text-secondary leading-7 mt-3 max-w-4xl">{content.introduction}</p>
          </section>

          <section>
            <h2 className="font-headline text-xl font-semibold text-text-primary">Theory</h2>
            <div className="mt-3 space-y-3 max-w-4xl">
              {content.theory.map((p, i) => <p key={i} className="font-body text-sm md:text-[15px] text-text-secondary leading-7">{p}</p>)}
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {content.terminology.map((term) => (
                <div key={term.term} className="rounded-xl border hud-border bg-ss-dark-roast/35 p-3">
                  <p className="font-label text-sm font-semibold text-text-primary">{term.term}</p>
                  <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">{term.def}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-headline text-xl font-semibold text-text-primary">Syntax</h2>
            <p className="font-body text-sm text-text-secondary mt-2">Use this as the base pattern when writing {content.lessonTitle.toLowerCase()} in {getTechnologyLabel(course)}.</p>
            <pre className="mt-3 rounded-xl border hud-border bg-[#12100f] p-4 overflow-x-auto"><code className="font-mono text-[12px] leading-6 text-[#f8fafc] whitespace-pre">{content.syntax}</code></pre>
            <ul className="mt-3 space-y-2 max-w-4xl">
              {content.syntaxNotes.map((n, i) => <li key={i} className="font-body text-sm text-text-secondary flex gap-2"><span className="text-primary">•</span><span>{n}</span></li>)}
            </ul>
          </section>

          <section>
            <h2 className="font-headline text-xl font-semibold text-text-primary">Examples</h2>
            <div className="mt-4 space-y-5">
              {content.examples.map((ex, i) => (
                <div key={i} className="rounded-xl border hud-border bg-ss-charcoal/20 p-4 md:p-5">
                  <p className="font-label text-sm font-semibold text-text-primary">{ex.title}</p>
                  <pre className="mt-3 rounded-lg border hud-border bg-[#12100f] p-4 overflow-x-auto"><code className="font-mono text-[12px] leading-6 text-[#f8fafc] whitespace-pre">{ex.code}</code></pre>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div><p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">EXPLANATION</p><p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">{ex.explanation}</p></div>
                    <div><p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">EXPECTED OUTPUT</p><pre className="font-mono text-xs text-highlight mt-1 whitespace-pre-wrap">{ex.output}</pre></div>
                    <div><p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">WHY IT WORKS</p><p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">{ex.why}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-headline text-xl font-semibold text-text-primary">Step-by-Step Tutorial</h2>
            <ol className="mt-3 space-y-3 max-w-4xl">
              {content.tutorial.map((step, i) => (
                <li key={i} className="rounded-xl border hud-border bg-ss-dark-roast/25 p-3 md:p-4 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full border border-amber-400/40 bg-amber-500/10 text-primary font-mono text-[11px] flex items-center justify-center shrink-0">{i + 1}</span>
                  <p className="font-body text-sm md:text-[15px] text-text-secondary leading-7">{step.replace(/^\d+\.\s*/, '')}</p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="font-headline text-xl font-semibold text-text-primary">Visual Explanation</h2>
            <div className="mt-3 rounded-xl border hud-border bg-ss-dark-roast/30 p-4 md:p-5">
              <p className="font-label text-sm font-semibold text-text-primary">{content.visual.title}</p>
              <div className="mt-4 flex flex-col md:flex-row md:items-stretch gap-2">
                {content.visual.steps.map((step, i) => (
                  <React.Fragment key={i}>
                    <div className="flex-1 rounded-lg border border-amber-400/25 bg-amber-500/5 px-3 py-3">
                      <p className="font-mono text-[10px] text-primary mb-1">STEP {i + 1}</p>
                      <p className="font-body text-sm text-text-secondary leading-relaxed">{step}</p>
                    </div>
                    {i < content.visual.steps.length - 1 ? <div className="hidden md:flex items-center text-primary font-mono">→</div> : null}
                  </React.Fragment>
                ))}
              </div>
              <p className="font-body text-sm text-text-muted mt-3">{content.visual.note}</p>
            </div>
          </section>

          <section>
            <h2 className="font-headline text-xl font-semibold text-text-primary">Real-world Applications</h2>
            <ul className="mt-3 space-y-2 max-w-4xl">
              {content.realWorld.map((r, i) => <li key={i} className="font-body text-sm text-text-secondary flex gap-2"><span className="text-primary">•</span><span>{r}</span></li>)}
            </ul>
          </section>

          <section>
            <h2 className="font-headline text-xl font-semibold text-text-primary">Common Mistakes</h2>
            <div className="mt-3 space-y-3">
              {content.commonMistakes.map((m, i) => (
                <div key={i} className="rounded-xl border border-rose-400/20 bg-rose-500/5 p-4">
                  <p className="font-label text-sm font-semibold text-text-primary">{m.mistake}</p>
                  <p className="font-body text-sm text-text-secondary mt-1"><span className="text-rose-300 font-semibold">Why it happens:</span> {m.why}</p>
                  <p className="font-body text-sm text-text-secondary mt-1"><span className="text-success font-semibold">Fix:</span> {m.fix}</p>
                </div>
              ))}
            </div>
          </section>
        </article>

        <article className="hud-card rounded-2xl border p-5 md:p-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">PRACTICE SET</p>
              <h2 className="font-headline text-xl font-semibold text-text-primary mt-1">Apply {content.lessonTitle}</h2>
              <p className="font-body text-sm text-text-secondary mt-1">Solve topic-specific exercises. Mark an exercise as practiced after attempting it. (Code execution is not wired to a runner in this project; use the Practice Center for runnable challenges.)</p>
            </div>
            <button type="button" onClick={() => setPracticeDone((p) => ({ ...p, [k]: !p[k] }))} className={`px-3 py-2 rounded-lg border font-label text-xs font-semibold cursor-pointer ${practiceDone[k] ? 'bg-success/10 border-success/35 text-success' : 'bg-ss-dark-roast border hud-border text-text-secondary hover:text-text-primary'}`}>
              {practiceDone[k] ? 'Practice marked as done' : 'Mark practice as attempted'}
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {content.exercises.map((ex, idx) => {
              const exKey = `${k}::ex::${idx}`;
              return (
                <div key={exKey} className="rounded-xl border hud-border bg-ss-charcoal/15 p-4 md:p-5">
                  <div className="flex flex-wrap items-center gap-2 justify-between">
                    <p className="font-label text-sm font-semibold text-text-primary">{ex.title}</p>
                    <span className={`px-2 py-0.5 rounded-md border font-mono text-[10px] ${ex.difficulty === 'Easy' ? 'text-success border-success/30 bg-success/10' : ex.difficulty === 'Medium' ? 'text-amber-300 border-amber-400/30 bg-amber-500/10' : 'text-rose-300 border-rose-400/30 bg-rose-500/10'}`}>{ex.difficulty}</span>
                  </div>
                  <p className="font-body text-sm text-text-secondary mt-2 leading-relaxed">{ex.problem}</p>
                  <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">REQUIREMENTS</p>
                        <ul className="mt-1 space-y-1">{ex.requirements.map((r, i) => <li key={i} className="font-body text-sm text-text-secondary flex gap-2"><span className="text-primary">•</span><span>{r}</span></li>)}</ul>
                      </div>
                      {ex.exampleInput ? <div><p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">EXAMPLE INPUT</p><pre className="mt-1 font-mono text-xs text-text-secondary whitespace-pre-wrap">{ex.exampleInput}</pre></div> : null}
                      <div><p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">EXPECTED OUTPUT</p><pre className="mt-1 font-mono text-xs text-highlight whitespace-pre-wrap">{ex.expectedOutput}</pre></div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => setShowHints((s) => ({ ...s, [exKey]: !s[exKey] }))} className="px-3 py-1.5 rounded-lg border hud-border bg-ss-dark-roast/60 font-label text-xs text-text-secondary hover:text-text-primary cursor-pointer">{showHints[exKey] ? 'Hide hints' : 'Show hints'}</button>
                        <button type="button" onClick={() => setShowSolution((s) => ({ ...s, [exKey]: !s[exKey] }))} className="px-3 py-1.5 rounded-lg border hud-border bg-ss-dark-roast/60 font-label text-xs text-text-secondary hover:text-text-primary cursor-pointer">{showSolution[exKey] ? 'Hide solution' : 'Show solution'}</button>
                      </div>
                      {showHints[exKey] ? <ul className="space-y-1">{ex.hints.map((h, i) => <li key={i} className="font-body text-sm text-amber-200/90">Hint {i + 1}: {h}</li>)}</ul> : null}
                      {showSolution[exKey] ? <div className="rounded-lg border border-success/25 bg-success/5 p-3"><p className="font-mono text-[10px] text-success tracking-wider mb-1">SOLUTION EXPLANATION</p><p className="font-body text-sm text-text-secondary leading-relaxed">{ex.explanation}</p></div> : null}
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">CODE WORKSPACE (PRACTICE)</p>
                        <button type="button" onClick={() => setAnswers((a) => ({ ...a, [exKey]: ex.starterCode }))} className="font-label text-[11px] text-text-muted hover:text-text-primary cursor-pointer">Reset code</button>
                      </div>
                      <textarea value={answers[exKey] ?? ex.starterCode} onChange={(e) => setAnswers((a) => ({ ...a, [exKey]: e.target.value }))} spellCheck={false}
                        className="w-full min-h-[180px] rounded-lg border hud-border bg-[#12100f] p-3 font-mono text-[12px] leading-6 text-[#f8fafc] outline-none focus:border-amber-400/50 resize-y" />
                      <div className="mt-2 flex items-center gap-2">
                        <button type="button" disabled className="px-3 py-1.5 rounded-lg bg-ss-dark-roast border hud-border font-label text-xs text-text-muted cursor-not-allowed">Run (no runner configured)</button>
                        <button type="button" onClick={() => setPracticeDone((p) => ({ ...p, [k]: true }))} className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-xs font-semibold cursor-pointer hover:bg-accent-amber">Save attempt</button>
                      </div>
                      {showSolution[exKey] ? <pre className="mt-3 rounded-lg border border-success/25 bg-[#12100f] p-3 overflow-x-auto"><code className="font-mono text-[12px] leading-6 text-[#d1fae5] whitespace-pre">{ex.solution}</code></pre> : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="hud-card rounded-2xl border p-5 md:p-7">
          <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">LESSON KNOWLEDGE CHECK</p>
          <h2 className="font-headline text-xl font-semibold text-text-primary mt-1">Check your understanding</h2>
          <p className="font-body text-sm text-text-secondary mt-1">Answer the questions below. You can submit to see explanations. Completing this check (and marking practice attempted) unlocks lesson completion.</p>

          <div className="mt-5 space-y-4">
            {content.quiz.map((q, idx) => {
              const qKey = `${k}::${q.id}`;
              const selected = quizChoice[qKey];
              const submitted = !!quizSubmitted[k];
              const correct = selected === q.answerIndex;
              return (
                <div key={q.id} className="rounded-xl border hud-border bg-ss-charcoal/15 p-4">
                  <p className="font-label text-sm font-semibold text-text-primary">{idx + 1}. {q.question}</p>
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, oi) => {
                      const isSel = selected === oi;
                      const isCorrect = oi === q.answerIndex;
                      const show = submitted;
                      return (
                        <label key={oi} className={`flex items-start gap-3 rounded-lg border px-3 py-2 cursor-pointer ${show && isCorrect ? 'border-success/40 bg-success/10' : show && isSel && !isCorrect ? 'border-rose-400/40 bg-rose-500/10' : isSel ? 'border-amber-400/40 bg-amber-500/10' : 'border-transparent hover:bg-ss-dark-roast/40'}`}>
                          <input type="radio" name={qKey} checked={isSel} onChange={() => setQuizChoice((s) => ({ ...s, [qKey]: oi }))} className="mt-1" />
                          <span className="font-body text-sm text-text-secondary">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                  {submitted ? <p className={`mt-3 font-body text-sm ${correct ? 'text-success' : 'text-rose-300'}`}>{correct ? 'Correct.' : 'Not quite.'} <span className="text-text-secondary">{q.explanation}</span></p> : null}
                  {submitted && !correct && selected !== undefined ? (
                    <button type="button" onClick={() => askAiAboutQuestion(q, selected)} className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 text-primary font-label text-xs font-semibold cursor-pointer hover:bg-ss-charcoal/60">
                      <Icon name="sparkles" className="w-3.5 h-3.5" /> Ask AI to explain my answer
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setQuizSubmitted((s) => ({ ...s, [k]: true }))} className="px-4 py-2 rounded-lg bg-ss-dark-roast border border-amber-400/40 text-primary font-label text-sm font-semibold cursor-pointer hover:bg-ss-charcoal/60">Submit answers</button>
            {quizDone ? <span className="font-mono text-xs text-text-muted">Score: {quizScore}/{content.quiz.length}</span> : <span className="font-mono text-xs text-text-muted">Submit to view explanations.</span>}
          </div>
        </article>

        <article className="hud-card rounded-2xl border p-5 md:p-7">
          <h2 className="font-headline text-xl font-semibold text-text-primary">Lesson Summary</h2>
          <ul className="mt-3 space-y-2 max-w-4xl">
            {content.summary.map((s, i) => <li key={i} className="font-body text-sm text-text-secondary flex gap-2"><span className="text-primary">•</span><span>{s}</span></li>)}
          </ul>

          <div className="mt-6 rounded-xl border hud-border bg-ss-dark-roast/30 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="font-label text-sm font-semibold text-text-primary">Lesson completion</p>
              <p className="font-body text-sm text-text-secondary mt-1">
                {!course.enrolled ? 'Enroll in this course to track and complete lessons.' : status.done ? 'This lesson is completed. You can review it anytime.' : canComplete ? 'You met the requirements. You can mark this lesson complete.' : 'To complete: enroll, attempt the practice set, and submit the knowledge check (then mark complete).'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={goPrev} disabled={activeLesson <= 1} className="px-3 py-2 rounded-lg border hud-border bg-ss-dark-roast/70 text-text-secondary font-label text-xs font-semibold disabled:opacity-40 cursor-pointer">Previous Lesson</button>
              {!course.enrolled ? (
                <button type="button" onClick={enrollFn} className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-sm font-semibold cursor-pointer hover:bg-accent-amber">Enroll to Start</button>
              ) : (
                <button type="button" onClick={markComplete} disabled={!canComplete} className={`px-4 py-2 rounded-lg font-label text-sm font-semibold ${canComplete ? 'bg-amber-500 text-amber-950 hover:bg-amber-400 cursor-pointer' : 'bg-ss-dark-roast border hud-border text-text-muted cursor-not-allowed'}`}>
                  {status.done ? 'Lesson Completed' : 'Mark as Complete'}
                </button>
              )}
              <button type="button" onClick={goNext} disabled={activeLesson >= course.lessonsTotal} className="px-3 py-2 rounded-lg border hud-border bg-ss-dark-roast/70 text-text-secondary font-label text-xs font-semibold disabled:opacity-40 cursor-pointer">Next Lesson</button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};
