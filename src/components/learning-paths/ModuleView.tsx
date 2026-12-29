import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from '../Icon';
import { useCodeVerse } from '../../context/CodeVerseContext';
import { getLessonContent } from '../../data/courseContent';
import {
  PATH_REWARDS,
  getLessonDifficultyLabel,
  getModuleAssessment,
  getModuleLessons,
  getPathProgress,
  isModuleComplete,
  isModuleLessonsComplete,
} from '../../data/learningPaths';
import type { LearningPathDef, LearningPathModuleDef } from '../../types/codeverse';

interface ModuleViewProps {
  path: LearningPathDef;
  module: LearningPathModuleDef;
  moduleIndex: number;
  initialLessonKey?: string | null;
  initialAssessment?: boolean;
  onBackToPath: () => void;
}

export const ModuleView: React.FC<ModuleViewProps> = ({
  path,
  module,
  moduleIndex,
  initialLessonKey,
  initialAssessment = false,
  onBackToPath,
}) => {
  const {
    catalogCourses,
    learningPathProgress,
    completeLearningPathLesson,
    completeLearningPathModule,
    pushToast,
  } = useCodeVerse();

  const course = useMemo(
    () => catalogCourses.find((c) => c.id === module.courseId) ?? null,
    [catalogCourses, module.courseId]
  );

  const progress = getPathProgress(learningPathProgress, path.id);
  const moduleDone = isModuleComplete(progress, module.id);
  const lessonsDoneFlag = isModuleLessonsComplete(module, progress);

  const lessons = useMemo(
    () => (course ? getModuleLessons(course, module, progress) : []),
    [course, module, progress]
  );

  const [activeKey, setActiveKey] = useState<string>(() => {
    if (initialLessonKey && lessons.some((l) => l.key === initialLessonKey)) return initialLessonKey;
    return lessons.find((l) => l.current)?.key ?? lessons[0]?.key ?? '';
  });
  const [showAssessment, setShowAssessment] = useState<boolean>(initialAssessment);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  const [practiceDone, setPracticeDone] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  const [assessmentChoice, setAssessmentChoice] = useState<Record<string, number>>({});
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);
  const [assessmentScore, setAssessmentScore] = useState<number | null>(null);
  const [miniChecks, setMiniChecks] = useState<Record<number, boolean>>({});
  const [miniDone, setMiniDone] = useState(false);

  // Reset view-local state when the module changes.
  useEffect(() => {
    if (initialLessonKey && lessons.some((l) => l.key === initialLessonKey)) {
      setActiveKey(initialLessonKey);
    } else {
      setActiveKey(lessons.find((l) => l.current)?.key ?? lessons[0]?.key ?? '');
    }
    setShowAssessment(initialAssessment);
    setAssessmentChoice({});
    setAssessmentSubmitted(false);
    setAssessmentScore(null);
    setMiniChecks({});
    setMiniDone(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module.id]);

  const assessmentQuestions = useMemo(
    () => (course ? getModuleAssessment(course, module) : []),
    [course, module]
  );

  const miniProject = useMemo(() => {
    if (!course) return null;
    const lastLesson = module.lessonNumbers[module.lessonNumbers.length - 1];
    const content = getLessonContent(course, lastLesson);
    const task = content.exercises[2] ?? content.exercises[content.exercises.length - 1];
    if (!task) return null;
    return {
      title: `${module.title} Mini Project`,
      brief: task.problem,
      requirements: task.requirements,
      expectedOutput: task.expectedOutput,
      hints: task.hints,
      solution: task.solution,
    };
  }, [course, module]);

  if (!course) {
    return (
      <div className="hud-card rounded-2xl border p-6">
        <p className="font-body text-sm text-text-secondary">
          The catalog course linked to this module ({module.courseId}) was not found.
        </p>
        <button
          type="button"
          onClick={onBackToPath}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-sm font-semibold cursor-pointer hover:bg-accent-amber"
        >
          <Icon name="arrow-left" className="w-4 h-4" /> Back to roadmap
        </button>
      </div>
    );
  }

  const activeLesson = lessons.find((l) => l.key === activeKey) ?? lessons[0];
  const activeNumber = activeLesson?.lessonNumber ?? module.lessonNumbers[0];
  const content = getLessonContent(course, activeNumber);
  const difficulty = getLessonDifficultyLabel(course, activeNumber);
  const k = activeLesson?.key ?? '';

  const lessonDone = !!activeLesson?.done;
  const lessonLocked = !!activeLesson?.locked;
  const practiceOk = !!practiceDone[k];
  const quizOk = !!quizSubmitted[k];
  const canComplete = !lessonDone && !lessonLocked && practiceOk && quizOk;
  const quizScore = content.quiz.reduce(
    (acc, q) => acc + ((quizChoice[`${k}::${q.id}`] ?? -1) === q.answerIndex ? 1 : 0),
    0
  );

  const moduleCompletedCount = lessons.filter((l) => l.done).length;
  const modulePct =
    module.lessonNumbers.length > 0
      ? Math.round((moduleCompletedCount / module.lessonNumbers.length) * 100)
      : 0;

  const passThreshold = Math.max(1, Math.ceil(assessmentQuestions.length * 0.6));

  const scrollTop = () => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectLesson = (key: string, locked: boolean) => {
    if (locked) return;
    setActiveKey(key);
    setShowAssessment(false);
    scrollTop();
  };

  const openAssessmentView = () => {
    setShowAssessment(true);
    scrollTop();
  };

  const goPrev = () => {
    const idx = lessons.findIndex((l) => l.key === activeKey);
    if (idx > 0) selectLesson(lessons[idx - 1].key, lessons[idx - 1].locked);
  };

  const goNext = () => {
    const idx = lessons.findIndex((l) => l.key === activeKey);
    if (idx >= 0 && idx < lessons.length - 1) selectLesson(lessons[idx + 1].key, lessons[idx + 1].locked);
  };

  const markLessonComplete = () => {
    if (!canComplete) return;
    completeLearningPathLesson(path.id, module.id, activeKey);
    const idx = lessons.findIndex((l) => l.key === activeKey);
    if (idx === lessons.length - 1) {
      setShowAssessment(true);
      scrollTop();
    } else if (idx >= 0) {
      setActiveKey(lessons[idx + 1].key);
      scrollTop();
    }
  };

  const submitAssessment = () => {
    if (!lessonsDoneFlag || assessmentQuestions.length === 0) return;
    const score = assessmentQuestions.reduce(
      (acc, q) => acc + (assessmentChoice[q.id] === q.answerIndex ? 1 : 0),
      0
    );
    setAssessmentScore(score);
    setAssessmentSubmitted(true);
    if (score >= passThreshold && !moduleDone) {
      completeLearningPathModule(path.id, module.id);
    }
  };

  const retryAssessment = () => {
    setAssessmentChoice({});
    setAssessmentSubmitted(false);
    setAssessmentScore(null);
  };

  const sidebar = (
    <aside className="hud-card rounded-2xl border p-4 xl:sticky xl:top-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] font-semibold text-primary tracking-wider">MODULE LESSONS</p>
          <p className="font-body text-xs text-text-muted mt-0.5">
            {moduleCompletedCount}/{module.lessonNumbers.length} lessons completed
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label={sidebarOpen ? 'Collapse lesson sidebar' : 'Expand lesson sidebar'}
          aria-expanded={sidebarOpen}
          className="w-8 h-8 rounded-lg border hud-border bg-ss-dark-roast/60 flex items-center justify-center text-text-secondary hover:text-primary hover:border-primary/40 transition-colors cursor-pointer shrink-0"
        >
          <Icon name={sidebarOpen ? 'panel-left-close' : 'panel-left-open'} className="w-4 h-4" />
        </button>
      </div>

      {sidebarOpen ? (
        <div className="mt-4 flex flex-col gap-1.5 max-h-[62vh] overflow-y-auto pr-1">
          {lessons.map((lesson) => {
            const isActive = !showAssessment && lesson.key === activeKey;
            return (
              <button
                key={lesson.key}
                type="button"
                disabled={lesson.locked}
                onClick={() => selectLesson(lesson.key, lesson.locked)}
                className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors flex items-start gap-2 ${
                  isActive
                    ? 'border-primary/70 bg-primary/10'
                    : 'border-transparent hover:bg-ss-charcoal/50 hover:border-primary/25'
                } ${lesson.locked ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    lesson.done
                      ? 'bg-success/15 border-success/40 text-success'
                      : isActive
                        ? 'border-primary text-primary'
                        : 'border-ss-steel text-text-muted'
                  }`}
                >
                  {lesson.done ? (
                    <Icon name="check" className="w-3 h-3" />
                  ) : lesson.locked ? (
                    <Icon name="lock" className="w-2.5 h-2.5" />
                  ) : (
                    <span className="font-mono text-[9px]">{lesson.lessonNumber}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block font-label text-[11px] font-semibold leading-snug ${
                      isActive ? 'text-text-primary' : 'text-text-secondary'
                    }`}
                  >
                    {lesson.lessonNumber}. {lesson.title}
                  </span>
                  <span className="font-mono text-[9px] text-text-muted">~{lesson.estimatedMinutes} min</span>
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={openAssessmentView}
            className={`mt-2 w-full text-left px-2.5 py-2.5 rounded-lg border transition-colors flex items-center gap-2 cursor-pointer ${
              showAssessment
                ? 'border-primary/70 bg-primary/10'
                : 'border hud-border bg-ss-dark-roast/45 hover:border-primary/25'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                moduleDone
                  ? 'bg-success/15 border-success/40 text-success'
                  : lessonsDoneFlag
                    ? 'border-primary text-primary'
                    : 'border-ss-steel text-text-muted'
              }`}
            >
              <Icon
                name={moduleDone ? 'check' : lessonsDoneFlag ? 'list-checks' : 'lock'}
                className="w-3 h-3"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-label text-[11px] font-semibold text-text-primary">
                Module Assessment
              </span>
              <span className="font-mono text-[9px] text-text-muted">
                {moduleDone ? 'Passed' : lessonsDoneFlag ? 'Ready to take' : 'Finish lessons to unlock'}
              </span>
            </span>
          </button>
        </div>
      ) : (
        <p className="mt-3 font-body text-xs text-text-muted">
          Sidebar collapsed. Use the button above to show the lesson list.
        </p>
      )}
    </aside>
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Breadcrumb bar */}
      <section className="hud-card rounded-2xl border p-4 md:p-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToPath}
          className="inline-flex items-center gap-2 font-label text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <Icon name="arrow-left" className="w-4 h-4" />
          <span>Back to {path.title} roadmap</span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="xl:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border hud-border bg-ss-dark-roast/60 font-label text-[11px] font-semibold text-text-secondary hover:text-text-primary cursor-pointer"
          >
            <Icon name="list-checks" className="w-3.5 h-3.5" />
            {sidebarOpen ? 'Hide lessons' : 'Show lessons'}
          </button>
          <span className="font-mono text-[10px] px-2 py-1 rounded-md bg-ss-dark-roast border hud-border text-text-muted">
            {path.title}
          </span>
          <span className="font-mono text-[10px] px-2 py-1 rounded-md bg-ss-dark-roast border hud-border text-primary">
            MODULE {String(moduleIndex + 1).padStart(2, '0')}
          </span>
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        {sidebar}

        <div className="min-w-0 flex flex-col gap-4">
          {/* Module header */}
          <article className="hud-card rounded-2xl border p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 max-w-3xl">
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-primary">
                  <span>MODULE {String(moduleIndex + 1).padStart(2, '0')}</span>
                  <span className="text-text-muted">·</span>
                  <span className="text-text-muted">{course.title} course content</span>
                </div>
                <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-text-primary mt-1">
                  {module.title}
                </h1>
                <p className="font-body text-sm text-text-secondary mt-2 leading-relaxed">{module.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[11px] text-text-muted">
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                    <Icon name="layers" className="w-3.5 h-3.5 text-primary" />
                    {module.lessonNumbers.length} lessons
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                    <Icon name="clock" className="w-3.5 h-3.5 text-primary" />
                    {module.durationHours}h
                  </span>
                  <span
                    className={`px-2 py-1 rounded-md border font-semibold ${
                      moduleDone
                        ? 'text-success border-success/30 bg-success/10'
                        : 'text-highlight border-primary/30 bg-primary/10'
                    }`}
                  >
                    {moduleDone ? 'Completed' : lessonsDoneFlag ? 'Assessment ready' : 'In progress'}
                  </span>
                </div>
              </div>
              <div className="w-full sm:w-52 shrink-0">
                <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
                  <span className="text-text-muted">Module progress</span>
                  <span className="text-text-primary font-semibold tabular-nums">{modulePct}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-ss-dark-roast overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${moduleDone ? 'bg-success' : 'bg-primary'}`}
                    style={{ width: `${modulePct}%` }}
                  />
                </div>
                <p className="font-mono text-[10px] text-text-muted mt-2">
                  Rewards: +{PATH_REWARDS.lessonXp} XP / lesson · +{PATH_REWARDS.moduleXp} XP / module
                </p>
              </div>
            </div>
          </article>

          {showAssessment ? (
            /* ---------------- Module completion view: Mini project + Assessment ---------------- */
            <>
              {miniProject ? (
                <article className="hud-card rounded-2xl border p-5 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">MINI PROJECT</p>
                      <h2 className="font-headline text-xl font-semibold text-text-primary mt-1">
                        {miniProject.title}
                      </h2>
                      <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed max-w-3xl">
                        {miniProject.brief}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-md border font-mono text-[10px] text-rose-300 border-rose-400/30 bg-rose-500/10">
                      Practical build
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-xl border hud-border bg-ss-dark-roast/35 p-4">
                      <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">
                        DELIVERABLE CHECKLIST
                      </p>
                      <div className="mt-2 space-y-2">
                        {miniProject.requirements.map((req, i) => {
                          const checked = !!miniChecks[i];
                          return (
                            <label key={i} className="flex items-start gap-2.5 cursor-pointer group">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setMiniChecks((prev) => ({ ...prev, [i]: !prev[i] }))
                                }
                                className="mt-0.5 accent-amber-500"
                              />
                              <span
                                className={`font-body text-sm leading-relaxed ${
                                  checked ? 'text-text-muted line-through' : 'text-text-secondary'
                                }`}
                              >
                                {req}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider mt-4">
                        EXPECTED OUTPUT
                      </p>
                      <pre className="mt-1 font-mono text-xs text-highlight whitespace-pre-wrap">
                        {miniProject.expectedOutput}
                      </pre>
                    </div>
                    <div className="rounded-xl border hud-border bg-ss-charcoal/20 p-4 flex flex-col gap-3">
                      <div>
                        <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">HINTS</p>
                        <ul className="mt-1 space-y-1">
                          {miniProject.hints.map((h, i) => (
                            <li key={i} className="font-body text-sm text-text-secondary flex gap-2">
                              <Icon name="lightbulb" className="w-3.5 h-3.5 text-primary mt-1 shrink-0" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <details className="rounded-lg border hud-border bg-ss-dark-roast/50 p-3">
                        <summary className="font-label text-xs font-semibold text-text-secondary cursor-pointer hover:text-text-primary">
                          Show reference approach
                        </summary>
                        <pre className="mt-2 rounded-lg border hud-border bg-[#12100f] p-3 overflow-x-auto">
                          <code className="font-mono text-[11px] leading-5 text-[#d1fae5] whitespace-pre">
                            {miniProject.solution}
                          </code>
                        </pre>
                      </details>
                      <button
                        type="button"
                        onClick={() => {
                          setMiniDone(true);
                          pushToast('Mini project checked off', `${miniProject.title} marked as built.`, 'success');
                        }}
                        className={`mt-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border font-label text-xs font-semibold transition-colors cursor-pointer ${
                          miniDone
                            ? 'bg-success/10 border-success/35 text-success'
                            : 'bg-ss-dark-roast border hud-border text-text-secondary hover:text-text-primary hover:border-primary/40'
                        }`}
                      >
                        <Icon name={miniDone ? 'check-circle-2' : 'rocket'} className="w-4 h-4" />
                        {miniDone ? 'Mini project built' : 'Mark mini project as built'}
                      </button>
                    </div>
                  </div>
                </article>
              ) : null}

              <article className="hud-card rounded-2xl border p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">
                      MODULE COMPLETION ASSESSMENT
                    </p>
                    <h2 className="font-headline text-xl font-semibold text-text-primary mt-1">
                      Prove your {module.title} skills
                    </h2>
                    <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">
                      Answer {assessmentQuestions.length} questions drawn from this module&apos;s lessons. Score{' '}
                      {passThreshold} or more to complete the module and unlock the next one.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border font-mono text-[10px] text-highlight">
                      +{PATH_REWARDS.moduleXp} XP
                    </span>
                    <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border font-mono text-[10px] text-highlight">
                      +{PATH_REWARDS.moduleCoins} Coins
                    </span>
                  </div>
                </div>

                {moduleDone ? (
                  <div className="mt-5 rounded-xl border border-success/30 bg-success/5 p-4 md:p-5 flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-success font-label text-sm font-semibold">
                      <Icon name="badge-check" className="w-5 h-5" />
                      Module completed
                    </div>
                    <p className="font-body text-sm text-text-secondary leading-relaxed">
                      You passed the completion assessment for {module.title}. Rewards were added to your
                      profile, and the next module is unlocked.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={onBackToPath}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Icon name="arrow-left" className="w-4 h-4" />
                        Back to roadmap
                      </button>
                    </div>
                  </div>
                ) : !lessonsDoneFlag ? (
                  <div className="mt-5 rounded-xl border hud-border bg-ss-dark-roast/45 p-4 md:p-5">
                    <div className="flex items-center gap-2 text-text-secondary font-label text-sm font-semibold">
                      <Icon name="lock" className="w-4 h-4 text-primary" />
                      Assessment locked
                    </div>
                    <p className="font-body text-sm text-text-secondary mt-1">
                      Complete all {module.lessonNumbers.length} lessons in this module first. You have{' '}
                      {module.lessonNumbers.length - moduleCompletedCount} lesson
                      {module.lessonNumbers.length - moduleCompletedCount === 1 ? '' : 's'} left.
                    </p>
                    {lessons.find((l) => !l.done) ? (
                      <button
                        type="button"
                        onClick={() => selectLesson(lessons.find((l) => !l.done)!.key, false)}
                        className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-accent-amber font-label text-sm font-semibold transition-colors cursor-pointer"
                      >
                        Resume next lesson
                        <Icon name="arrow-right" className="w-4 h-4" />
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <>
                    <div className="mt-5 space-y-4">
                      {assessmentQuestions.map((q, idx) => {
                        const selected = assessmentChoice[q.id];
                        const show = assessmentSubmitted;
                        const correct = selected === q.answerIndex;
                        return (
                          <div key={q.id} className="rounded-xl border hud-border bg-ss-charcoal/15 p-4">
                            <p className="font-label text-sm font-semibold text-text-primary">
                              {idx + 1}. {q.question}
                            </p>
                            <div className="mt-3 space-y-2">
                              {q.options.map((opt, oi) => {
                                const isSel = selected === oi;
                                const isCorrect = oi === q.answerIndex;
                                return (
                                  <label
                                    key={oi}
                                    className={`flex items-start gap-3 rounded-lg border px-3 py-2 cursor-pointer ${
                                      show && isCorrect
                                        ? 'border-success/40 bg-success/10'
                                        : show && isSel && !isCorrect
                                          ? 'border-rose-400/40 bg-rose-500/10'
                                          : isSel
                                            ? 'border-primary/40 bg-primary/10'
                                            : 'border-transparent hover:bg-ss-dark-roast/40'
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={`assess-${q.id}`}
                                      checked={isSel}
                                      disabled={assessmentSubmitted}
                                      onChange={() =>
                                        setAssessmentChoice((prev) => ({ ...prev, [q.id]: oi }))
                                      }
                                      className="mt-1 accent-amber-500"
                                    />
                                    <span className="font-body text-sm text-text-secondary">{opt}</span>
                                  </label>
                                );
                              })}
                            </div>
                            {show ? (
                              <p className={`mt-3 font-body text-sm ${correct ? 'text-success' : 'text-rose-300'}`}>
                                {correct ? 'Correct.' : 'Not quite.'}{' '}
                                <span className="text-text-secondary">{q.explanation}</span>
                              </p>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      {!assessmentSubmitted ? (
                        <>
                          <button
                            type="button"
                            onClick={submitAssessment}
                            disabled={Object.keys(assessmentChoice).length < assessmentQuestions.length}
                            className={`px-5 py-2.5 rounded-lg font-label text-sm font-semibold transition-colors ${
                              Object.keys(assessmentChoice).length >= assessmentQuestions.length
                                ? 'bg-primary text-on-primary hover:bg-accent-amber cursor-pointer'
                                : 'bg-ss-dark-roast border hud-border text-text-muted cursor-not-allowed'
                            }`}
                          >
                            Submit assessment
                          </button>
                          {Object.keys(assessmentChoice).length < assessmentQuestions.length ? (
                            <span className="font-mono text-xs text-text-muted">
                              Answer all {assessmentQuestions.length} questions to submit.
                            </span>
                          ) : null}
                        </>
                      ) : assessmentScore !== null && assessmentScore >= passThreshold ? (
                        <span className="font-mono text-xs text-success font-semibold">
                          Passed · {assessmentScore}/{assessmentQuestions.length} correct
                        </span>
                      ) : (
                        <>
                          <span className="font-mono text-xs text-rose-300 font-semibold">
                            Score {assessmentScore}/{assessmentQuestions.length} · need {passThreshold} to pass
                          </span>
                          <button
                            type="button"
                            onClick={retryAssessment}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/40 bg-ss-dark-roast text-primary font-label text-sm font-semibold hover:bg-ss-charcoal/60 cursor-pointer"
                          >
                            <Icon name="rotate-ccw" className="w-4 h-4" />
                            Retry assessment
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </article>
            </>
          ) : lessonLocked ? (
            <article className="hud-card rounded-2xl border p-6">
              <div className="flex items-center gap-2 text-text-secondary font-label text-sm font-semibold">
                <Icon name="lock" className="w-4 h-4 text-primary" />
                This lesson is locked
              </div>
              <p className="font-body text-sm text-text-secondary mt-2">
                Complete the previous lesson in this module to unlock it.
              </p>
            </article>
          ) : (
            /* ---------------- Lesson view ---------------- */
            <>
              <article className="hud-card rounded-2xl border p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-text-muted">
                      <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">{content.moduleName}</span>
                      <span
                        className={`px-2 py-1 rounded-md border ${
                          difficulty === 'Beginner'
                            ? 'text-success border-success/30 bg-success/10'
                            : difficulty === 'Intermediate'
                              ? 'text-highlight border-primary/30 bg-primary/10'
                              : 'text-rose-300 border-rose-400/30 bg-rose-500/10'
                        }`}
                      >
                        {difficulty}
                      </span>
                      <span className="px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                        Lesson {activeNumber} · {course.title}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-ss-dark-roast border hud-border">
                        <Icon name="clock" className="w-3 h-3" /> ~{content.estimatedMinutes} min
                      </span>
                      <span
                        className={`px-2 py-1 rounded-md border ${
                          lessonDone
                            ? 'bg-success/10 border-success/30 text-success'
                            : 'bg-primary/10 border-primary/30 text-highlight'
                        }`}
                      >
                        {lessonDone ? 'Completed' : 'Current lesson'}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-text-primary mt-3">
                      {content.lessonTitle}
                    </h2>
                    <p className="font-body text-sm md:text-[15px] text-text-secondary mt-2 max-w-3xl leading-relaxed">
                      {content.lessonDescription}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={lessons.findIndex((l) => l.key === activeKey) <= 0}
                      className="px-3 py-2 rounded-lg border hud-border bg-ss-dark-roast/70 text-text-secondary font-label text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:text-text-primary cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={
                        lessons.findIndex((l) => l.key === activeKey) >= lessons.length - 1 ||
                        !!lessons[lessons.findIndex((l) => l.key === activeKey) + 1]?.locked
                      }
                      className="px-3 py-2 rounded-lg border hud-border bg-ss-dark-roast/70 text-text-secondary font-label text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:text-text-primary cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </article>

              {/* Theory + detailed explanation */}
              <article className="hud-card rounded-2xl border p-5 md:p-7 space-y-7">
                <section>
                  <h3 className="font-headline text-xl font-semibold text-text-primary">Introduction</h3>
                  <p className="font-body text-sm md:text-[15px] text-text-secondary leading-7 mt-3 max-w-4xl">
                    {content.introduction}
                  </p>
                </section>

                <section>
                  <h3 className="font-headline text-xl font-semibold text-text-primary">Theory &amp; Explanation</h3>
                  <div className="mt-3 space-y-3 max-w-4xl">
                    {content.theory.map((p, i) => (
                      <p key={i} className="font-body text-sm md:text-[15px] text-text-secondary leading-7">
                        {p}
                      </p>
                    ))}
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
                  <h3 className="font-headline text-xl font-semibold text-text-primary">Syntax</h3>
                  <p className="font-body text-sm text-text-secondary mt-2">
                    Base pattern for {content.lessonTitle.toLowerCase()} in {course.title}.
                  </p>
                  <pre className="mt-3 rounded-xl border hud-border bg-[#12100f] p-4 overflow-x-auto">
                    <code className="font-mono text-[12px] leading-6 text-[#f8fafc] whitespace-pre">
                      {content.syntax}
                    </code>
                  </pre>
                  <ul className="mt-3 space-y-2 max-w-4xl">
                    {content.syntaxNotes.map((n, i) => (
                      <li key={i} className="font-body text-sm text-text-secondary flex gap-2">
                        <span className="text-primary">•</span>
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-xl border hud-border bg-ss-dark-roast/30 p-4 md:p-5">
                  <p className="font-label text-sm font-semibold text-text-primary">{content.visual.title}</p>
                  <div className="mt-3 flex flex-col md:flex-row md:items-stretch gap-2">
                    {content.visual.steps.map((step, i) => (
                      <React.Fragment key={i}>
                        <div className="flex-1 rounded-lg border border-primary/25 bg-primary/5 px-3 py-3">
                          <p className="font-mono text-[10px] text-primary mb-1">STEP {i + 1}</p>
                          <p className="font-body text-sm text-text-secondary leading-relaxed">{step}</p>
                        </div>
                        {i < content.visual.steps.length - 1 ? (
                          <div className="hidden md:flex items-center text-primary font-mono">→</div>
                        ) : null}
                      </React.Fragment>
                    ))}
                  </div>
                  <p className="font-body text-sm text-text-muted mt-3">{content.visual.note}</p>
                </section>

                <section>
                  <h3 className="font-headline text-xl font-semibold text-text-primary">Lesson Summary</h3>
                  <ul className="mt-3 space-y-2 max-w-4xl">
                    {content.summary.map((s, i) => (
                      <li key={i} className="font-body text-sm text-text-secondary flex gap-2">
                        <span className="text-primary">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </article>

              {/* Code examples */}
              <article className="hud-card rounded-2xl border p-5 md:p-7">
                <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">CODE EXAMPLES</p>
                <h3 className="font-headline text-xl font-semibold text-text-primary mt-1">
                  Worked {content.lessonTitle} examples
                </h3>
                <div className="mt-4 space-y-5">
                  {content.examples.map((ex, i) => (
                    <div key={i} className="rounded-xl border hud-border bg-ss-charcoal/20 p-4 md:p-5">
                      <p className="font-label text-sm font-semibold text-text-primary">{ex.title}</p>
                      <pre className="mt-3 rounded-lg border hud-border bg-[#12100f] p-4 overflow-x-auto">
                        <code className="font-mono text-[12px] leading-6 text-[#f8fafc] whitespace-pre">
                          {ex.code}
                        </code>
                      </pre>
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">EXPLANATION</p>
                          <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">{ex.explanation}</p>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">EXPECTED OUTPUT</p>
                          <pre className="font-mono text-xs text-highlight mt-1 whitespace-pre-wrap">{ex.output}</pre>
                        </div>
                        <div>
                          <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">WHY IT WORKS</p>
                          <p className="font-body text-sm text-text-secondary mt-1 leading-relaxed">{ex.why}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              {/* Practical exercises */}
              <article className="hud-card rounded-2xl border p-5 md:p-7">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">PRACTICAL EXERCISES</p>
                    <h3 className="font-headline text-xl font-semibold text-text-primary mt-1">
                      Practice {content.lessonTitle}
                    </h3>
                    <p className="font-body text-sm text-text-secondary mt-1 max-w-2xl">
                      Write your attempt in the workspace. Mark practice as attempted to unlock lesson completion.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPracticeDone((p) => ({ ...p, [k]: !p[k] }))}
                    className={`px-3 py-2 rounded-lg border font-label text-xs font-semibold cursor-pointer transition-colors ${
                      practiceOk
                        ? 'bg-success/10 border-success/35 text-success'
                        : 'bg-ss-dark-roast border hud-border text-text-secondary hover:text-text-primary hover:border-primary/40'
                    }`}
                  >
                    {practiceOk ? 'Practice marked as done' : 'Mark practice as attempted'}
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {content.exercises.map((ex, idx) => {
                    const exKey = `${k}::ex::${idx}`;
                    return (
                      <div key={exKey} className="rounded-xl border hud-border bg-ss-charcoal/15 p-4 md:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-label text-sm font-semibold text-text-primary">{ex.title}</p>
                          <span
                            className={`px-2 py-0.5 rounded-md border font-mono text-[10px] ${
                              ex.difficulty === 'Easy'
                                ? 'text-success border-success/30 bg-success/10'
                                : ex.difficulty === 'Medium'
                                  ? 'text-highlight border-primary/30 bg-primary/10'
                                  : 'text-rose-300 border-rose-400/30 bg-rose-500/10'
                            }`}
                          >
                            {ex.difficulty}
                          </span>
                        </div>
                        <p className="font-body text-sm text-text-secondary mt-2 leading-relaxed">{ex.problem}</p>
                        <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <div>
                              <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">REQUIREMENTS</p>
                              <ul className="mt-1 space-y-1">
                                {ex.requirements.map((r, i) => (
                                  <li key={i} className="font-body text-sm text-text-secondary flex gap-2">
                                    <span className="text-primary">•</span>
                                    <span>{r}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            {ex.exampleInput ? (
                              <div>
                                <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">EXAMPLE INPUT</p>
                                <pre className="mt-1 font-mono text-xs text-text-secondary whitespace-pre-wrap">{ex.exampleInput}</pre>
                              </div>
                            ) : null}
                            <div>
                              <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">EXPECTED OUTPUT</p>
                              <pre className="mt-1 font-mono text-xs text-highlight whitespace-pre-wrap">{ex.expectedOutput}</pre>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => setShowHints((s) => ({ ...s, [exKey]: !s[exKey] }))}
                                className="px-3 py-1.5 rounded-lg border hud-border bg-ss-dark-roast/60 font-label text-xs text-text-secondary hover:text-text-primary cursor-pointer"
                              >
                                {showHints[exKey] ? 'Hide hints' : 'Show hints'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setShowSolution((s) => ({ ...s, [exKey]: !s[exKey] }))}
                                className="px-3 py-1.5 rounded-lg border hud-border bg-ss-dark-roast/60 font-label text-xs text-text-secondary hover:text-text-primary cursor-pointer"
                              >
                                {showSolution[exKey] ? 'Hide solution' : 'Show solution'}
                              </button>
                            </div>
                            {showHints[exKey] ? (
                              <ul className="space-y-1">
                                {ex.hints.map((h, i) => (
                                  <li key={i} className="font-body text-sm text-highlight/90">
                                    Hint {i + 1}: {h}
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            {showSolution[exKey] ? (
                              <div className="rounded-lg border border-success/25 bg-success/5 p-3">
                                <p className="font-mono text-[10px] text-success tracking-wider mb-1">SOLUTION EXPLANATION</p>
                                <p className="font-body text-sm text-text-secondary leading-relaxed">{ex.explanation}</p>
                              </div>
                            ) : null}
                          </div>
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <p className="font-mono text-[10px] font-semibold text-text-muted tracking-wider">CODE WORKSPACE</p>
                              <button
                                type="button"
                                onClick={() => setAnswers((a) => ({ ...a, [exKey]: ex.starterCode }))}
                                className="font-label text-[11px] text-text-muted hover:text-text-primary cursor-pointer"
                              >
                                Reset code
                              </button>
                            </div>
                            <textarea
                              value={answers[exKey] ?? ex.starterCode}
                              onChange={(e) => setAnswers((a) => ({ ...a, [exKey]: e.target.value }))}
                              spellCheck={false}
                              aria-label={`${ex.title} code workspace`}
                              className="w-full min-h-[160px] rounded-lg border hud-border bg-[#12100f] p-3 font-mono text-[12px] leading-6 text-[#f8fafc] outline-none focus:border-primary/50 resize-y"
                            />
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPracticeDone((p) => ({ ...p, [k]: true }))}
                                className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-xs font-semibold cursor-pointer hover:bg-accent-amber"
                              >
                                Save attempt
                              </button>
                              {showSolution[exKey] ? (
                                <span className="font-mono text-[10px] text-text-muted">
                                  Reference solution shown above.
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>

              {/* MCQ assessment */}
              <article className="hud-card rounded-2xl border p-5 md:p-7">
                <p className="font-mono text-[11px] font-semibold text-primary tracking-wider">MCQ ASSESSMENT</p>
                <h3 className="font-headline text-xl font-semibold text-text-primary mt-1">
                  Check your understanding
                </h3>
                <p className="font-body text-sm text-text-secondary mt-1">
                  Submit your answers to see explanations. Submitting this check (and marking practice attempted)
                  unlocks lesson completion.
                </p>

                <div className="mt-5 space-y-4">
                  {content.quiz.map((q, idx) => {
                    const qKey = `${k}::${q.id}`;
                    const selected = quizChoice[qKey];
                    const submitted = !!quizSubmitted[k];
                    const correct = selected === q.answerIndex;
                    return (
                      <div key={q.id} className="rounded-xl border hud-border bg-ss-charcoal/15 p-4">
                        <p className="font-label text-sm font-semibold text-text-primary">
                          {idx + 1}. {q.question}
                        </p>
                        <div className="mt-3 space-y-2">
                          {q.options.map((opt, oi) => {
                            const isSel = selected === oi;
                            const isCorrect = oi === q.answerIndex;
                            return (
                              <label
                                key={oi}
                                className={`flex items-start gap-3 rounded-lg border px-3 py-2 cursor-pointer ${
                                  submitted && isCorrect
                                    ? 'border-success/40 bg-success/10'
                                    : submitted && isSel && !isCorrect
                                      ? 'border-rose-400/40 bg-rose-500/10'
                                      : isSel
                                        ? 'border-primary/40 bg-primary/10'
                                        : 'border-transparent hover:bg-ss-dark-roast/40'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={qKey}
                                  checked={isSel}
                                  disabled={submitted}
                                  onChange={() => setQuizChoice((s) => ({ ...s, [qKey]: oi }))}
                                  className="mt-1 accent-amber-500"
                                />
                                <span className="font-body text-sm text-text-secondary">{opt}</span>
                              </label>
                            );
                          })}
                        </div>
                        {submitted ? (
                          <p className={`mt-3 font-body text-sm ${correct ? 'text-success' : 'text-rose-300'}`}>
                            {correct ? 'Correct.' : 'Not quite.'}{' '}
                            <span className="text-text-secondary">{q.explanation}</span>
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuizSubmitted((s) => ({ ...s, [k]: true }))}
                    className="px-4 py-2 rounded-lg bg-ss-dark-roast border border-primary/40 text-primary font-label text-sm font-semibold cursor-pointer hover:bg-ss-charcoal/60"
                  >
                    Submit answers
                  </button>
                  {quizOk ? (
                    <span className="font-mono text-xs text-text-muted">
                      Score: {quizScore}/{content.quiz.length}
                    </span>
                  ) : (
                    <span className="font-mono text-xs text-text-muted">Submit to view explanations.</span>
                  )}
                </div>
              </article>

              {/* Lesson completion footer */}
              <article className="hud-card rounded-2xl border p-5 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <p className="font-label text-sm font-semibold text-text-primary">Lesson completion</p>
                    <p className="font-body text-sm text-text-secondary mt-1">
                      {lessonDone
                        ? 'This lesson is complete. You can review it anytime.'
                        : canComplete
                          ? `You met the requirements. Mark this lesson complete to earn +${PATH_REWARDS.lessonXp} XP and +${PATH_REWARDS.lessonCoins} Code Coins.`
                          : `To complete this lesson: mark practice attempted and submit the MCQ check. Current progress: practice ${
                              practiceOk ? 'done' : 'pending'
                            }, quiz ${quizOk ? 'submitted' : 'pending'}.`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={lessons.findIndex((l) => l.key === activeKey) <= 0}
                      className="px-3 py-2 rounded-lg border hud-border bg-ss-dark-roast/70 text-text-secondary font-label text-xs font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Previous Lesson
                    </button>
                    <button
                      type="button"
                      onClick={markLessonComplete}
                      disabled={!canComplete}
                      className={`px-4 py-2 rounded-lg font-label text-sm font-semibold transition-colors ${
                        lessonDone
                          ? 'bg-success/10 border border-success/35 text-success cursor-default'
                          : canComplete
                            ? 'bg-primary text-on-primary hover:bg-accent-amber cursor-pointer'
                            : 'bg-ss-dark-roast border hud-border text-text-muted cursor-not-allowed'
                      }`}
                    >
                      {lessonDone ? 'Lesson Completed' : 'Mark Lesson Complete'}
                    </button>
                    {lessonsDoneFlag && !moduleDone ? (
                      <button
                        type="button"
                        onClick={openAssessmentView}
                        className="px-4 py-2 rounded-lg border border-primary/50 bg-primary/10 text-highlight font-label text-sm font-semibold hover:bg-primary/15 cursor-pointer"
                      >
                        Module Assessment
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
