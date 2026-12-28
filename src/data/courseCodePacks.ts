import type { LessonExercise, LessonSectionExample } from './courseContent';

export interface ExerciseSpec {
  title: string;
  problem: string;
  requirements: string[];
  exampleInput?: string;
  expectedOutput: string;
  hints: string[];
  starterCode: string;
  explanation: string;
}

export interface TopicPackSpec {
  example: LessonSectionExample;
  secondExample?: LessonSectionExample;
  challengeCode?: string;
  easy: ExerciseSpec;
  medium: ExerciseSpec;
  hard: ExerciseSpec;
}

export interface TopicCodePack {
  examples: LessonSectionExample[];
  exercises: LessonExercise[];
}

/** Shorthand for an authored worked example. */
export const ex = (title: string, code: string, output: string, explanation: string, why: string): LessonSectionExample => ({
  title, code, language: '', explanation, output, why,
});

/** Shorthand for an authored practice exercise specification. */
export const exr = (
  title: string,
  problem: string,
  requirements: string[],
  expectedOutput: string,
  hints: string[],
  starterCode: string,
  explanation: string,
  exampleInput?: string
): ExerciseSpec => ({ title, problem, requirements, expectedOutput, hints, starterCode, explanation, exampleInput });

const difficultyOf = (spec: ExerciseSpec, difficulty: LessonExercise['difficulty'], solution: string): LessonExercise => ({
  title: spec.title,
  difficulty,
  problem: spec.problem,
  requirements: spec.requirements,
  exampleInput: spec.exampleInput,
  expectedOutput: spec.expectedOutput,
  hints: spec.hints,
  starterCode: spec.starterCode,
  solution,
  explanation: spec.explanation,
});

/** Turns an authored topic specification into worked examples and graded practice exercises. */
export function buildTopicPack(spec: TopicPackSpec): TopicCodePack {
  const examples = [spec.example, ...(spec.secondExample ? [spec.secondExample] : [])];
  return {
    examples,
    exercises: [
      difficultyOf(spec.easy, 'Easy', spec.example.code),
      difficultyOf(spec.medium, 'Medium', spec.secondExample?.code ?? spec.example.code),
      difficultyOf(spec.hard, 'Hard', spec.challengeCode ?? spec.secondExample?.code ?? spec.example.code),
    ],
  };
}
