import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { Flag, MessageSquare, Trash2 } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import type { AcademyCourse, AcademyDiscussionPost } from '../../types';

interface AcademyCommunityTabProps {
  courses: AcademyCourse[];
  initialCourseId?: string;
}

export function AcademyCommunityTab({ courses, initialCourseId }: AcademyCommunityTabProps) {
  const { user, profile, isAdmin, openAuthModal } = useAuth();
  const [selectedCourseId, setSelectedCourseId] = useState(initialCourseId || 'all');
  const [posts, setPosts] = useState<AcademyDiscussionPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState<AcademyDiscussionPost['kind']>('question');
  const [postCourseId, setPostCourseId] = useState(initialCourseId || courses[0]?.id || 'javascript');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportedIds, setReportedIds] = useState<string[]>([]);

  useEffect(() => {
    if (initialCourseId) {
      setSelectedCourseId(initialCourseId);
      setPostCourseId(initialCourseId);
    }
  }, [initialCourseId]);

  useEffect(() => {
    setLoading(true);
    getDocs(query(collection(db, 'academyDiscussions'), orderBy('createdAt', 'desc'), limit(40)))
      .then((snap) => {
        setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AcademyDiscussionPost));
      })
      .catch(() => {
        setPosts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    selectedCourseId === 'all' ? posts : posts.filter((p) => p.courseId === selectedCourseId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    const course = courses.find((c) => c.id === postCourseId);
    if (!course || title.trim().length < 3 || body.trim().length < 5) return;
    setSubmitting(true);
    try {
      const ref = await addDoc(collection(db, 'academyDiscussions'), {
        courseId: course.id,
        languageLabel: course.languageLabel,
        authorId: user.uid,
        authorName: profile?.displayName || user.displayName || 'Creator',
        authorUsername: profile?.username || 'member',
        kind,
        title: title.trim(),
        body: body.trim(),
        codeSnippet: codeSnippet.trim(),
        repliesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setPosts((prev) => [
        {
          id: ref.id,
          courseId: course.id,
          languageLabel: course.languageLabel,
          authorId: user.uid,
          authorName: profile?.displayName || user.displayName || 'Creator',
          authorUsername: profile?.username || 'member',
          kind,
          title: title.trim(),
          body: body.trim(),
          codeSnippet: codeSnippet.trim(),
          repliesCount: 0,
        },
        ...prev,
      ]);
      setTitle('');
      setBody('');
      setCodeSnippet('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'academyDiscussions');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (postId: string) => {
    try {
      await deleteDoc(doc(db, 'academyDiscussions', postId));
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `academyDiscussions/${postId}`);
    }
  };

  const handleReport = async (postId: string) => {
    if (!user) {
      openAuthModal();
      return;
    }
    try {
      await addDoc(collection(db, 'reports'), {
        reporterId: user.uid,
        targetType: 'discussion',
        targetId: postId,
        reason: 'Academy discussion review requested',
        details: 'Flagged by learner inside Academy Discussions.',
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setReportedIds((p) => [...p, postId]);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reports');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Start a Discussion</h2>
          <p className="text-xs text-zinc-500">Ask questions, share code snippets, or discuss lesson concepts.</p>
        </div>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <select
              aria-label="Discussion language track"
              value={postCourseId}
              onChange={(e) => setPostCourseId(e.target.value)}
              className="h-9 px-2 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.languageLabel}
                </option>
              ))}
            </select>
            <select
              aria-label="Discussion post type"
              value={kind}
              onChange={(e) => setKind(e.target.value as AcademyDiscussionPost['kind'])}
              className="h-9 px-2 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
            >
              <option value="question">Question</option>
              <option value="snippet">Code Snippet</option>
              <option value="project">Project Share</option>
              <option value="lesson">Lesson Feedback</option>
            </select>
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Concise title..."
            aria-label="Discussion title"
            className="w-full h-9 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
          />
          <textarea
            rows={3}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Explain your question, approach, or takeaway..."
            aria-label="Discussion body"
            className="w-full p-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
          />
          <textarea
            rows={3}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="Optional code snippet..."
            aria-label="Optional code snippet"
            className="w-full p-3 text-xs font-mono rounded-lg border border-zinc-300 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-50 text-white rounded-lg cursor-pointer"
          >
            {submitting ? 'Posting...' : 'Post to Discussion Space'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Language Discussion Spaces</h2>
          <select
            aria-label="Filter discussions by language"
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="h-9 px-3 text-xs rounded-lg border border-zinc-300 dark:border-white/10 bg-white dark:bg-[#15151D] text-zinc-900 dark:text-white"
          >
            <option value="all">All Languages</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.languageLabel}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="h-32 rounded-xl bg-zinc-200 dark:bg-white/5 animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-10 text-center space-y-2">
            <MessageSquare className="w-6 h-6 text-zinc-400 mx-auto" />
            <p className="text-sm text-zinc-700 dark:text-zinc-300">No discussions in this space yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((post) => (
              <article
                key={post.id}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-zinc-500">
                      {post.languageLabel} · {post.kind} · @{post.authorUsername}
                    </p>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">{post.title}</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    {(user?.uid === post.authorId || isAdmin) && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(post.id)}
                        aria-label={`Delete discussion ${post.title}`}
                        className="p-1.5 text-zinc-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={reportedIds.includes(post.id)}
                      onClick={() => void handleReport(post.id)}
                      aria-label={`Report discussion ${post.title}`}
                      className="p-1.5 text-zinc-400 hover:text-amber-500 disabled:opacity-40 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">{post.body}</p>
                {post.codeSnippet && (
                  <pre className="rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 p-3 text-xs font-mono overflow-x-auto">
                    <code>{post.codeSnippet}</code>
                  </pre>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
