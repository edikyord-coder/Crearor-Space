import type {
  AcademyCourse,
  AcademyExercise,
  AcademyFormat,
  AcademyLevel,
  AcademyLesson,
  AcademyProgressRecord,
  AcademyStatsRecord,
  AcademyTrackCategory,
} from '../types';

export interface FlattenedLesson {
  moduleId: string;
  moduleNumber: number;
  moduleTitle: string;
  lesson: AcademyLesson;
  index: number;
}

export function flattenCourseLessons(course: AcademyCourse): FlattenedLesson[] {
  const result: FlattenedLesson[] = [];
  let idx = 0;
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      result.push({
        moduleId: mod.id,
        moduleNumber: mod.number,
        moduleTitle: mod.title,
        lesson,
        index: idx++,
      });
    }
  }
  return result;
}

export function getCourseTotalMinutes(course: AcademyCourse): number {
  return flattenCourseLessons(course).reduce((sum, item) => sum + item.lesson.durationMin, 0);
}

export function getCourseCompletion(
  course: AcademyCourse,
  completedLessonIds: string[] = []
): {
  completed: number;
  total: number;
  percent: number;
  completedModuleIds: string[];
} {
  const completedSet = new Set(completedLessonIds);
  const all = flattenCourseLessons(course);
  const total = all.length;
  const completed = all.filter((item) => completedSet.has(item.lesson.id)).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  const completedModuleIds = course.modules
    .filter((mod) => mod.lessons.length > 0 && mod.lessons.every((l) => completedSet.has(l.id)))
    .map((mod) => mod.id);

  return { completed, total, percent, completedModuleIds };
}

export interface CourseFilterOptions {
  query?: string;
  category?: AcademyTrackCategory | 'All';
  difficulty?: AcademyLevel | 'All';
  language?: string;
  durationBucket?: 'All' | 'short' | 'medium' | 'long';
  format?: AcademyFormat | 'All';
  sortBy?: 'popular' | 'recent' | 'lessons' | 'title';
}

export function filterAndSortCourses(
  courses: AcademyCourse[],
  options: CourseFilterOptions
): AcademyCourse[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const filtered = courses.filter((course) => {
    if (options.category && options.category !== 'All' && course.category !== options.category) {
      return false;
    }
    if (options.difficulty && options.difficulty !== 'All' && course.difficulty !== options.difficulty) {
      return false;
    }
    if (
      options.language &&
      options.language !== 'All' &&
      course.languageLabel.toLowerCase() !== options.language.toLowerCase()
    ) {
      return false;
    }
    if (options.format && options.format !== 'All' && course.format !== options.format) {
      return false;
    }
    if (options.durationBucket && options.durationBucket !== 'All') {
      const hours = getCourseTotalMinutes(course) / 60;
      if (options.durationBucket === 'short' && hours > 2.5) return false;
      if (options.durationBucket === 'medium' && (hours <= 2.5 || hours > 6)) return false;
      if (options.durationBucket === 'long' && hours <= 6) return false;
    }
    if (q) {
      const haystack = [
        course.title,
        course.languageLabel,
        course.category,
        course.difficulty,
        course.description,
        course.instructorName,
        ...course.modules.map((m) => m.title),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sortBy = options.sortBy ?? 'popular';
  return [...filtered].sort((a, b) => {
    if (sortBy === 'popular') return a.popularityRank - b.popularityRank;
    if (sortBy === 'recent') return b.publishedAt.localeCompare(a.publishedAt);
    if (sortBy === 'lessons') {
      return flattenCourseLessons(b).length - flattenCourseLessons(a).length;
    }
    return a.title.localeCompare(b.title);
  });
}

export interface ExerciseAttemptInput {
  selectedOptionIndex?: number;
  textAnswer?: string;
  codeAnswer?: string;
  matchedMap?: Record<string, string>;
}

export interface ExerciseEvaluationResult {
  correct: boolean;
  correctAnswerLabel: string;
  explanation: string;
  wrongReason?: string;
}

export function evaluateExerciseAttempt(
  exercise: AcademyExercise,
  input: ExerciseAttemptInput
): ExerciseEvaluationResult {
  if (
    exercise.type === 'mcq' ||
    exercise.type === 'find_error' ||
    exercise.type === 'predict_output'
  ) {
    const options = exercise.options ?? [];
    const correctIndex = exercise.correctIndex ?? 0;
    const picked = input.selectedOptionIndex ?? -1;
    const correct = picked === correctIndex;
    const wrongOpt = !correct && picked >= 0 ? options[picked] : undefined;
    return {
      correct,
      correctAnswerLabel: options[correctIndex]?.label ?? '',
      explanation: exercise.explanation,
      wrongReason: wrongOpt?.whyWrong,
    };
  }

  if (exercise.type === 'fill_blank') {
    const raw = (input.textAnswer ?? '').trim().replace(/\s+/g, ' ');
    const expected = (exercise.expectedText ?? '').trim().replace(/\s+/g, ' ');
    const patterns = exercise.acceptablePatterns ?? [];
    const matchesExpected = expected.length > 0 && raw.toLowerCase() === expected.toLowerCase();
    const matchesPattern = patterns.some((pat) => {
      try {
        return new RegExp(pat, 'i').test(raw);
      } catch {
        return raw.toLowerCase().includes(pat.toLowerCase());
      }
    });
    const correct = matchesExpected || matchesPattern;
    return {
      correct,
      correctAnswerLabel: expected,
      explanation: exercise.explanation,
      wrongReason: correct
        ? undefined
        : raw.length === 0
        ? 'Enter a code fragment before checking your answer.'
        : `"${raw}" does not match the expected syntax for this blank.`,
    };
  }

  if (exercise.type === 'match_terms') {
    const pairs = exercise.matchPairs ?? [];
    const matched = input.matchedMap ?? {};
    const allCorrect =
      pairs.length > 0 &&
      pairs.every((pair) => (matched[pair.term] ?? '').trim() === pair.definition.trim());
    return {
      correct: allCorrect,
      correctAnswerLabel: pairs.map((p) => `${p.term} → ${p.definition}`).join('; '),
      explanation: exercise.explanation,
      wrongReason: allCorrect
        ? undefined
        : 'One or more terms are paired with the wrong definition.',
    };
  }

  // write_code | debug_program | mini_project
  const code = (input.codeAnswer ?? '').trim();
  const patterns = exercise.acceptablePatterns ?? [];
  if (code.length < 10) {
    return {
      correct: false,
      correctAnswerLabel: 'Complete implementation in the editor',
      explanation: exercise.explanation,
      wrongReason: 'Your solution looks too short. Write the required logic before submitting.',
    };
  }
  const passedAll =
    patterns.length === 0
      ? code.length >= 20
      : patterns.every((pat) => {
          try {
            return new RegExp(pat, 'is').test(code);
          } catch {
            return code.toLowerCase().includes(pat.toLowerCase());
          }
        });
  return {
    correct: passedAll,
    correctAnswerLabel: exercise.expectedText || 'Passing implementation matching lesson requirements',
    explanation: exercise.explanation,
    wrongReason: passedAll
      ? undefined
      : 'Your code is missing one or more required statements, identifiers, or outputs. Compare with the hint or solution.',
  };
}

export function calculateNextStreak(
  lastActiveDateIso: string | undefined,
  currentStreak: number,
  todayIso: string
): number {
  if (!lastActiveDateIso) return 1;
  if (lastActiveDateIso === todayIso) return Math.max(1, currentStreak);

  const prev = new Date(`${lastActiveDateIso}T00:00:00Z`).getTime();
  const now = new Date(`${todayIso}T00:00:00Z`).getTime();
  if (Number.isNaN(prev) || Number.isNaN(now)) return 1;
  const diffDays = Math.round((now - prev) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) return Math.max(1, currentStreak) + 1;
  if (diffDays < 0) return Math.max(1, currentStreak);
  return 1;
}

export function computeAcademyLevel(
  totalLessonsCompleted: number,
  totalExercisesCompleted: number
): AcademyLevel {
  const score = totalLessonsCompleted * 2 + totalExercisesCompleted;
  if (score >= 120) return 'Expert';
  if (score >= 60) return 'Advanced';
  if (score >= 25) return 'Intermediate';
  if (score >= 8) return 'Elementary';
  return 'Beginner';
}

export function computeAverageQuizScore(quizScores: Record<string, number> | undefined): number {
  if (!quizScores) return 0;
  const vals = Object.values(quizScores).filter((v) => typeof v === 'number' && !Number.isNaN(v));
  if (vals.length === 0) return 0;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function checkCertificateEligibility(
  course: AcademyCourse,
  progress: AcademyProgressRecord | undefined
): {
  eligible: boolean;
  completionPercent: number;
  averageScore: number;
  reason: string;
} {
  if (!progress) {
    return {
      eligible: false,
      completionPercent: 0,
      averageScore: 0,
      reason: 'Complete all lessons and pass the knowledge checks (70%+) to earn this certificate.',
    };
  }
  const { percent, completed, total } = getCourseCompletion(course, progress.completedLessonIds);
  const avgScore = computeAverageQuizScore(progress.quizScores);
  const meetsCompletion = total > 0 && completed >= total;
  const meetsScore = avgScore >= 70 || progress.assessmentPassed === true;

  if (!meetsCompletion) {
    return {
      eligible: false,
      completionPercent: percent,
      averageScore: avgScore,
      reason: `Complete all ${total} lessons (${completed}/${total} done).`,
    };
  }
  if (!meetsScore) {
    return {
      eligible: false,
      completionPercent: percent,
      averageScore: avgScore,
      reason: `Pass lesson knowledge checks with at least 70% average (currently ${avgScore}%).`,
    };
  }
  return {
    eligible: true,
    completionPercent: 100,
    averageScore: Math.max(70, avgScore),
    reason: 'Ready to claim your verified CreatorSpace Academy certificate.',
  };
}

export function computeUnlockedAchievements(params: {
  totalCompletedLessons: number;
  totalExercisesCompleted: number;
  completedProjectsCount: number;
  progressMap: Record<string, AcademyProgressRecord>;
  courses: AcademyCourse[];
  visitedCourseCount: number;
}): string[] {
  const unlocked: string[] = [];
  if (params.totalCompletedLessons >= 1) unlocked.push('first-lesson');
  if (params.completedProjectsCount >= 1) unlocked.push('first-project');
  if (params.totalCompletedLessons >= 10) unlocked.push('ten-lessons');

  const jsProgress = params.progressMap['javascript'];
  const jsCourse = params.courses.find((c) => c.id === 'javascript');
  if (jsCourse && jsProgress) {
    const beginnerLessons = jsCourse.modules
      .filter((m) => m.level === 'Beginner')
      .flatMap((m) => m.lessons.map((l) => l.id));
    if (
      beginnerLessons.length > 0 &&
      beginnerLessons.every((id) => jsProgress.completedLessonIds.includes(id))
    ) {
      unlocked.push('js-beginner');
    }
  }

  const pyProgress = params.progressMap['python'];
  const pyCourse = params.courses.find((c) => c.id === 'python');
  if (pyCourse && pyProgress) {
    const interLessons = pyCourse.modules
      .filter((m) => m.level === 'Intermediate')
      .flatMap((m) => m.lessons.map((l) => l.id));
    if (
      interLessons.length > 0 &&
      interLessons.every((id) => pyProgress.completedLessonIds.includes(id))
    ) {
      unlocked.push('py-intermediate');
    }
  }

  if (params.totalExercisesCompleted >= 100) unlocked.push('hundred-exercises');
  if (params.visitedCourseCount >= 5) unlocked.push('academy-explorer');

  return unlocked;
}

export function getRecommendedCourses(
  courses: AcademyCourse[],
  progressMap: Record<string, AcademyProgressRecord>,
  stats: AcademyStatsRecord | null,
  limit = 4
): AcademyCourse[] {
  const startedIds = new Set(
    Object.values(progressMap)
      .filter((p) => p.completedLessonIds.length > 0)
      .map((p) => p.courseId)
  );
  const completedIds = new Set(
    courses
      .filter((c) => {
        const p = progressMap[c.id];
        return p && getCourseCompletion(c, p.completedLessonIds).percent === 100;
      })
      .map((c) => c.id)
  );
  const userLevel = stats?.level ?? 'Beginner';

  return [...courses]
    .filter((c) => !completedIds.has(c.id))
    .sort((a, b) => {
      const aStarted = startedIds.has(a.id) ? 0 : 1;
      const bStarted = startedIds.has(b.id) ? 0 : 1;
      if (aStarted !== bStarted) return aStarted - bStarted;
      const aLevelMatch = a.difficulty === userLevel ? 0 : 1;
      const bLevelMatch = b.difficulty === userLevel ? 0 : 1;
      if (aLevelMatch !== bLevelMatch) return aLevelMatch - bLevelMatch;
      return a.popularityRank - b.popularityRank;
    })
    .slice(0, limit);
}

export function buildCertificateShareUrl(origin: string, certId: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/?cert=${encodeURIComponent(certId)}`;
}
