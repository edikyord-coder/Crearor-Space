import { JAVASCRIPT_COURSE } from './javascriptCourse';
import { BEGINNER_AND_CORE_COURSES } from './beginnerAndCore';
import { WEB_AND_ADVANCED_COURSES } from './webAndAdvanced';
import { ACADEMY_PROJECTS } from './projects';
import { flattenCourseLessons, getCourseTotalMinutes } from '../../lib/academyLogic';
import type {
  AcademyCourse,
  AcademyFormat,
  AcademyLevel,
  AcademyTrackCategory,
  AchievementDef,
} from '../../types';

export const ACADEMY_TRACKS: AcademyCourse[] = [
  JAVASCRIPT_COURSE,
  ...BEGINNER_AND_CORE_COURSES,
  ...WEB_AND_ADVANCED_COURSES,
].sort((a, b) => a.popularityRank - b.popularityRank);

export { ACADEMY_PROJECTS };

export const ACADEMY_TRACK_CATEGORIES: Array<AcademyTrackCategory | 'All'> = [
  'All',
  'Beginner',
  'Intermediate',
  'Web Development',
  'Advanced Topics',
];

export const ACADEMY_LEVELS: Array<AcademyLevel | 'All'> = [
  'All',
  'Beginner',
  'Elementary',
  'Intermediate',
  'Advanced',
  'Expert',
];

export const ACADEMY_FORMATS: Array<AcademyFormat | 'All'> = [
  'All',
  'Interactive Lesson',
  'Guided Guide',
  'Project Lab',
  'Architecture Reference',
];

export const ACADEMY_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-lesson',
    title: 'First Lesson',
    description: 'Completed your very first CreatorSpace Academy lesson.',
    criteriaLabel: 'Complete 1 lesson',
  },
  {
    id: 'first-project',
    title: 'First Project',
    description: 'Completed every checklist item in a guided Academy project.',
    criteriaLabel: 'Finish 1 guided project',
  },
  {
    id: 'ten-lessons',
    title: '10 Lessons Completed',
    description: 'Built momentum across ten structured programming lessons.',
    criteriaLabel: 'Complete 10 lessons',
  },
  {
    id: 'js-beginner',
    title: 'JavaScript Beginner',
    description: 'Finished all Beginner-level modules in the JavaScript Complete Path.',
    criteriaLabel: 'Finish JS Beginner modules',
  },
  {
    id: 'py-intermediate',
    title: 'Python Intermediate',
    description: 'Completed the Intermediate module of Python 3.12.',
    criteriaLabel: 'Finish Python Intermediate module',
  },
  {
    id: 'hundred-exercises',
    title: '100 Coding Exercises',
    description: 'Solved 100 interactive coding checks and exercises.',
    criteriaLabel: 'Complete 100 exercises',
  },
  {
    id: 'academy-explorer',
    title: 'Academy Explorer',
    description: 'Explored lessons across five or more distinct language tracks.',
    criteriaLabel: 'Visit 5+ tracks',
  },
];

export function getTrackById(id: string): AcademyCourse | undefined {
  return ACADEMY_TRACKS.find((c) => c.id === id);
}

export function getAcademyTotals() {
  const totalTracks = ACADEMY_TRACKS.length;
  const totalModules = ACADEMY_TRACKS.reduce((sum, c) => sum + c.modules.length, 0);
  const totalLessons = ACADEMY_TRACKS.reduce((sum, c) => sum + flattenCourseLessons(c).length, 0);
  const totalHours = Math.round(
    ACADEMY_TRACKS.reduce((sum, c) => sum + getCourseTotalMinutes(c), 0) / 60
  );
  return { totalTracks, totalModules, totalLessons, totalHours };
}

export function getRecentlyAddedLessons(limit = 6) {
  return ACADEMY_TRACKS.flatMap((course) =>
    flattenCourseLessons(course).map((item) => ({
      course,
      ...item,
    }))
  )
    .sort((a, b) => b.lesson.publishedAt.localeCompare(a.lesson.publishedAt))
    .slice(0, limit);
}
