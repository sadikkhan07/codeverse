export interface Topic { id: string; title: string; lessons: string[]; }
export interface LangCurriculum { language: string; topics: Topic[]; }

export const CURRICULA: Record<string, LangCurriculum> = {
  python: {
    language: 'Python',
    topics: [
      { id: 'intro', title: 'Introduction to Python', lessons: ['Hello World', 'Variables', 'Data types'] },
      { id: 'control', title: 'Control Flow', lessons: ['if/else', 'for loops', 'while loops'] },
      { id: 'functions', title: 'Functions', lessons: ['def', 'args/kwargs', 'lambda'] },
      { id: 'collections', title: 'Collections', lessons: ['list', 'tuple', 'dict', 'set'] },
      { id: 'oop', title: 'OOP', lessons: ['class', 'inheritance', 'polymorphism'] },
    ],
  },
  javascript: {
    language: 'JavaScript',
    topics: [
      { id: 'intro', title: 'Introduction', lessons: ['Variables', 'Types', 'Operators'] },
      { id: 'functions', title: 'Functions', lessons: ['declarations', 'arrow', 'closures'] },
      { id: 'async', title: 'Async', lessons: ['callbacks', 'promises', 'async/await'] },
      { id: 'dom', title: 'DOM', lessons: ['selectors', 'events', 'manipulation'] },
    ],
  },
};

export function getCurriculum(key: string): LangCurriculum | null {
  return CURRICULA[key] ?? null;
}