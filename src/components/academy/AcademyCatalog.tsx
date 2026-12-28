import React, { useMemo } from 'react';
import { BookOpen, Search } from 'lucide-react';
import {
  filterAndSortCourses,
  flattenCourseLessons,
  getCourseCompletion,
  getCourseTotalMinutes,
} from '../../lib/academyLogic';
import {
  ACADEMY_FORMATS,
  ACADEMY_LEVELS,
  ACADEMY_TRACK_CATEGORIES,
} from '../../data/academy';
import type {
  AcademyCourse,
  AcademyFormat,
  AcademyLevel,
  AcademyProgressRecord,
  AcademyTrackCategory,
} from '../../types';

interface AcademyCatalogProps {
  courses: AcademyCourse[];
  progressMap: Record<string, AcademyProgressRecord>;
  query: string;
  onQueryChange: (q: string) => void;
  category: AcademyTrackCategory | 'All';
  onCategoryChange: (c: AcademyTrackCategory | 'All') => void;
  difficulty: AcademyLevel | 'All';
  onDifficultyChange: (d: AcademyLevel | 'All') => void;
  durationBucket: 'All' | 'short' | 'medium' | 'long';
  onDurationChange: (b: 'All' | 'short' | 'medium' | 'long') => void;
  format: AcademyFormat | 'All';
  onFormatChange: (f: AcademyFormat | 'All') => void;
  sortBy: 'popular' | 'recent' | 'lessons' | 'title';
  onSortChange: (s: 'popular' | 'recent' | 'lessons' | 'title') => void;
  onOpenCourse: (course: AcademyCourse) => void;
}

export function AcademyCatalog({
  courses,
  progressMap,
  query,
  onQueryChange,
  category,
  onCategoryChange,
  difficulty,
  onDifficultyChange,
  durationBucket,
  onDurationChange,
  format,
  onFormatChange,
  sortBy,
  onSortChange,
  onOpenCourse,
}: AcademyCatalogProps) {
  const filtered = useMemo(
    () =>
      filterAndSortCourses(courses, {
        query,
        category,
        difficulty,
        durationBucket,
        format,
        sortBy,
      }),
    [courses, query, category, difficulty, durationBucket, format, sortBy]
  );

  const resetFilters = () => {
    onQueryChange('');
    onCategoryChange('All');
    onDifficultyChange('All');
    onDurationChange('All');
    onFormatChange('All');
    onSortChange('popular');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search language, topic, module, or instructor..."
              aria-label="Filter Academy catalog"
              className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <select
            aria-label="Filter by difficulty"
            value={difficulty}
            onChange={(e) => onDifficultyChange(e.target.value as AcademyLevel | 'All')}
            className="h-10 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-800 dark:text-zinc-200"
          >
            {ACADEMY_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl === 'All' ? 'All Difficulties' : lvl}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by duration"
            value={durationBucket}
            onChange={(e) =>
              onDurationChange(e.target.value as 'All' | 'short' | 'medium' | 'long')
            }
            className="h-10 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-800 dark:text-zinc-200"
          >
            <option value="All">Any Duration</option>
            <option value="short">Short (≤ 2.5h)</option>
            <option value="medium">Medium (2.5–6h)</option>
            <option value="long">Deep Dive (&gt; 6h)</option>
          </select>

          <select
            aria-label="Filter by format"
            value={format}
            onChange={(e) => onFormatChange(e.target.value as AcademyFormat | 'All')}
            className="h-10 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-800 dark:text-zinc-200"
          >
            {ACADEMY_FORMATS.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt === 'All' ? 'All Formats' : fmt}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort courses"
            value={sortBy}
            onChange={(e) =>
              onSortChange(e.target.value as 'popular' | 'recent' | 'lessons' | 'title')
            }
            className="h-10 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-800 dark:text-zinc-200"
          >
            <option value="popular">Most Popular</option>
            <option value="recent">Recently Published</option>
            <option value="lessons">Most Lessons</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {ACADEMY_TRACK_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  category === cat
                    ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white'
                    : 'bg-zinc-50 dark:bg-[#0B0B0F] border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <p className="text-xs text-zinc-500 tabular-nums">
            Showing {filtered.length} of {courses.length} tracks
            {(query || category !== 'All' || difficulty !== 'All' || durationBucket !== 'All' || format !== 'All') && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-2 text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-12 text-center space-y-2">
          <BookOpen className="w-6 h-6 text-zinc-400 mx-auto" />
          <p className="text-sm font-medium text-zinc-900 dark:text-white">No courses match your filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((course) => {
            const lessonCount = flattenCourseLessons(course).length;
            const totalMin = getCourseTotalMinutes(course);
            const hrs = totalMin >= 60 ? `${(totalMin / 60).toFixed(1)}h` : `${totalMin}m`;
            const prog = getCourseCompletion(course, progressMap[course.id]?.completedLessonIds);

            return (
              <article
                key={course.id}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2.5">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {course.category === course.difficulty
                      ? `${course.difficulty} · ${course.format}`
                      : `${course.category} · ${course.difficulty} · ${course.format}`}
                  </p>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{course.title}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{course.description}</p>
                  <p className="text-[11px] text-zinc-500">
                    Instructor: {course.instructorName} · {course.versionNote}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-zinc-200 dark:border-white/8">
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                    <span>
                      {course.modules.length} modules · {lessonCount} lessons · {hrs}
                    </span>
                    <span>{prog.percent}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                    <div className="h-full bg-[#8B5CF6]" style={{ width: `${prog.percent}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(course)}
                    aria-label={`${prog.completed > 0 ? 'Continue' : 'Start'} ${course.title}`}
                    className="w-full py-2 px-4 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg transition-colors cursor-pointer"
                  >
                    {prog.completed > 0 ? 'Continue Course' : 'Start Course'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
