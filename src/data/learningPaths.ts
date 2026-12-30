import type {
  CatalogCourse,
  LearningPathCategory,
  LearningPathDef,
  LearningPathModuleDef,
  LearningPathProgress,
} from '../types/codeverse';
import { getLessonContent, getLessonStatus } from './courseContent';

export const PATH_CATEGORIES: Array<'All Paths' | LearningPathCategory> = [
  'All Paths',
  'Web Development',
  'Programming',
  'Mobile Development',
  'AI & Data Science',
  'Cybersecurity',
  'Game Development',
  'DevOps & Cloud',
];

export const PATH_REWARDS = {
  lessonXp: 25,
  lessonCoins: 5,
  moduleXp: 150,
  moduleCoins: 50,
  pathXp: 600,
  pathCoins: 250,
} as const;

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const mod = (
  id: string,
  title: string,
  description: string,
  courseId: string,
  lessonNumbers: number[],
  durationHours: number
): LearningPathModuleDef => ({ id, title, description, courseId, lessonNumbers, durationHours });

const withTotalHours = (path: Omit<LearningPathDef, 'durationHours'>): LearningPathDef => ({
  ...path,
  durationHours: path.modules.reduce((sum, m) => sum + m.durationHours, 0),
});

export const LEARNING_PATH_DEFS: LearningPathDef[] = [
  withTotalHours({
    id: 'path-frontend-developer',
    title: 'Frontend Developer',
    category: 'Web Development',
    difficulty: 'Beginner',
    description:
      'Build fast, accessible interfaces from semantic HTML and modern CSS to React, TypeScript, and production-ready projects.',
    technologies: ['html', 'css', 'javascript', 'typescript', 'react'],
    skills: ['Semantic HTML', 'Responsive CSS layouts', 'Modern JavaScript', 'Async JavaScript', 'TypeScript types', 'React hooks & state', 'Tailwind CSS', 'Accessible UI patterns'],
    prerequisites: ['Basic computer skills', 'No prior coding experience needed'],
    modules: [
      mod('fe-html', 'HTML Fundamentals', 'Structure pages with semantic elements, forms, media, and accessible markup.', 'cat-html', range(1, 6), 5),
      mod('fe-css', 'CSS Fundamentals', 'Learn selectors, the cascade, flexbox, grid, responsiveness, and styling systems.', 'cat-tailwind', range(1, 5), 5),
      mod('fe-js', 'JavaScript Fundamentals', 'Variables, types, control flow, functions, arrays, and objects in modern JavaScript.', 'cat-javascript', range(1, 6), 6),
      mod('fe-adv-js', 'Advanced JavaScript', 'Promises, async/await, modules, collections, iteration, and testing.', 'cat-javascript', range(17, 24), 7),
      mod('fe-ts', 'TypeScript', 'Type annotations, interfaces, generics, and stricter, safer application code.', 'cat-ts-internals', range(1, 6), 5),
      mod('fe-react', 'React', 'Components, props, state, hooks, context, and routing for interactive interfaces.', 'cat-react', range(1, 8), 8),
      mod('fe-tailwind', 'Tailwind CSS', 'Utility-first styling, responsive breakpoints, dark mode, and custom themes.', 'cat-tailwind', range(6, 14), 7),
      mod('fe-projects', 'Frontend Projects', 'Turn your skills into polished, accessible frontend mini projects.', 'cat-react', range(9, 14), 6),
    ],
  }),
  withTotalHours({
    id: 'path-react-developer',
    title: 'React Developer',
    category: 'Web Development',
    difficulty: 'Intermediate',
    description:
      'Build fast, component-driven interfaces with React hooks, routing, TypeScript, and Utility-first styling.',
    technologies: ['javascript', 'react', 'typescript', 'tailwind', 'html', 'css'],
    skills: ['Modern JavaScript', 'React components & props', 'Hooks & state', 'Context & routing', 'TypeScript with React', 'Tailwind CSS interfaces', 'Reusable component design'],
    prerequisites: ['Basic JavaScript knowledge', 'Basic HTML and CSS'],
    modules: [
      mod('rd-js', 'JavaScript Essentials', 'Core language features, functions, arrays, objects, closures, and async patterns.', 'cat-javascript', range(1, 10), 6),
      mod('rd-react-core', 'React Foundations', 'Components, props, state, hooks, and context for interactive UIs.', 'cat-react', range(1, 8), 8),
      mod('rd-ts', 'TypeScript for React', 'Type annotations, interfaces, and generics for component code.', 'cat-ts-internals', range(1, 6), 5),
      mod('rd-tailwind', 'Tailwind CSS UI', 'Utility-first styling, responsive breakpoints, and theme customization.', 'cat-tailwind', range(6, 14), 6),
      mod('rd-advanced', 'Advanced React Patterns', 'Routing, state management, and API integration patterns.', 'cat-react', range(9, 16), 7),
      mod('rd-projects', 'React Project Builds', 'Turn components into complete, polished React applications.', 'cat-react', range(9, 14), 6),
    ],
  }),
  withTotalHours({
    id: 'path-backend-developer',
    title: 'Backend Developer',
    category: 'Web Development',
    difficulty: 'Intermediate',
    description:
      'Design APIs, model data in SQL, secure authentication, and ship reliable services in containers.',
    technologies: ['javascript', 'sql', 'python', 'server', 'kubernetes', 'linux'],
    skills: ['Async server-side JavaScript', 'SQL queries & joins', 'API design', 'OAuth & authentication', 'Input validation', 'Container basics', 'Deployment workflows'],
    prerequisites: ['Basic programming in any language', 'Comfortable using a terminal'],
    modules: [
      mod('be-async', 'Async JavaScript for Servers', 'Promises, async/await, modules, collections, and testable server logic.', 'cat-javascript', range(17, 24), 7),
      mod('be-sql', 'SQL & Databases', 'Queries, joins, aggregations, and schema thinking for relational data.', 'cat-sql', range(1, 8), 6),
      mod('be-api', 'APIs with FastAPI', 'Request validation, async routes, and structured API design in Python.', 'cat-fastapi-async', range(1, 8), 6),
      mod('be-auth', 'Auth & Security', 'OAuth flows, secure tokens, and defensive API patterns.', 'cat-fastapi-async', range(9, 12), 4),
      mod('be-docker', 'Containers & Deployment', 'Multi-stage Docker builds, environment config, and service deployment.', 'cat-docker-k8s', range(1, 8), 5),
      mod('be-projects', 'Backend Projects', 'Indexing, transactions, migrations, and production database patterns.', 'cat-sql', range(9, 14), 5),
    ],
  }),
  withTotalHours({
    id: 'path-full-stack-developer',
    title: 'Full Stack Developer',
    category: 'Web Development',
    difficulty: 'Intermediate',
    description:
      'Own the whole stack: HTML and CSS, React on the client, APIs and SQL on the server, and cloud deployment.',
    technologies: ['html', 'css', 'javascript', 'react', 'typescript', 'sql', 'python', 'kubernetes'],
    skills: ['Responsive frontend', 'React state management', 'Typed full-stack code', 'REST API design', 'Relational data modeling', 'Container deployment', 'End-to-end feature delivery'],
    prerequisites: ['Basic programming concepts', 'Familiarity with the web'],
    modules: [
      mod('fs-html', 'HTML & CSS Foundations', 'Semantic document structure, accessible forms, and layout primitives.', 'cat-html', range(1, 8), 6),
      mod('fs-js', 'JavaScript Essentials', 'Core language features, functions, arrays, objects, strings, and closures.', 'cat-javascript', range(1, 10), 8),
      mod('fs-react', 'React Interfaces', 'Build component-driven interfaces with hooks, context, and routing.', 'cat-react', range(1, 8), 8),
      mod('fs-ts', 'TypeScript for Full Stack', 'Typed models and reusable generics that stay safe across client and server.', 'cat-ts-internals', range(1, 8), 6),
      mod('fs-db', 'SQL & Data Modeling', 'Write joins, aggregations, and indexes that back real features.', 'cat-sql', range(1, 8), 6),
      mod('fs-api', 'APIs with FastAPI', 'Validate requests, run async work, and shape clean API contracts.', 'cat-fastapi-async', range(1, 10), 7),
      mod('fs-devops', 'Docker & Kubernetes', 'Package services, run containers, and roll out healthy deployments.', 'cat-docker-k8s', range(1, 10), 7),
      mod('fs-capstone', 'Full Stack Capstone', 'State management, routing, and API integration patterns for your final build.', 'cat-react', range(9, 16), 6),
    ],
  }),
  withTotalHours({
    id: 'path-python-developer',
    title: 'Python Developer',
    category: 'Programming',
    difficulty: 'Beginner',
    description:
      'Go from Python syntax and async services to algorithms, graph models, dynamic programming, and databases.',
    technologies: ['python', 'server', 'sql', 'terminal'],
    skills: ['Python syntax & tooling', 'Async FastAPI services', 'Data structures', 'Algorithmic thinking', 'Graph & DP problem solving', 'SQL persistence'],
    prerequisites: ['Basic computer skills', 'No prior Python needed'],
    modules: [
      mod('py-found', 'Python Foundations', 'Functions, validation, async basics, and readable Python structure.', 'cat-fastapi-async', range(1, 6), 5),
      mod('py-async', 'Async Python & APIs', 'Secure endpoints, testing, and deployment-focused Python services.', 'cat-fastapi-async', range(7, 12), 5),
      mod('py-ds', 'Data Structures in Python', 'Arrays, lists, maps, and algorithm patterns measured in Python.', 'cat-graphs-dp', range(1, 5), 4),
      mod('py-algo', 'Algorithms', 'Searching, sorting, traversal, and complexity analysis.', 'cat-graphs-dp', range(6, 10), 5),
      mod('py-graphs', 'Graphs & Dynamic Programming', 'Shortest paths, topological ordering, and memoized states.', 'cat-graphs-dp', range(11, 16), 5),
      mod('py-data', 'Python & SQL Data Work', 'Queries, joins, and transactions for Python-backed data stores.', 'cat-sql', range(1, 6), 5),
    ],
  }),
  withTotalHours({
    id: 'path-c-programmer',
    title: 'C Programmer',
    category: 'Programming',
    difficulty: 'Beginner',
    description:
      'Master procedural programming, pointers, manual memory, arrays, strings, and low-level problem solving in C.',
    technologies: ['c', 'terminal', 'cpu'],
    skills: ['C syntax & types', 'Loops & functions', 'Pointers & addresses', 'Manual memory management', 'Arrays & strings', 'Debugging low-level code'],
    prerequisites: ['Basic computer skills', 'No prior systems experience needed'],
    modules: [
      mod('c-basics', 'C Fundamentals', 'Syntax, variables, input/output, pointers, memory, loops, and functions.', 'cat-c', range(1, 6), 5),
      mod('c-memory', 'Pointers & Memory Management', 'Arrays, strings, and safe allocation and release of memory.', 'cat-c', range(7, 12), 5),
      mod('c-functions', 'Functions, Arrays & Strings', 'Build reusable C functions and process text data correctly.', 'cat-c', range(13, 18), 5),
      mod('c-projects', 'C Mini Projects', 'Apply pointers, memory, loops, and functions in small programs.', 'cat-c', range(19, 22), 4),
    ],
  }),
  withTotalHours({
    id: 'path-cpp-developer',
    title: 'C++ Developer',
    category: 'Programming',
    difficulty: 'Intermediate',
    description:
      'Write efficient modern C++ with objects, inheritance, templates, STL containers, and careful memory ownership.',
    technologies: ['c-plus', 'c', 'terminal', 'cpu'],
    skills: ['Modern C++ syntax', 'Classes & objects', 'Inheritance & polymorphism', 'Templates', 'STL containers', 'RAII & memory safety'],
    prerequisites: ['Basic programming in C or another language'],
    modules: [
      mod('cpp-start', 'C++ Fundamentals', 'Syntax, types, objects, references, and readable program structure.', 'cat-cpp', range(1, 6), 5),
      mod('cpp-oop', 'Objects & Inheritance', 'Classes, encapsulation, inheritance, polymorphism, and memory management.', 'cat-cpp', range(7, 12), 5),
      mod('cpp-stl', 'Templates & STL', 'Generic functions, classes, and STL containers in practice.', 'cat-cpp', range(13, 18), 6),
      mod('cpp-advanced', 'Memory & Advanced C++', 'Pointers, ownership, templates, and performance-aware patterns.', 'cat-cpp', range(19, 25), 6),
    ],
  }),
  withTotalHours({
    id: 'path-java-developer',
    title: 'Java Developer',
    category: 'Programming',
    difficulty: 'Intermediate',
    description:
      'Learn object-oriented Java, collections, generics, streams, exception handling, and concurrent programming.',
    technologies: ['java', 'kotlin', 'server', 'terminal'],
    skills: ['Java OOP', 'Collections framework', 'Generics', 'Exception handling', 'Stream pipelines', 'Concurrency basics'],
    prerequisites: ['Basic programming concepts in any language'],
    modules: [
      mod('java-oop', 'Java & OOP Foundations', 'Classes, objects, inheritance, and clean object-oriented design.', 'cat-java', range(1, 6), 5),
      mod('java-collections', 'Generics & Collections', 'Generic types and the collections API for real data handling.', 'cat-java', range(7, 12), 5),
      mod('java-streams', 'Exceptions & Streams', 'Robust error handling and functional stream processing.', 'cat-java', range(13, 16), 4),
      mod('java-concurrency', 'Concurrency & Projects', 'Threads, shared state, and applying Java concepts in projects.', 'cat-java', range(17, 20), 4),
    ],
  }),
  withTotalHours({
    id: 'path-react-native-developer',
    title: 'React Native Developer',
    category: 'Mobile Development',
    difficulty: 'Intermediate',
    description:
      'Build cross-platform mobile apps with JavaScript, React, TypeScript, and platform skills in Kotlin and Swift.',
    technologies: ['javascript', 'react', 'typescript', 'kotlin', 'swift'],
    skills: ['JavaScript for apps', 'React components & hooks', 'Typed app code', 'Kotlin & Android basics', 'Swift & SwiftUI basics', 'Mobile project structure'],
    prerequisites: ['Basic JavaScript knowledge', 'Familiarity with React is helpful'],
    modules: [
      mod('rn-js', 'JavaScript for Mobile', 'Core JavaScript language features used in every React Native app.', 'cat-javascript', range(1, 8), 6),
      mod('rn-react', 'React Foundations', 'Components, props, state, hooks, and context for app screens.', 'cat-react', range(1, 8), 7),
      mod('rn-ts', 'TypeScript for Apps', 'Type-safe props, state, and models in a mobile codebase.', 'cat-ts-internals', range(1, 6), 4),
      mod('rn-android', 'Kotlin & Android', 'Null safety, coroutines, and Android fundamentals.', 'kotlin', range(1, 8), 6),
      mod('rn-ios', 'Swift & SwiftUI', 'Optionals, SwiftUI views, and iOS development concepts.', 'cat-swift', range(1, 8), 6),
      mod('rn-projects', 'Mobile App Projects', 'Combine React UI patterns into complete mobile feature flows.', 'cat-react', range(9, 14), 5),
    ],
  }),
  withTotalHours({
    id: 'path-data-analyst',
    title: 'Data Analyst',
    category: 'AI & Data Science',
    difficulty: 'Beginner',
    description:
      'Query data with SQL, analyse it with Python, and apply data structures and optimisation to find insight.',
    technologies: ['sql', 'python', 'bar-chart-3'],
    skills: ['SQL querying', 'Joins & aggregations', 'Indexes & transactions', 'Python data handling', 'Data structures', 'Graph & optimisation basics'],
    prerequisites: ['Basic computer skills', 'Interest in numbers and data'],
    modules: [
      mod('da-sql', 'SQL Fundamentals', 'Select, filter, sort, join, and aggregate real datasets.', 'cat-sql', range(1, 7), 5),
      mod('da-sql-adv', 'Advanced SQL & Analytics', 'Indexing, migrations, and transaction-safe analytical queries.', 'cat-sql', range(8, 14), 5),
      mod('da-python', 'Python for Data', 'Python functions, validation, and structured data processing.', 'cat-fastapi-async', range(1, 6), 4),
      mod('da-algo', 'Data Structures & Algorithms', 'Arrays, maps, searching, and sorting with Python examples.', 'cat-graphs-dp', range(1, 8), 6),
      mod('da-insights', 'Graphs & Optimisation', 'Model relationships and optimise decisions with graph techniques.', 'cat-graphs-dp', range(9, 16), 6),
    ],
  }),
  withTotalHours({
    id: 'path-ai-ml-engineer',
    title: 'AI/ML Engineer',
    category: 'AI & Data Science',
    difficulty: 'Advanced',
    description:
      'Build and serve intelligent systems with strong algorithms, async APIs, containers, and systems performance.',
    technologies: ['python', 'rust', 'kubernetes', 'sql', 'server'],
    skills: ['Algorithms & optimisation', 'Async model serving', 'API security', 'Container deployment', 'Systems performance', 'Reliable data pipelines'],
    prerequisites: ['Python basics', 'Comfort with algorithms and basic statistics'],
    modules: [
      mod('ml-algo', 'Algorithms & Data Structures', 'Core data structures and efficient problem-solving patterns.', 'cat-graphs-dp', range(1, 6), 5),
      mod('ml-api', 'Python APIs & Services', 'Async FastAPI services, validation, and structured API contracts.', 'cat-fastapi-async', range(1, 8), 6),
      mod('ml-optim', 'Graph Models & Optimisation', 'Graph algorithms, dynamic programming, and state compression.', 'cat-graphs-dp', range(7, 16), 8),
      mod('ml-serving', 'Model Serving & Security', 'OAuth, secure endpoints, testing, and deployment readiness.', 'cat-fastapi-async', range(9, 12), 4),
      mod('ml-deploy', 'Containers & Kubernetes', 'Build, deploy, and scale model-serving containers.', 'cat-docker-k8s', range(1, 10), 7),
      mod('ml-systems', 'Systems Performance', 'Memory safety, ownership, and concurrency for demanding workloads.', 'cat-rust-atomics', range(1, 8), 7),
    ],
  }),
  withTotalHours({
    id: 'path-cybersecurity-specialist',
    title: 'Cybersecurity Specialist',
    category: 'Cybersecurity',
    difficulty: 'Advanced',
    description:
      'Defend systems end to end: secure APIs, databases, containers, memory-safe code, and low-level vulnerabilities.',
    technologies: ['linux', 'kubernetes', 'python', 'sql', 'rust', 'c'],
    skills: ['Networked service basics', 'OAuth & API hardening', 'Database security', 'Memory safety', 'Pointer & buffer risks', 'Secure deployment'],
    prerequisites: ['Basic programming knowledge', 'Understanding of how the web works'],
    modules: [
      mod('sec-nets', 'Networking & Service Foundations', 'Containers, services, and infrastructure building blocks.', 'cat-docker-k8s', range(1, 8), 5),
      mod('sec-api', 'Auth & API Security', 'OAuth, input validation, and defensive API design.', 'cat-fastapi-async', range(9, 12), 4),
      mod('sec-data', 'Database Security & SQL', 'Safe queries, joins, indexing, and transaction boundaries.', 'cat-sql', range(1, 8), 5),
      mod('sec-memory', 'Memory Safety & Concurrency', 'Ownership, borrowing, and race-free concurrent code.', 'cat-rust-atomics', range(1, 8), 7),
      mod('sec-pointers', 'Pointers & Vulnerabilities', 'Address handling, memory lifetimes, and common C failure modes.', 'cat-c', range(7, 14), 6),
      mod('sec-defense', 'Secure Deployment', 'Cluster operations, probes, and rollout safety.', 'cat-docker-k8s', range(9, 15), 5),
    ],
  }),
  withTotalHours({
    id: 'path-game-developer',
    title: 'Game Developer',
    category: 'Game Development',
    difficulty: 'Intermediate',
    description:
      'Create game systems with C++, game loops, memory-aware C, pathfinding graphs, and real-time JavaScript.',
    technologies: ['c-plus', 'c', 'javascript', 'cpu', 'terminal'],
    skills: ['C++ game code', 'Object-oriented systems', 'Performance & memory', 'Pathfinding with graphs', 'Real-time async tasks', 'Engine project structure'],
    prerequisites: ['Basic programming experience', 'Comfort with maths fundamentals'],
    modules: [
      mod('gd-cpp', 'C++ Fundamentals', 'Types, objects, and data handling for real-time code.', 'cat-cpp', range(1, 8), 6),
      mod('gd-oop', 'Game Systems & OOP', 'Inheritance, polymorphism, and reusable object design.', 'cat-cpp', range(9, 16), 7),
      mod('gd-memory', 'Memory & Performance in C', 'Pointers, buffers, and predictable memory access.', 'cat-c', range(1, 8), 5),
      mod('gd-graphs', 'Graphs & Pathfinding', 'BFS, DFS, shortest paths, and grid navigation models.', 'cat-graphs-dp', range(1, 8), 6),
      mod('gd-realtime', 'Real-time JavaScript', 'Async tasks, events, and efficient runtime loops.', 'cat-javascript', range(19, 24), 4),
      mod('gd-projects', 'Game Engine Mini Projects', 'Templates, STL, and ownership for small engine tasks.', 'cat-cpp', range(17, 24), 6),
    ],
  }),
  withTotalHours({
    id: 'path-devops-engineer',
    title: 'DevOps Engineer',
    category: 'DevOps & Cloud',
    difficulty: 'Intermediate',
    description:
      'Automate delivery with Docker, Kubernetes, service APIs, databases, scripting, and reliable systems practice.',
    technologies: ['kubernetes', 'linux', 'git', 'server', 'python', 'sql'],
    skills: ['Container builds', 'Kubernetes operations', 'Service health probes', 'API deployment', 'Database operations', 'Automation scripting', 'Reliability thinking'],
    prerequisites: ['Basic programming knowledge', 'Comfort with the command line'],
    modules: [
      mod('do-containers', 'Containers with Docker', 'Images, multi-stage builds, and repeatable environments.', 'cat-docker-k8s', range(1, 8), 5),
      mod('do-k8s', 'Kubernetes Operations', 'Deployments, services, probes, and traffic routing.', 'cat-docker-k8s', range(9, 15), 5),
      mod('do-api', 'Service APIs', 'Async Python services and API health for platforms.', 'cat-fastapi-async', range(1, 8), 5),
      mod('do-data', 'Database Operations', 'Indexes, migrations, transactions, and safe query patterns.', 'cat-sql', range(8, 14), 4),
      mod('do-automation', 'Automation with JavaScript', 'Async scripts, modules, collections, and testing.', 'cat-javascript', range(17, 24), 5),
      mod('do-systems', 'Systems Reliability', 'Ownership, memory safety, and concurrency fundamentals.', 'cat-rust-atomics', range(1, 8), 6),
    ],
  }),
];

export const LEARNING_PATH_BY_ID: Record<string, LearningPathDef> = Object.fromEntries(
  LEARNING_PATH_DEFS.map((p) => [p.id, p])
);

export function emptyPathProgress(): LearningPathProgress {
  return {
    enrolled: false,
    saved: false,
    completedLessons: [],
    completedModules: [],
    lastLessonKey: null,
    completedAt: null,
    certificateId: null,
  };
}

export function getPathProgress(
  progressMap: Record<string, LearningPathProgress>,
  pathId: string
): LearningPathProgress {
  return progressMap[pathId] ?? emptyPathProgress();
}

export const lessonKey = (moduleId: string, courseId: string, lessonNumber: number) =>
  `${moduleId}:${courseId}:${lessonNumber}`;

export function getPathTotalLessons(path: LearningPathDef): number {
  return path.modules.reduce((sum, m) => sum + m.lessonNumbers.length, 0);
}

export function getPathCompletedLessons(path: LearningPathDef, progress: LearningPathProgress): number {
  const done = new Set(progress.completedLessons);
  return path.modules.reduce(
    (sum, m) =>
      sum + m.lessonNumbers.filter((n) => done.has(lessonKey(m.id, m.courseId, n))).length,
    0
  );
}

export function getPathPct(path: LearningPathDef, progress: LearningPathProgress): number {
  const total = getPathTotalLessons(path);
  if (total === 0) return 0;
  return Math.round((getPathCompletedLessons(path, progress) / total) * 100);
}

export function isModuleComplete(progress: LearningPathProgress, moduleId: string): boolean {
  return progress.completedModules.includes(moduleId);
}

export function isModuleLessonsComplete(
  module: LearningPathModuleDef,
  progress: LearningPathProgress
): boolean {
  const done = new Set(progress.completedLessons);
  return module.lessonNumbers.every((n) => done.has(lessonKey(module.id, module.courseId, n)));
}

export function getModuleCompletedLessons(
  module: LearningPathModuleDef,
  progress: LearningPathProgress
): number {
  const done = new Set(progress.completedLessons);
  return module.lessonNumbers.filter((n) => done.has(lessonKey(module.id, module.courseId, n))).length;
}

/** A module is unlocked when it is the first module, already complete, or the previous module is complete. */
export function isModuleUnlocked(
  path: LearningPathDef,
  moduleIndex: number,
  progress: LearningPathProgress
): boolean {
  if (moduleIndex <= 0) return true;
  if (isModuleComplete(progress, path.modules[moduleIndex].id)) return true;
  return isModuleComplete(progress, path.modules[moduleIndex - 1].id);
}

export interface PathStats {
  totalLessons: number;
  completedLessons: number;
  totalModules: number;
  completedModules: number;
  pct: number;
  isComplete: boolean;
  currentModuleIndex: number;
  resumeModuleId: string | null;
  resumeLessonNumber: number | null;
  resumeLessonKey: string | null;
}

export function getPathStats(path: LearningPathDef, progress: LearningPathProgress): PathStats {
  const totalLessons = getPathTotalLessons(path);
  const completedLessons = getPathCompletedLessons(path, progress);
  const completedModules = path.modules.filter((m) => isModuleComplete(progress, m.id)).length;
  const pct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const isComplete =
    path.modules.length > 0 && completedModules === path.modules.length;

  let currentModuleIndex = path.modules.findIndex((m) => !isModuleComplete(progress, m.id));
  if (currentModuleIndex === -1) currentModuleIndex = path.modules.length - 1;

  let resumeModuleId: string | null = null;
  let resumeLessonNumber: number | null = null;
  let resumeLessonKey: string | null = null;

  for (let i = 0; i < path.modules.length; i++) {
    const m = path.modules[i];
    if (isModuleComplete(progress, m.id)) continue;
    resumeModuleId = m.id;
    const nextLesson = m.lessonNumbers.find(
      (n) => !progress.completedLessons.includes(lessonKey(m.id, m.courseId, n))
    );
    if (nextLesson !== undefined) {
      resumeLessonNumber = nextLesson;
      resumeLessonKey = lessonKey(m.id, m.courseId, nextLesson);
    }
    break;
  }

  if (!resumeModuleId && path.modules.length > 0) {
    const lastModule = path.modules[path.modules.length - 1];
    resumeModuleId = lastModule.id;
    resumeLessonNumber = lastModule.lessonNumbers[lastLessonIndexSafe(lastModule)];
    resumeLessonKey = lessonKey(lastModule.id, lastModule.courseId, resumeLessonNumber);
  }

  return {
    totalLessons,
    completedLessons,
    totalModules: path.modules.length,
    completedModules,
    pct,
    isComplete,
    currentModuleIndex,
    resumeModuleId,
    resumeLessonNumber,
    resumeLessonKey,
  };
}

function lastLessonIndexSafe(m: LearningPathModuleDef): number {
  return Math.max(0, m.lessonNumbers.length - 1);
}

export interface PathBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
}

export function getPathBadges(path: LearningPathDef, progress: LearningPathProgress): PathBadge[] {
  const stats = getPathStats(path, progress);
  return [
    {
      id: `${path.id}-first-steps`,
      title: 'First Steps',
      description: 'Complete your first lesson in this path.',
      icon: 'sparkles',
      earned: stats.completedLessons > 0,
    },
    {
      id: `${path.id}-module-master`,
      title: 'Module Master',
      description: 'Pass a module completion assessment.',
      icon: 'layers',
      earned: stats.completedModules > 0,
    },
    {
      id: `${path.id}-path-champion`,
      title: 'Path Champion',
      description: 'Complete every module in this path.',
      icon: 'trophy',
      earned: stats.isComplete,
    },
  ];
}

export interface ModuleLessonInfo {
  lessonNumber: number;
  key: string;
  title: string;
  estimatedMinutes: number;
  moduleName: string;
  done: boolean;
  current: boolean;
  locked: boolean;
}

/**
 * Resolve module lessons from the existing catalog course lesson generator.
 * Lesson IDs are 1-based lesson numbers inside the referenced catalog course.
 */
export function getModuleLessons(
  course: CatalogCourse,
  module: LearningPathModuleDef,
  progress: LearningPathProgress
): ModuleLessonInfo[] {
  const doneSet = new Set(progress.completedLessons);
  const firstIncompleteIndex = module.lessonNumbers.findIndex(
    (n) => !doneSet.has(lessonKey(module.id, course.id, n))
  );

  return module.lessonNumbers.map((n, index) => {
    const key = lessonKey(module.id, course.id, n);
    const done = doneSet.has(key);
    const current = !done && index === firstIncompleteIndex;
    // Reviewing a completed module keeps every lesson open.
    const locked = !done && !current && !isModuleComplete(progress, module.id);
    const content = getLessonContent(course, n);
    return {
      lessonNumber: n,
      key,
      title: content.lessonTitle,
      estimatedMinutes: content.estimatedMinutes,
      moduleName: content.moduleName,
      done,
      current,
      locked,
    };
  });
}

export interface AssessmentQuestion {
  id: string;
  lessonNumber: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

/** Builds a module completion assessment from the existing lesson quiz banks. */
export function getModuleAssessment(
  course: CatalogCourse,
  module: LearningPathModuleDef
): AssessmentQuestion[] {
  const questions: AssessmentQuestion[] = [];
  module.lessonNumbers.forEach((n) => {
    const content = getLessonContent(course, n);
    const q = content.quiz[0];
    if (!q) return;
    questions.push({
      id: `${module.id}-${n}-${q.id}`,
      lessonNumber: n,
      question: q.question,
      options: q.options,
      answerIndex: q.answerIndex,
      explanation: q.explanation,
    });
  });
  if (questions.length <= 5) return questions;
  // Evenly sample 5 questions across the module.
  const step = questions.length / 5;
  return Array.from({ length: 5 }, (_, i) => questions[Math.floor(i * step)]);
}

export function getLessonDifficultyLabel(
  course: CatalogCourse,
  lessonNumber: number
): 'Beginner' | 'Intermediate' | 'Advanced' {
  const total = course.lessonsTotal;
  const ratio = lessonNumber / Math.max(1, total);
  if (ratio <= 0.34) return 'Beginner';
  if (ratio <= 0.75) return 'Intermediate';
  return 'Advanced';
}

export { getLessonStatus };
