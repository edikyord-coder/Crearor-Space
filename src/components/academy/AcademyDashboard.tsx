import React from 'react';
import { Award, ArrowRight, Flame, Play, Search, Target, TrendingUp } from 'lucide-react';
import {
  flattenCourseLessons,
  getCourseCompletion,
  getCourseTotalMinutes,
  getRecommendedCourses,
} from '../../lib/academyLogic';
import { getAcademyTotals, getRecentlyAddedLessons } from '../../data/academy';
import type {
  AcademyCourse,
  AcademyProgressRecord,
  AcademyStatsRecord,
  CertificateRecord,
} from '../../types';

interface AcademyDashboardProps {
  courses: AcademyCourse[];
  progressMap: Record<string, AcademyProgressRecord>;
  stats: AcademyStatsRecord | null;
  certificates: CertificateRecord[];
  userName: string | null;
  onSearchSubmit: (query: string) => void;
  onOpenCourse: (course: AcademyCourse) => void;
  onResumeLesson: (course: AcademyCourse, lessonId?: string) => void;
  onOpenTab: (tab: 'courses' | 'projects' | 'certificates' | 'discussions' | 'teach') => void;
  onUpdateDailyGoal: (minutes: number) => void;
}

export function AcademyDashboard({
  courses,
  progressMap,
  stats,
  certificates,
  userName,
  onSearchSubmit,
  onOpenCourse,
  onResumeLesson,
  onOpenTab,
  onUpdateDailyGoal,
}: AcademyDashboardProps) {
  const [searchText, setSearchText] = React.useState('');
  const totals = getAcademyTotals();
  const recentLessons = getRecentlyAddedLessons(6);
  const recommended = getRecommendedCourses(courses, progressMap, stats, 4);

  const inProgressCourses = courses.filter((c) => {
    const p = progressMap[c.id];
    if (!p || p.completedLessonIds.length === 0) return false;
    return getCourseCompletion(c, p.completedLessonIds).percent < 100;
  });

  const completedCourses = courses.filter((c) => {
    const p = progressMap[c.id];
    return p && getCourseCompletion(c, p.completedLessonIds).percent === 100;
  });

  const continueCourse = inProgressCourses[0] ?? courses[0];
  const continueProgress = progressMap[continueCourse.id];
  const continuePct = getCourseCompletion(continueCourse, continueProgress?.completedLessonIds).percent;

  const dailyGoal = stats?.dailyGoalMinutes ?? 20;
  const todayMin = stats?.todayMinutes ?? 0;
  const goalPct = Math.min(100, Math.round((todayMin / Math.max(1, dailyGoal)) * 100));
  const totalLessonsDone = Object.values(progressMap).reduce(
    (sum, p) => sum + p.completedLessonIds.length,
    0
  );

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            CreatorSpace Academy · {totals.totalTracks} tracks · {totals.totalModules} modules · {totals.totalLessons} lessons
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            {userName ? `Welcome back, ${userName}` : 'Build real software engineering fluency'}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Progress from Beginner to Expert across 34 languages and technologies with interactive Monaco editors, multi-type coding exercises, guided projects, and verifiable certificates.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit(searchText);
            }}
            className="flex flex-wrap gap-2 pt-1"
          >
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search JavaScript, Python, Rust, SQL, React..."
                aria-label="Search Academy courses"
                className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
            >
              Search Courses
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] p-5 min-w-[260px] space-y-3">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {inProgressCourses.length > 0 ? 'Continue Learning' : 'Recommended Starting Point'}
          </p>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">{continueCourse.title}</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {continuePct}% complete · {continueCourse.difficulty}
            </p>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
            <div className="h-full bg-[#8B5CF6] transition-all" style={{ width: `${continuePct}%` }} />
          </div>
          <button
            type="button"
            onClick={() => onResumeLesson(continueCourse, continueProgress?.lastLessonId)}
            aria-label={`Continue learning ${continueCourse.title}`}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {continuePct > 0 ? 'Continue Learning' : 'Start Flagship Track'}
          </button>
        </div>
      </section>

      {/* Personal Learning Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {stats?.streakDays ?? 0} days
          </p>
          <p className="text-[11px] text-zinc-500">Current level: {stats?.level ?? 'Beginner'}</p>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Daily Goal</span>
            <Target className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {todayMin} / {dailyGoal} min
          </p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
              <div className="h-full bg-violet-500" style={{ width: `${goalPct}%` }} />
            </div>
            <select
              aria-label="Daily learning goal minutes"
              value={dailyGoal}
              onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
              className="text-[11px] bg-transparent border border-zinc-300 dark:border-white/10 rounded px-1 py-0.5 text-zinc-700 dark:text-zinc-300"
            >
              {[15, 20, 30, 45, 60].map((m) => (
                <option key={m} value={m} className="bg-white dark:bg-[#15151D]">
                  {m}m
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Lessons Completed</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {totalLessonsDone}
          </p>
          <p className="text-[11px] text-zinc-500 tabular-nums">
            {completedCourses.length} courses completed
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Certificates Earned</span>
            <Award className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-white tabular-nums">
            {certificates.length}
          </p>
          <button
            type="button"
            onClick={() => onOpenTab('certificates')}
            className="text-[11px] text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
          >
            View certificates &amp; badges
          </button>
        </div>
      </section>

      {/* Recommended Courses */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">Recommended For You</h3>
          <button
            type="button"
            onClick={() => onOpenTab('courses')}
            className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
          >
            Browse all {courses.length} tracks
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommended.map((course) => {
            const prog = getCourseCompletion(course, progressMap[course.id]?.completedLessonIds);
            const hrs = Math.max(1, Math.round(getCourseTotalMinutes(course) / 60));
            return (
              <div
                key={course.id}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-1.5">
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {course.category === course.difficulty
                      ? course.difficulty
                      : `${course.category} · ${course.difficulty}`}
                  </p>
                  <h4 className="text-base font-semibold text-zinc-900 dark:text-white">{course.title}</h4>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">{course.description}</p>
                </div>
                <div className="space-y-2.5 pt-2 border-t border-zinc-200 dark:border-white/8">
                  <p className="text-[11px] text-zinc-500 tabular-nums">
                    {flattenCourseLessons(course).length} lessons · ~{hrs}h · {prog.percent}%
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(course)}
                    aria-label={`Open ${course.title}`}
                    className="w-full py-2 text-xs font-semibold bg-zinc-900 dark:bg-white/10 hover:bg-violet-600 dark:hover:bg-[#8B5CF6] text-white rounded-lg transition-colors cursor-pointer"
                  >
                    {prog.percent > 0 ? 'Continue Track' : 'Explore Track'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Programming Languages Grid (all 34 quick chips as unboxed buttons) */}
      <section className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">All 34 Language &amp; Technology Paths</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Jump straight into Beginner, Intermediate, Web Development, or Advanced engineering tracks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTab('projects')}
            className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
          >
            Guided Projects →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {courses.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => onOpenCourse(course)}
              className="text-left px-3 py-2 rounded-lg border border-zinc-200 dark:border-white/8 bg-zinc-50 dark:bg-[#0B0B0F] hover:border-violet-500/60 transition-colors cursor-pointer"
            >
              <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{course.languageLabel}</p>
              <p className="text-[11px] text-zinc-500 truncate">{course.difficulty}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Recently Added Lessons & Completed Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 space-y-4">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Recently Added Lessons</h3>
          <div className="divide-y divide-zinc-200 dark:divide-white/8">
            {recentLessons.map(({ course, lesson }) => (
              <div key={lesson.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">{lesson.title}</p>
                  <p className="text-xs text-zinc-500">
                    {course.languageLabel} · {lesson.level} · {lesson.durationMin} min
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onResumeLesson(course, lesson.id)}
                  aria-label={`Open lesson ${lesson.title}`}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-300 dark:border-white/15 hover:border-violet-500 text-zinc-800 dark:text-zinc-200 cursor-pointer"
                >
                  Open Lesson
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-4 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 space-y-4">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Completed Courses</h3>
          {completedCourses.length === 0 ? (
            <p className="text-xs text-zinc-500 leading-relaxed">
              Finish every lesson and pass knowledge checks (70%+) in any track to earn a downloadable PDF certificate.
            </p>
          ) : (
            <div className="space-y-3">
              {completedCourses.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-zinc-900 dark:text-white truncate">{c.title}</span>
                  <span className="text-emerald-600 dark:text-emerald-400">100%</span>
                </div>
              ))}
            </div>
          )}
          <div className="pt-3 border-t border-zinc-200 dark:border-white/8 space-y-2">
            <button
              type="button"
              onClick={() => onOpenTab('discussions')}
              className="w-full py-2 text-xs font-medium rounded-lg border border-zinc-300 dark:border-white/10 hover:border-violet-500 text-zinc-800 dark:text-zinc-200 cursor-pointer"
            >
              Join Language Discussions
            </button>
            <button
              type="button"
              onClick={() => onOpenTab('teach')}
              className="w-full py-2 text-xs font-medium rounded-lg border border-zinc-300 dark:border-white/10 hover:border-violet-500 text-zinc-800 dark:text-zinc-200 cursor-pointer"
            >
              Publish a Course as Instructor
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
