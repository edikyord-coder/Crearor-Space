import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { Plus, Trash2 } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import type { AcademyLevel, AcademyTrackCategory, InstructorCourseRecord } from '../../types';

export function InstructorStudioView() {
  const { user, profile, openAuthModal } = useAuth();
  const [myCourses, setMyCourses] = useState<InstructorCourseRecord[]>([]);
  const [title, setTitle] = useState('');
  const [languageLabel, setLanguageLabel] = useState('JavaScript');
  const [category, setCategory] = useState<AcademyTrackCategory>('Beginner');
  const [difficulty, setDifficulty] = useState<AcademyLevel>('Beginner');
  const [description, setDescription] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonCode, setLessonCode] = useState('console.log("Hello Academy!");');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [quizA, setQuizA] = useState('');
  const [quizB, setQuizB] = useState('');
  const [draftLessons, setDraftLessons] = useState<
    InstructorCourseRecord['modules'][number]['lessons']
  >([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      setMyCourses([]);
      return;
    }
    getDocs(query(collection(db, 'instructorCourses'), where('ownerId', '==', user.uid), limit(30)))
      .then((snap) => {
        setMyCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as InstructorCourseRecord));
      })
      .catch(() => setMyCourses([]));
  }, [user]);

  const addLessonDraft = () => {
    if (!lessonTitle.trim()) return;
    setDraftLessons((prev) => [
      ...prev,
      {
        id: `l-${Date.now()}`,
        title: lessonTitle.trim(),
        durationMin: 12,
        summary: lessonSummary.trim() || 'Practical lesson walkthrough.',
        codeExample: lessonCode.trim(),
        quizQuestion: quizQuestion.trim() || 'Did you test the code example?',
        quizOptions: [quizA.trim() || 'Yes', quizB.trim() || 'Review again'],
        correctIndex: 0,
      },
    ]);
    setLessonTitle('');
    setLessonSummary('');
    setQuizQuestion('');
    setQuizA('');
    setQuizB('');
  };

  const submitCourse = async (targetStatus: 'draft' | 'pending_review') => {
    if (!user) {
      openAuthModal();
      return;
    }
    if (title.trim().length < 3 || description.trim().length < 10) return;
    setSaving(true);
    try {
      const modules = [
        {
          id: 'mod-1',
          title: `${title.trim()} Fundamentals`,
          level: difficulty,
          lessons:
            draftLessons.length > 0
              ? draftLessons
              : [
                  {
                    id: 'l-init',
                    title: 'Course Introduction',
                    durationMin: 10,
                    summary: description.trim().slice(0, 120),
                    codeExample: lessonCode.trim(),
                    quizQuestion: 'What is the main focus of this course?',
                    quizOptions: [title.trim(), 'Unrelated topic'],
                    correctIndex: 0,
                  },
                ],
        },
      ];
      const ref = await addDoc(collection(db, 'instructorCourses'), {
        ownerId: user.uid,
        ownerName: profile?.displayName || user.displayName || 'Instructor',
        title: title.trim(),
        languageLabel: languageLabel.trim(),
        category,
        difficulty,
        description: description.trim(),
        modules,
        status: targetStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMyCourses((prev) => [
        {
          id: ref.id,
          ownerId: user.uid,
          ownerName: profile?.displayName || user.displayName || 'Instructor',
          title: title.trim(),
          languageLabel: languageLabel.trim(),
          category,
          difficulty,
          description: description.trim(),
          modules,
          status: targetStatus,
        },
        ...prev,
      ]);
      setTitle('');
      setDescription('');
      setDraftLessons([]);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'instructorCourses');
    } finally {
      setSaving(false);
    }
  };

  const removeCourse = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'instructorCourses', id));
      setMyCourses((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `instructorCourses/${id}`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Instructor Course Studio</h2>
          <p className="text-xs text-zinc-500">
            Author lessons, code examples, and quizzes. Submitted courses enter admin review before publishing publicly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Course title (min 3 chars)"
            aria-label="Course title"
            className="h-9 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
          />
          <input
            type="text"
            value={languageLabel}
            onChange={(e) => setLanguageLabel(e.target.value)}
            placeholder="Primary language"
            aria-label="Primary language"
            className="h-9 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
          />
          <select
            aria-label="Course category"
            value={category}
            onChange={(e) => setCategory(e.target.value as AcademyTrackCategory)}
            className="h-9 px-2 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Web Development">Web Development</option>
            <option value="Advanced Topics">Advanced Topics</option>
          </select>
          <select
            aria-label="Course difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as AcademyLevel)}
            className="h-9 px-2 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
          >
            <option value="Beginner">Beginner</option>
            <option value="Elementary">Elementary</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Course description and outcomes (min 10 chars)..."
          aria-label="Course description"
          className="w-full p-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
        />

        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] p-4 space-y-3">
          <p className="text-xs font-semibold text-zinc-900 dark:text-white">Add Module Lesson</p>
          <input
            type="text"
            value={lessonTitle}
            onChange={(e) => setLessonTitle(e.target.value)}
            placeholder="Lesson title"
            className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-white dark:bg-[#15151D] text-zinc-900 dark:text-white"
          />
          <input
            type="text"
            value={lessonSummary}
            onChange={(e) => setLessonSummary(e.target.value)}
            placeholder="Short lesson summary"
            className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-white dark:bg-[#15151D] text-zinc-900 dark:text-white"
          />
          <textarea
            rows={3}
            value={lessonCode}
            onChange={(e) => setLessonCode(e.target.value)}
            placeholder="Code example"
            className="w-full p-2.5 text-xs font-mono rounded-lg border border-zinc-300 dark:border-white/10 bg-white dark:bg-[#15151D] text-zinc-900 dark:text-white"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={quizQuestion}
              onChange={(e) => setQuizQuestion(e.target.value)}
              placeholder="Quiz question"
              className="h-8 px-2 text-xs rounded border border-zinc-300 dark:border-white/10 bg-white dark:bg-[#15151D] text-zinc-900 dark:text-white"
            />
            <input
              type="text"
              value={quizA}
              onChange={(e) => setQuizA(e.target.value)}
              placeholder="Correct option"
              className="h-8 px-2 text-xs rounded border border-zinc-300 dark:border-white/10 bg-white dark:bg-[#15151D] text-zinc-900 dark:text-white"
            />
            <input
              type="text"
              value={quizB}
              onChange={(e) => setQuizB(e.target.value)}
              placeholder="Distractor option"
              className="h-8 px-2 text-xs rounded border border-zinc-300 dark:border-white/10 bg-white dark:bg-[#15151D] text-zinc-900 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={addLessonDraft}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-300 dark:border-white/15 text-zinc-800 dark:text-zinc-200 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lesson to Draft ({draftLessons.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving || title.trim().length < 3 || description.trim().length < 10}
            onClick={() => void submitCourse('draft')}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-zinc-300 dark:border-white/15 text-zinc-800 dark:text-zinc-200 disabled:opacity-50 cursor-pointer"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving || title.trim().length < 3 || description.trim().length < 10}
            onClick={() => void submitCourse('pending_review')}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Submitting...' : 'Submit for Admin Review'}
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 space-y-4">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Your Submitted Courses</h3>
        {!user ? (
          <p className="text-xs text-zinc-500">Sign in to draft and manage instructor courses.</p>
        ) : myCourses.length === 0 ? (
          <p className="text-xs text-zinc-500">No instructor courses submitted yet.</p>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-white/8">
            {myCourses.map((c) => (
              <div key={c.id} className="py-3 flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">{c.title}</p>
                  <p className="text-[11px] text-zinc-500">
                    {c.languageLabel} · {c.difficulty} · Status: {c.status}
                  </p>
                  {c.reviewerNote && (
                    <p className="text-[11px] text-amber-500">Reviewer note: {c.reviewerNote}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void removeCourse(c.id)}
                  aria-label={`Delete course ${c.title}`}
                  className="p-1.5 text-zinc-400 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
