import type { CatalogCourse, ExternalCourse } from '../types/codeverse';
import { getLessonContent, type LessonContent } from './courseContent';

/** Official technology logo shown beside each external course title. */
const LOGO_BY_ID: Record<string, string> = {
  'ext-git-github': 'git',
  'ext-os': 'linux',
  'ext-linux': 'linux',
  'ext-devops': 'docker',
  'ext-docker': 'docker',
  'ext-kubernetes': 'kubernetes',
  'ext-dbms': 'sql',
  'ext-dsa': 'c',
  'ext-aiml': 'python',
};

/** Short technology kicker shown in the external course detail header. */
const KICKER_BY_ID: Record<string, string> = {
  'ext-mit-6824': 'GO · DISTRIBUTED SYSTEMS',
  'ext-rust-book': 'RUST · SYSTEMS',
  'ext-cmu-15445': 'SQL · DATABASES',
  'ext-fullstackopen': 'REACT · FULL STACK',
  'ext-interpreters': 'C · COMPILERS',
};

/** Topics with authored theory/quizzes/packs already owned by a main course. */
const OWNED_TOPIC_PACKS: Record<string, { courseId: string; language: string }> = {
  borrowing: { courseId: 'cat-rust-atomics', language: 'Rust' },
  lifetimes: { courseId: 'cat-rust-atomics', language: 'Rust' },
  'memory-safety': { courseId: 'cat-rust-atomics', language: 'Rust' },
  ownership: { courseId: 'cat-rust-atomics', language: 'Rust' },
  'ci-cd': { courseId: 'cat-docker-k8s', language: 'Go' },
  docker: { courseId: 'cat-docker-k8s', language: 'Go' },
  kubernetes: { courseId: 'cat-docker-k8s', language: 'Go' },
  concurrency: { courseId: 'cat-java', language: 'Java' },
  indexing: { courseId: 'cat-sql', language: 'SQL' },
  migrations: { courseId: 'cat-sql', language: 'SQL' },
};

/** Fallback lesson plans for user-added external courses with only a single topic tag. */
const EXPANDED_PLANS: Record<string, string[]> = {
  fullstack: ['fullstack', 'rest', 'react', 'graphql', 'docker', 'ci-cd'],
  dsa: ['dsa', 'database', 'indexing', 'sql', 'concurrency'],
};

export function getExternalCourseLogo(course: ExternalCourse): string {
  if (LOGO_BY_ID[course.id]) return LOGO_BY_ID[course.id];
  const topics = course.topics || [];
  if (topics.some((t) => ['ownership', 'borrowing', 'lifetimes', 'memory-safety'].includes(t))) return 'rust';
  if (topics.some((t) => ['sql', 'database', 'indexing', 'migrations'].includes(t))) return 'sql';
  if (topics.some((t) => ['react', 'graphql', 'fullstack', 'rest'].includes(t))) return 'react';
  if (topics.some((t) => ['distributed', 'raft', 'consensus', 'docker', 'kubernetes', 'concurrency'].includes(t))) return 'go';
  if (topics.some((t) => ['compilers', 'parsers', 'lexing', 'nfa', 'dfa'].includes(t))) return 'c';
  return 'book-open';
}

export function getExternalCourseKicker(course: ExternalCourse): string {
  if (KICKER_BY_ID[course.id]) return KICKER_BY_ID[course.id];
  return 'EXTERNAL COURSE';
}

/** Ordered topic-driven curriculum for an external course (one lesson per topic). */
export function getExternalLessonPlan(course: ExternalCourse): string[] {
  const declared = Array.from(new Set(course.topics || []));
  if (declared.length > 1) return declared;
  const single = declared[0] || 'fullstack';
  return EXPANDED_PLANS[single] || [single];
}

export function getExternalCourseDescription(course: ExternalCourse): string {
  const parts = [course.provider, course.duration].filter(Boolean);
  const meta = parts.length ? parts.join(' · ') : 'Self-paced study';
  return `${course.notes ? course.notes + ' ' : ''}${meta}. Work through the structured lessons below, then continue with the original resource.`;
}

/** Builds a lesson from the shared course content engine without duplicating the curriculum system. */
export function getExternalLessonContent(course: ExternalCourse, lessonNumber: number): LessonContent {
  const plan = getExternalLessonPlan(course);
  const total = plan.length;
  const n = Math.max(1, Math.min(lessonNumber, total));
  const topic = plan[n - 1];
  const owned = OWNED_TOPIC_PACKS[topic];
  const durationNumber = Number.parseInt(course.duration, 10);

  const adapter: CatalogCourse = {
    id: owned ? owned.courseId : 'ext-topics',
    title: course.title,
    description: getExternalCourseDescription(course),
    language: owned ? owned.language : topic === 'sql' ? 'SQL' : 'JavaScript',
    level: 'Intermediate',
    lessonsTotal: total,
    lessonsCompleted: 0,
    enrolled: true,
    durationHours: Number.isFinite(durationNumber) && durationNumber > 0 ? durationNumber : total,
    topics: plan,
    logo: getExternalCourseLogo(course),
  };

  return getLessonContent(adapter, n);
}
