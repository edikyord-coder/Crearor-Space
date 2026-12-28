import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Moon, Sun } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  calculateNextStreak,
  computeAcademyLevel,
  computeAverageQuizScore,
  computeUnlockedAchievements,
  flattenCourseLessons,
  getCourseCompletion,
} from '../lib/academyLogic';
import { ACADEMY_PROJECTS, ACADEMY_TRACKS } from '../data/academy';
import { AcademyDashboard } from './academy/AcademyDashboard';
import { AcademyCatalog } from './academy/AcademyCatalog';
import { CourseOverview } from './academy/CourseOverview';
import { LessonPlayer } from './academy/LessonPlayer';
import { AcademyProjectsView } from './academy/AcademyProjectsView';
import { CertificatesView } from './academy/CertificatesView';
import { AcademyCommunityTab } from './academy/AcademyCommunityTab';
import { InstructorStudioView } from './academy/InstructorStudioView';
import type {
  AcademyCourse,
  AcademyFormat,
  AcademyLevel,
  AcademyLesson,
  AcademyProgressRecord,
  AcademyProjectProgressRecord,
  AcademyStatsRecord,
  AcademyTrackCategory,
  CertificateRecord,
  InstructorCourseRecord,
} from '../types';

type AcademyTab = 'overview' | 'courses' | 'projects' | 'certificates' | 'discussions' | 'teach';

const TAB_ITEMS: Array<{ id: AcademyTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'courses', label: 'Courses' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'discussions', label: 'Discussions' },
  { id: 'teach', label: 'Teach' },
];

function instructorToCourse(rec: InstructorCourseRecord): AcademyCourse {
  return {
    id: rec.id,
    slug: rec.id,
    title: rec.title,
    languageLabel: rec.languageLabel,
    versionNote: 'Community Course',
    category: rec.category,
    difficulty: rec.difficulty,
    format: 'Guided Guide',
    description: rec.description,
    instructorName: rec.ownerName,
    instructorRole: 'Community Instructor',
    popularityRank: 100,
    publishedAt: new Date().toISOString().slice(0, 10),
    prerequisites: ['See lesson overview'],
    outcomes: [`Complete ${rec.title}`],
    isCommunityCourse: true,
    modules: rec.modules.map((m, mi) => ({
      id: m.id,
      number: mi + 1,
      title: m.title,
      level: m.level,
      description: `${rec.languageLabel} module`,
      lessons: m.lessons.map((l) => ({
        id: `${rec.id}_${l.id}`,
        title: l.title,
        level: m.level,
        durationMin: l.durationMin,
        publishedAt: new Date().toISOString().slice(0, 10),
        intro: l.summary,
        explanation: [l.summary],
        terminology: [],
        realWorldExamples: [],
        codeExample: { title: 'Example', language: 'javascript', code: l.codeExample, walkthrough: [] },
        commonMistakes: [],
        editorLanguage: 'javascript',
        runnableInBrowser: true,
        starterCode: l.codeExample,
        solutionCode: l.codeExample,
        exercises: [],
        knowledgeCheck: {
          question: l.quizQuestion,
          options: l.quizOptions.map((label) => ({ label })),
          correctIndex: l.correctIndex,
          explanation: 'Community instructor quiz check.',
        },
        summary: [l.summary],
      })),
    })),
  };
}

export function AcademyView({ initialCertId }: { initialCertId?: string | null }) {
  const { user, profile, authReady, openAuthModal } = useAuth();
  const [tab, setTab] = useState<AcademyTab>(initialCertId ? 'certificates' : 'overview');
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.documentElement.classList.contains('dark');
  });

  // Navigation inside courses
  const [activeCourse, setActiveCourse] = useState<AcademyCourse | null>(null);
  const [activeLesson, setActiveLesson] = useState<AcademyLesson | null>(null);
  const [discussionCourseId, setDiscussionCourseId] = useState<string | undefined>(undefined);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<AcademyTrackCategory | 'All'>('All');
  const [difficulty, setDifficulty] = useState<AcademyLevel | 'All'>('All');
  const [durationBucket, setDurationBucket] = useState<'All' | 'short' | 'medium' | 'long'>('All');
  const [format, setFormat] = useState<AcademyFormat | 'All'>('All');
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'lessons' | 'title'>('popular');

  // Firestore-backed state
  const [communityCourses, setCommunityCourses] = useState<AcademyCourse[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, AcademyProgressRecord>>({});
  const [projectProgressMap, setProjectProgressMap] = useState<
    Record<string, AcademyProjectProgressRecord>
  >({});
  const [stats, setStats] = useState<AcademyStatsRecord | null>(null);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [sharedCert, setSharedCert] = useState<CertificateRecord | null>(null);

  const toggleTheme = () => {
    setIsDarkTheme((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next);
      }
      return next;
    });
  };

  // Load published community instructor courses
  useEffect(() => {
    getDocs(
      query(collection(db, 'instructorCourses'), where('status', '==', 'published'), limit(20))
    )
      .then((snap) => {
        setCommunityCourses(
          snap.docs.map((d) => instructorToCourse({ id: d.id, ...d.data() } as InstructorCourseRecord))
        );
      })
      .catch(() => {
        setCommunityCourses([]);
      });
  }, []);

  // Load shared public certificate if ?cert=<id>
  useEffect(() => {
    if (!initialCertId) return;
    getDoc(doc(db, 'certificates', initialCertId))
      .then((snap) => {
        if (snap.exists()) {
          setSharedCert({ id: snap.id, ...snap.data() } as CertificateRecord);
          setTab('certificates');
        }
      })
      .catch(() => {
        // Invalid or unavailable cert ID
      });
  }, [initialCertId]);

  // Load authenticated user's Academy records
  useEffect(() => {
    if (!authReady || !user) {
      setProgressMap({});
      setProjectProgressMap({});
      setStats(null);
      setCertificates([]);
      return;
    }
    let active = true;
    Promise.all([
      getDocs(query(collection(db, 'courseProgress'), where('userId', '==', user.uid), limit(60))),
      getDocs(query(collection(db, 'academyProjectProgress'), where('userId', '==', user.uid), limit(40))),
      getDocs(query(collection(db, 'certificates'), where('userId', '==', user.uid), limit(40))),
      getDoc(doc(db, 'academyStats', user.uid)),
    ])
      .then(([progSnap, projSnap, certSnap, statsSnap]) => {
        if (!active) return;
        const pMap: Record<string, AcademyProgressRecord> = {};
        progSnap.docs.forEach((d) => {
          const data = d.data() as AcademyProgressRecord;
          if (data.courseId) pMap[data.courseId] = data;
        });
        setProgressMap(pMap);

        const prMap: Record<string, AcademyProjectProgressRecord> = {};
        projSnap.docs.forEach((d) => {
          const data = d.data() as AcademyProjectProgressRecord;
          if (data.projectId) prMap[data.projectId] = data;
        });
        setProjectProgressMap(prMap);

        setCertificates(
          certSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CertificateRecord)
        );

        if (statsSnap.exists()) {
          setStats(statsSnap.data() as AcademyStatsRecord);
        }
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'academy_user_data'));

    return () => {
      active = false;
    };
  }, [authReady, user]);

  const allCourses = useMemo(
    () => [...ACADEMY_TRACKS, ...communityCourses],
    [communityCourses]
  );

  const persistStats = useCallback(
    async (patch: Partial<AcademyStatsRecord> & { addMinutes?: number; addExercise?: number; visitCourseId?: string }) => {
      if (!user) return;
      const todayIso = new Date().toISOString().slice(0, 10);
      const prev = stats;
      const nextStreak = calculateNextStreak(prev?.lastActiveDate, prev?.streakDays ?? 0, todayIso);
      const nextTodayMin =
        prev?.lastActiveDate === todayIso
          ? (prev.todayMinutes ?? 0) + (patch.addMinutes ?? 0)
          : patch.addMinutes ?? 0;
      const nextTotalMin = (prev?.totalMinutes ?? 0) + (patch.addMinutes ?? 0);
      const nextTotalEx = (prev?.totalExercisesCompleted ?? 0) + (patch.addExercise ?? 0);
      const visitedSet = new Set(prev?.visitedCourseIds ?? []);
      if (patch.visitCourseId) visitedSet.add(patch.visitCourseId);
      const totalLessonsDone = Object.values(progressMap).reduce(
        (sum, p) => sum + p.completedLessonIds.length,
        0
      );

      const nextStats: AcademyStatsRecord = {
        userId: user.uid,
        dailyGoalMinutes: patch.dailyGoalMinutes ?? prev?.dailyGoalMinutes ?? 20,
        streakDays: nextStreak,
        lastActiveDate: todayIso,
        totalMinutes: nextTotalMin,
        totalExercisesCompleted: nextTotalEx,
        todayMinutes: nextTodayMin,
        level: computeAcademyLevel(totalLessonsDone, nextTotalEx),
        visitedCourseIds: Array.from(visitedSet).slice(0, 60),
      };
      try {
        await setDoc(doc(db, 'academyStats', user.uid), {
          ...nextStats,
          updatedAt: serverTimestamp(),
        });
        setStats(nextStats);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `academyStats/${user.uid}`);
      }
    },
    [user, stats, progressMap]
  );

  const saveCourseProgress = useCallback(
    async (course: AcademyCourse, nextRec: AcademyProgressRecord) => {
      if (!user) return;
      const progressId = `${user.uid}_${course.id}`;
      try {
        await setDoc(doc(db, 'courseProgress', progressId), {
          userId: user.uid,
          courseId: course.id,
          completedLessonIds: nextRec.completedLessonIds,
          completedModuleIds: nextRec.completedModuleIds ?? [],
          quizScores: nextRec.quizScores ?? {},
          exerciseResults: nextRec.exerciseResults ?? {},
          learningMinutes: nextRec.learningMinutes ?? 0,
          lastLessonId: nextRec.lastLessonId ?? '',
          bestScore: nextRec.bestScore ?? 0,
          assessmentPassed: nextRec.assessmentPassed ?? false,
          updatedAt: serverTimestamp(),
        });
        setProgressMap((prev) => ({ ...prev, [course.id]: nextRec }));
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `courseProgress/${progressId}`);
      }
    },
    [user]
  );

  const handleOpenCourse = (course: AcademyCourse) => {
    setActiveCourse(course);
    setActiveLesson(null);
    if (user) {
      void persistStats({ visitCourseId: course.id });
    }
  };

  const handleOpenLesson = (course: AcademyCourse, lesson: AcademyLesson) => {
    setActiveCourse(course);
    setActiveLesson(lesson);
    if (user) {
      void persistStats({ visitCourseId: course.id });
    }
  };

  const handleResumeLesson = (course: AcademyCourse, lessonId?: string) => {
    const all = flattenCourseLessons(course);
    const target =
      (lessonId ? all.find((i) => i.lesson.id === lessonId)?.lesson : undefined) ?? all[0]?.lesson;
    if (target) handleOpenLesson(course, target);
  };

  const handleCompleteLesson = async (lesson: AcademyLesson) => {
    if (!activeCourse) return;
    if (!user) {
      openAuthModal();
      return;
    }
    const existing = progressMap[activeCourse.id];
    const completedIds = Array.from(
      new Set([...(existing?.completedLessonIds ?? []), lesson.id])
    );
    const comp = getCourseCompletion(activeCourse, completedIds);
    const quizScores = existing?.quizScores ?? {};
    const avg = computeAverageQuizScore(quizScores);
    const nextRec: AcademyProgressRecord = {
      userId: user.uid,
      courseId: activeCourse.id,
      completedLessonIds: completedIds,
      completedModuleIds: comp.completedModuleIds,
      quizScores,
      exerciseResults: existing?.exerciseResults ?? {},
      learningMinutes: (existing?.learningMinutes ?? 0) + lesson.durationMin,
      lastLessonId: lesson.id,
      bestScore: Math.max(existing?.bestScore ?? 0, avg),
      assessmentPassed: avg >= 70,
    };
    await saveCourseProgress(activeCourse, nextRec);
    await persistStats({ addMinutes: lesson.durationMin, visitCourseId: activeCourse.id });
  };

  const handleSaveQuizScore = async (lessonId: string, scorePercent: number) => {
    if (!activeCourse || !user) return;
    const existing = progressMap[activeCourse.id];
    const quizScores = {
      ...(existing?.quizScores ?? {}),
      [lessonId]: Math.max(existing?.quizScores?.[lessonId] ?? 0, scorePercent),
    };
    const avg = computeAverageQuizScore(quizScores);
    const nextRec: AcademyProgressRecord = {
      userId: user.uid,
      courseId: activeCourse.id,
      completedLessonIds: existing?.completedLessonIds ?? [],
      completedModuleIds: existing?.completedModuleIds ?? [],
      quizScores,
      exerciseResults: existing?.exerciseResults ?? {},
      learningMinutes: existing?.learningMinutes ?? 0,
      lastLessonId: lessonId,
      bestScore: Math.max(existing?.bestScore ?? 0, avg),
      assessmentPassed: avg >= 70,
    };
    await saveCourseProgress(activeCourse, nextRec);
  };

  const handleSaveExerciseResult = async (exerciseId: string, correct: boolean) => {
    if (!activeCourse || !user) return;
    const existing = progressMap[activeCourse.id];
    const wasAlreadyPassed = Boolean(existing?.exerciseResults?.[exerciseId]);
    const exerciseResults = {
      ...(existing?.exerciseResults ?? {}),
      [exerciseId]: wasAlreadyPassed || correct,
    };
    const nextRec: AcademyProgressRecord = {
      userId: user.uid,
      courseId: activeCourse.id,
      completedLessonIds: existing?.completedLessonIds ?? [],
      completedModuleIds: existing?.completedModuleIds ?? [],
      quizScores: existing?.quizScores ?? {},
      exerciseResults,
      learningMinutes: existing?.learningMinutes ?? 0,
      lastLessonId: activeLesson?.id ?? '',
      bestScore: existing?.bestScore ?? 0,
      assessmentPassed: existing?.assessmentPassed ?? false,
    };
    await saveCourseProgress(activeCourse, nextRec);
    if (correct && !wasAlreadyPassed) {
      await persistStats({ addExercise: 1 });
    }
  };

  const handleClaimCertificate = async (
    course: AcademyCourse,
    scorePercent: number,
    lessonsCompleted: number
  ) => {
    if (!user) {
      openAuthModal();
      return;
    }
    const issuedDateIso = new Date().toISOString().slice(0, 10);
    const recipientName = profile?.displayName || user.displayName || 'CreatorSpace Learner';
    try {
      const ref = await addDoc(collection(db, 'certificates'), {
        userId: user.uid,
        recipientName,
        courseId: course.id,
        courseTitle: course.title,
        languageLabel: course.languageLabel,
        scorePercent: Math.max(70, Math.min(100, Math.round(scorePercent))),
        lessonsCompleted,
        issuedDateIso,
        createdAt: serverTimestamp(),
      });
      setCertificates((prev) => [
        {
          id: ref.id,
          userId: user.uid,
          recipientName,
          courseId: course.id,
          courseTitle: course.title,
          languageLabel: course.languageLabel,
          scorePercent: Math.max(70, Math.min(100, Math.round(scorePercent))),
          lessonsCompleted,
          issuedDateIso,
        },
        ...prev,
      ]);
      setActiveCourse(null);
      setActiveLesson(null);
      setTab('certificates');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'certificates');
    }
  };

  const unlockedAchievements = useMemo(() => {
    const totalCompletedLessons = Object.values(progressMap).reduce(
      (sum, p) => sum + p.completedLessonIds.length,
      0
    );
    const completedProjectsCount = Object.values(projectProgressMap).filter(
      (p) => p.completed
    ).length;
    return computeUnlockedAchievements({
      totalCompletedLessons,
      totalExercisesCompleted: stats?.totalExercisesCompleted ?? 0,
      completedProjectsCount,
      progressMap,
      courses: allCourses,
      visitedCourseCount: (stats?.visitedCourseIds ?? []).length,
    });
  }, [progressMap, projectProgressMap, stats, allCourses]);

  return (
    <div className="space-y-6 rounded-2xl p-1 sm:p-2 bg-zinc-50 dark:bg-transparent text-zinc-900 dark:text-zinc-100 transition-colors">
      {/* Academy Header & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-4">
        <div className="space-y-0.5">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            CreatorSpace Academy
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            34 programming paths · Interactive Monaco labs · Guided projects · Verifiable certificates
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Academy sections">
            {TAB_ITEMS.map((item) => {
              const selected = !activeCourse && tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveCourse(null);
                    setActiveLesson(null);
                    setTab(item.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-white/10 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDarkTheme ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkTheme ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/10 cursor-pointer"
          >
            {isDarkTheme ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Active Lesson or Course Overview */}
      {activeCourse && activeLesson ? (
        <LessonPlayer
          course={activeCourse}
          lesson={activeLesson}
          progress={progressMap[activeCourse.id]}
          isDarkTheme={isDarkTheme}
          onBack={() => setActiveLesson(null)}
          onNavigateLesson={(next) => handleOpenLesson(activeCourse, next)}
          onCompleteLesson={handleCompleteLesson}
          onSaveQuizScore={handleSaveQuizScore}
          onSaveExerciseResult={handleSaveExerciseResult}
        />
      ) : activeCourse ? (
        <CourseOverview
          course={activeCourse}
          progress={progressMap[activeCourse.id]}
          hasCertificate={certificates.some((c) => c.courseId === activeCourse.id)}
          onBack={() => setActiveCourse(null)}
          onStartLesson={handleOpenLesson}
          onOpenDiscussions={(cid) => {
            setActiveCourse(null);
            setDiscussionCourseId(cid);
            setTab('discussions');
          }}
          onClaimCertificate={handleClaimCertificate}
        />
      ) : (
        <>
          {tab === 'overview' && (
            <AcademyDashboard
              courses={allCourses}
              progressMap={progressMap}
              stats={stats}
              certificates={certificates}
              userName={profile?.displayName ?? user?.displayName ?? null}
              onSearchSubmit={(q) => {
                setSearchQuery(q);
                setTab('courses');
              }}
              onOpenCourse={handleOpenCourse}
              onResumeLesson={handleResumeLesson}
              onOpenTab={(next) => setTab(next)}
              onUpdateDailyGoal={(m) => void persistStats({ dailyGoalMinutes: m })}
            />
          )}

          {tab === 'courses' && (
            <AcademyCatalog
              courses={allCourses}
              progressMap={progressMap}
              query={searchQuery}
              onQueryChange={setSearchQuery}
              category={category}
              onCategoryChange={setCategory}
              difficulty={difficulty}
              onDifficultyChange={setDifficulty}
              durationBucket={durationBucket}
              onDurationChange={setDurationBucket}
              format={format}
              onFormatChange={setFormat}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onOpenCourse={handleOpenCourse}
            />
          )}

          {tab === 'projects' && (
            <AcademyProjectsView
              projects={ACADEMY_PROJECTS}
              progressMap={projectProgressMap}
              isDarkTheme={isDarkTheme}
              onUpdateProgress={(pid, rec) =>
                setProjectProgressMap((prev) => ({ ...prev, [pid]: rec }))
              }
            />
          )}

          {tab === 'certificates' && (
            <CertificatesView
              certificates={certificates}
              unlockedAchievementIds={unlockedAchievements}
              sharedCert={sharedCert}
            />
          )}

          {tab === 'discussions' && (
            <AcademyCommunityTab courses={allCourses} initialCourseId={discussionCourseId} />
          )}

          {tab === 'teach' && <InstructorStudioView />}
        </>
      )}
    </div>
  );
}
