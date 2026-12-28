import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildCertificateShareUrl,
  calculateNextStreak,
  checkCertificateEligibility,
  computeAcademyLevel,
  computeUnlockedAchievements,
  evaluateExerciseAttempt,
  filterAndSortCourses,
  getCourseCompletion,
} from './academyLogic.ts';
import type { AcademyCourse, AcademyExercise } from '../types.ts';

function makeSampleCourse(overrides: Partial<AcademyCourse> = {}): AcademyCourse {
  return {
    id: 'javascript',
    slug: 'javascript',
    title: 'JavaScript Mastery',
    languageLabel: 'JavaScript',
    versionNote: 'ES2024',
    category: 'Beginner',
    difficulty: 'Beginner',
    format: 'Interactive Lesson',
    description: 'Complete JavaScript path.',
    instructorName: 'CreatorSpace Faculty',
    instructorRole: 'Staff Engineer',
    popularityRank: 1,
    publishedAt: '2026-10-01',
    prerequisites: [],
    outcomes: ['Master JS'],
    modules: [
      {
        id: 'm1',
        number: 1,
        title: 'Introduction',
        level: 'Beginner',
        description: 'Basics',
        lessons: [
          {
            id: 'l1',
            title: 'What is JS',
            level: 'Beginner',
            durationMin: 10,
            publishedAt: '2026-10-01',
            intro: 'Intro',
            explanation: ['Exp'],
            terminology: [],
            realWorldExamples: [],
            codeExample: { title: 'Hi', language: 'javascript', code: 'console.log(1);', walkthrough: [] },
            commonMistakes: [],
            editorLanguage: 'javascript',
            runnableInBrowser: true,
            starterCode: 'console.log(1);',
            solutionCode: 'console.log(1);',
            exercises: [],
            knowledgeCheck: {
              question: 'Q?',
              options: [{ label: 'A' }, { label: 'B' }],
              correctIndex: 0,
              explanation: 'Because A.',
            },
            summary: ['Sum'],
          },
          {
            id: 'l2',
            title: 'Variables',
            level: 'Beginner',
            durationMin: 15,
            publishedAt: '2026-10-02',
            intro: 'Intro',
            explanation: ['Exp'],
            terminology: [],
            realWorldExamples: [],
            codeExample: { title: 'Vars', language: 'javascript', code: 'const x = 1;', walkthrough: [] },
            commonMistakes: [],
            editorLanguage: 'javascript',
            runnableInBrowser: true,
            starterCode: 'const x = 1;',
            solutionCode: 'const x = 1;',
            exercises: [],
            knowledgeCheck: {
              question: 'Q2?',
              options: [{ label: 'A' }, { label: 'B' }],
              correctIndex: 1,
              explanation: 'Because B.',
            },
            summary: ['Sum'],
          },
        ],
      },
    ],
    ...overrides,
  };
}

test('getCourseCompletion computes percent and completed modules', () => {
  const course = makeSampleCourse();
  const half = getCourseCompletion(course, ['l1']);
  assert.equal(half.completed, 1);
  assert.equal(half.total, 2);
  assert.equal(half.percent, 50);
  assert.deepEqual(half.completedModuleIds, []);

  const full = getCourseCompletion(course, ['l1', 'l2']);
  assert.equal(full.percent, 100);
  assert.deepEqual(full.completedModuleIds, ['m1']);
});

test('filterAndSortCourses filters by query, category, and sorts properly', () => {
  const js = makeSampleCourse({ id: 'javascript', title: 'JavaScript', popularityRank: 1, category: 'Beginner' });
  const rust = makeSampleCourse({
    id: 'rust',
    title: 'Rust Systems',
    languageLabel: 'Rust',
    popularityRank: 5,
    category: 'Intermediate',
    difficulty: 'Intermediate',
    publishedAt: '2026-11-01',
  });
  assert.deepEqual(
    filterAndSortCourses([rust, js], { sortBy: 'popular' }).map((c) => c.id),
    ['javascript', 'rust']
  );
  assert.deepEqual(
    filterAndSortCourses([js, rust], { query: 'systems' }).map((c) => c.id),
    ['rust']
  );
  assert.deepEqual(
    filterAndSortCourses([js, rust], { category: 'Beginner' }).map((c) => c.id),
    ['javascript']
  );
});

test('evaluateExerciseAttempt grades mcq, fill_blank, match_terms, and write_code', () => {
  const mcq: AcademyExercise = {
    id: 'e1',
    type: 'mcq',
    prompt: 'Pick one',
    options: [
      { label: 'Wrong', whyWrong: 'Not right.' },
      { label: 'Right' },
    ],
    correctIndex: 1,
    explanation: 'Right is right.',
  };
  assert.equal(evaluateExerciseAttempt(mcq, { selectedOptionIndex: 0 }).correct, false);
  assert.equal(evaluateExerciseAttempt(mcq, { selectedOptionIndex: 0 }).wrongReason, 'Not right.');
  assert.equal(evaluateExerciseAttempt(mcq, { selectedOptionIndex: 1 }).correct, true);

  const blank: AcademyExercise = {
    id: 'e2',
    type: 'fill_blank',
    prompt: 'Declare constant x',
    expectedText: 'const x = 10',
    acceptablePatterns: ['const\\s+x\\s*=\\s*10'],
    explanation: 'Use const for bindings that are not reassigned.',
  };
  assert.equal(evaluateExerciseAttempt(blank, { textAnswer: 'const  x = 10' }).correct, true);
  assert.equal(evaluateExerciseAttempt(blank, { textAnswer: 'let x = 5' }).correct, false);

  const match: AcademyExercise = {
    id: 'e3',
    type: 'match_terms',
    prompt: 'Match',
    matchPairs: [
      { term: 'Array', definition: 'Ordered list' },
      { term: 'Object', definition: 'Key-value map' },
    ],
    explanation: 'Core JS types.',
  };
  assert.equal(
    evaluateExerciseAttempt(match, {
      matchedMap: { Array: 'Ordered list', Object: 'Key-value map' },
    }).correct,
    true
  );

  const code: AcademyExercise = {
    id: 'e4',
    type: 'write_code',
    prompt: 'Write sum',
    acceptablePatterns: ['function\\s+sum', 'return'],
    explanation: 'Return a + b.',
  };
  assert.equal(evaluateExerciseAttempt(code, { codeAnswer: 'function sum(a, b) { return a + b; }' }).correct, true);
  assert.equal(evaluateExerciseAttempt(code, { codeAnswer: 'const x = 1;' }).correct, false);
});

test('calculateNextStreak handles same day, consecutive day, and gaps', () => {
  assert.equal(calculateNextStreak(undefined, 0, '2026-12-28'), 1);
  assert.equal(calculateNextStreak('2026-12-28', 4, '2026-12-28'), 4);
  assert.equal(calculateNextStreak('2026-12-27', 4, '2026-12-28'), 5);
  assert.equal(calculateNextStreak('2026-12-20', 4, '2026-12-28'), 1);
});

test('checkCertificateEligibility requires both completion and passing assessment', () => {
  const course = makeSampleCourse();
  assert.equal(
    checkCertificateEligibility(course, {
      userId: 'u1',
      courseId: 'javascript',
      completedLessonIds: ['l1'],
      quizScores: { l1: 100 },
    }).eligible,
    false
  );
  assert.equal(
    checkCertificateEligibility(course, {
      userId: 'u1',
      courseId: 'javascript',
      completedLessonIds: ['l1', 'l2'],
      quizScores: { l1: 40, l2: 50 },
    }).eligible,
    false
  );
  assert.equal(
    checkCertificateEligibility(course, {
      userId: 'u1',
      courseId: 'javascript',
      completedLessonIds: ['l1', 'l2'],
      quizScores: { l1: 80, l2: 90 },
    }).eligible,
    true
  );
});

test('computeAcademyLevel, achievements, and share URL work cleanly', () => {
  assert.equal(computeAcademyLevel(0, 0), 'Beginner');
  assert.equal(computeAcademyLevel(10, 10), 'Intermediate');
  assert.equal(computeAcademyLevel(50, 50), 'Expert');

  const course = makeSampleCourse();
  const badges = computeUnlockedAchievements({
    totalCompletedLessons: 10,
    totalExercisesCompleted: 12,
    completedProjectsCount: 1,
    progressMap: {
      javascript: { userId: 'u1', courseId: 'javascript', completedLessonIds: ['l1', 'l2'] },
    },
    courses: [course],
    visitedCourseCount: 5,
  });
  assert.ok(badges.includes('first-lesson'));
  assert.ok(badges.includes('first-project'));
  assert.ok(badges.includes('ten-lessons'));
  assert.ok(badges.includes('js-beginner'));
  assert.ok(badges.includes('academy-explorer'));
  assert.equal(
    buildCertificateShareUrl('https://creatorspace.dev/', 'cert 123'),
    'https://creatorspace.dev/?cert=cert%20123'
  );
});
