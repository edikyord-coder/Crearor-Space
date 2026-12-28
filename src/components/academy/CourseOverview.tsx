import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  Play,
  Star,
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import {
  checkCertificateEligibility,
  flattenCourseLessons,
  getCourseCompletion,
  getCourseTotalMinutes,
} from '../../lib/academyLogic';
import type {
  AcademyCourse,
  AcademyLesson,
  AcademyProgressRecord,
  CourseReviewRecord,
} from '../../types';

interface CourseOverviewProps {
  course: AcademyCourse;
  progress?: AcademyProgressRecord;
  hasCertificate: boolean;
  onBack: () => void;
  onStartLesson: (course: AcademyCourse, lesson: AcademyLesson) => void;
  onOpenDiscussions: (courseId: string) => void;
  onClaimCertificate: (course: AcademyCourse, scorePercent: number, lessonsCompleted: number) => Promise<void>;
}

export function CourseOverview({
  course,
  progress,
  hasCertificate,
  onBack,
  onStartLesson,
  onOpenDiscussions,
  onClaimCertificate,
}: CourseOverviewProps) {
  const { user, profile, openAuthModal } = useAuth();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    [course.modules[0]?.id ?? '']: true,
  });
  const [reviews, setReviews] = useState<CourseReviewRecord[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const completedSet = new Set(progress?.completedLessonIds ?? []);
  const stats = getCourseCompletion(course, progress?.completedLessonIds);
  const eligibility = checkCertificateEligibility(course, progress);
  const totalMin = getCourseTotalMinutes(course);
  const allLessons = flattenCourseLessons(course);

  useEffect(() => {
    let active = true;
    getDocs(
      query(
        collection(db, 'courseReviews'),
        where('courseId', '==', course.id),
        orderBy('createdAt', 'desc'),
        limit(20)
      )
    )
      .then((snap) => {
        if (!active) return;
        setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CourseReviewRecord));
      })
      .catch(() => {
        // Keep UI graceful if composite index is still building
      });
    return () => {
      active = false;
    };
  }, [course.id]);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    const clean = comment.trim();
    if (clean.length < 3) return;
    setSavingReview(true);
    try {
      const ref = await addDoc(collection(db, 'courseReviews'), {
        courseId: course.id,
        userId: user.uid,
        userName: profile?.displayName || user.displayName || 'Creator',
        rating,
        comment: clean,
        createdAt: serverTimestamp(),
      });
      setReviews((prev) => [
        {
          id: ref.id,
          courseId: course.id,
          userId: user.uid,
          userName: profile?.displayName || user.displayName || 'Creator',
          rating,
          comment: clean,
        },
        ...prev,
      ]);
      setComment('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'courseReviews');
    } finally {
      setSavingReview(false);
    }
  };

  const handleClaim = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    setClaiming(true);
    try {
      await onClaimCertificate(course, eligibility.averageScore, allLessons.length);
    } finally {
      setClaiming(false);
    }
  };

  const nextLesson =
    allLessons.find((item) => !completedSet.has(item.lesson.id))?.lesson ?? allLessons[0]?.lesson;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalog
      </button>

      {/* Course Header */}
      <section className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 sm:p-8 flex flex-col lg:flex-row justify-between gap-6">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {course.category === course.difficulty
              ? `${course.difficulty} · ${course.versionNote}`
              : `${course.category} · ${course.difficulty} · ${course.versionNote}`}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
            {course.title}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">{course.description}</p>
          <p className="text-xs text-zinc-500">
            Instructor: <strong className="text-zinc-800 dark:text-zinc-200">{course.instructorName}</strong> ({course.instructorRole})
            {' · '}{course.modules.length} modules · {allLessons.length} lessons · ~{Math.max(1, Math.round(totalMin / 60))}h
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {nextLesson && (
              <button
                type="button"
                onClick={() => onStartLesson(course, nextLesson)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {stats.completed > 0 ? 'Continue Learning' : 'Start First Lesson'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenDiscussions(course.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-zinc-300 dark:border-white/15 hover:border-violet-500 text-zinc-800 dark:text-zinc-200 rounded-lg cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {course.languageLabel} Discussion Space
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] p-5 min-w-[260px] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-500 dark:text-zinc-400">Your Progress</span>
            <span className="font-semibold text-zinc-900 dark:text-white tabular-nums">{stats.percent}%</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
            <div className="h-full bg-[#8B5CF6]" style={{ width: `${stats.percent}%` }} />
          </div>
          <p className="text-[11px] text-zinc-500 tabular-nums">
            {stats.completed} / {stats.total} lessons · Avg quiz: {eligibility.averageScore}%
          </p>
          <div className="pt-2 border-t border-zinc-200 dark:border-white/10 space-y-2">
            <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-500" />
              Certificate Status
            </p>
            <p className="text-[11px] text-zinc-500 leading-relaxed">{eligibility.reason}</p>
            {hasCertificate ? (
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Certificate already issued!</p>
            ) : (
              <button
                type="button"
                disabled={!eligibility.eligible || claiming}
                onClick={() => void handleClaim()}
                className="w-full py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white cursor-pointer disabled:cursor-not-allowed"
              >
                {claiming ? 'Issuing...' : 'Claim Certificate'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Outcomes & Prerequisites */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-2">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">What You Will Build &amp; Learn</h3>
          <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 list-disc pl-4">
            {course.outcomes.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-2">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Prerequisites</h3>
          <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 list-disc pl-4">
            {course.prerequisites.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Expandable Modules Accordion */}
      <section className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-white/10">
          <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Complete Curriculum</h3>
        </div>
        <div className="divide-y divide-zinc-200 dark:divide-white/8">
          {course.modules.map((mod) => {
            const isOpen = Boolean(expanded[mod.id]);
            const modDone = mod.lessons.filter((l) => completedSet.has(l.id)).length;
            return (
              <div key={mod.id}>
                <button
                  type="button"
                  onClick={() => setExpanded((p) => ({ ...p, [mod.id]: !isOpen }))}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-zinc-50 dark:hover:bg-white/[0.02] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs text-zinc-500">
                        Module {mod.number} · {mod.level}
                      </p>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{mod.title}</p>
                    </div>
                  </div>
                  <span className="text-xs text-zinc-500 tabular-nums shrink-0">
                    {modDone} / {mod.lessons.length} done
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-4 space-y-2">
                    <p className="text-xs text-zinc-500 pl-7 mb-2">{mod.description}</p>
                    {mod.lessons.map((lesson) => {
                      const done = completedSet.has(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => onStartLesson(course, lesson)}
                          className="w-full flex items-center justify-between gap-3 pl-7 pr-3 py-2.5 rounded-lg border border-zinc-200 dark:border-white/8 bg-zinc-50 dark:bg-[#0B0B0F] hover:border-violet-500/60 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                done ? 'text-emerald-500' : 'text-zinc-400 dark:text-zinc-600'
                              }`}
                            />
                            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
                              {lesson.title}
                            </span>
                          </div>
                          <span className="text-[11px] text-zinc-500 tabular-nums shrink-0">
                            {lesson.durationMin} min
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Course Reviews */}
      <section className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 space-y-4">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Learner Reviews</h3>
        <form onSubmit={(e) => void submitReview(e)} className="space-y-3">
          <div className="flex items-center gap-2">
            <label htmlFor="review-rating" className="text-xs text-zinc-500">
              Rating:
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="h-8 px-2 text-xs rounded border border-zinc-300 dark:border-white/15 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} / 5
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share what helped you most in this track..."
            aria-label="Course review comment"
            className="w-full p-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={savingReview || comment.trim().length < 3}
            className="px-4 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-50 text-white rounded-lg cursor-pointer"
          >
            {savingReview ? 'Submitting...' : 'Post Review'}
          </button>
        </form>

        {reviews.length === 0 ? (
          <p className="text-xs text-zinc-500">No reviews yet. Complete a lesson and share your feedback.</p>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-white/8">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-3 space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-zinc-900 dark:text-white">{rev.userName}</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-500 tabular-nums">
                    <Star className="w-3 h-3 fill-current" />
                    {rev.rating}
                  </span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
