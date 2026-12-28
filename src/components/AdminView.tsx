import React, { useEffect, useState } from 'react';
import { collection, doc, getDocs, limit, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ShieldAlert } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { InstructorCourseRecord, ModerationReport } from '../types';

export function AdminView() {
  const { isAdmin } = useAuth();
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [instructorCourses, setInstructorCourses] = useState<InstructorCourseRecord[]>([]);
  const [stats, setStats] = useState({
    profiles: 0,
    posts: 0,
    repos: 0,
    listings: 0,
    certificates: 0,
    discussions: 0,
    enrollments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) return;
    setLoading(true);
    Promise.all([
      getDocs(query(collection(db, 'reports'), limit(50))),
      getDocs(query(collection(db, 'profiles'), limit(100))),
      getDocs(query(collection(db, 'posts'), limit(100))),
      getDocs(query(collection(db, 'repositories'), limit(100))),
      getDocs(query(collection(db, 'marketplaceListings'), limit(100))),
      getDocs(query(collection(db, 'instructorCourses'), limit(50))),
      getDocs(query(collection(db, 'certificates'), limit(100))),
      getDocs(query(collection(db, 'academyDiscussions'), limit(100))),
      getDocs(query(collection(db, 'courseProgress'), limit(100))),
    ])
      .then(([repSnap, profSnap, postSnap, repoSnap, listSnap, courseSnap, certSnap, discSnap, progSnap]) => {
        setReports(repSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as ModerationReport));
        setInstructorCourses(
          courseSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as InstructorCourseRecord)
        );
        setStats({
          profiles: profSnap.size,
          posts: postSnap.size,
          repos: repoSnap.size,
          listings: listSnap.size,
          certificates: certSnap.size,
          discussions: discSnap.size,
          enrollments: progSnap.size,
        });
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'admin_dashboard'))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const updateReportStatus = async (report: ModerationReport, status: ModerationReport['status']) => {
    try {
      await updateDoc(doc(db, 'reports', report.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setReports((prev) => prev.map((r) => (r.id === report.id ? { ...r, status } : r)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reports/${report.id}`);
    }
  };

  const reviewInstructorCourse = async (
    course: InstructorCourseRecord,
    status: 'published' | 'rejected'
  ) => {
    try {
      await updateDoc(doc(db, 'instructorCourses', course.id), {
        status,
        reviewerNote:
          status === 'published'
            ? 'Approved by CreatorSpace Admin.'
            : 'Please expand lesson explanations and examples before resubmitting.',
        updatedAt: serverTimestamp(),
      });
      setInstructorCourses((prev) =>
        prev.map((c) => (c.id === course.id ? { ...c, status } : c))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `instructorCourses/${course.id}`);
    }
  };

  if (!isAdmin) {
    return (
      <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-2 max-w-lg mx-auto mt-10">
        <ShieldAlert className="w-6 h-6 text-rose-400 mx-auto" />
        <h1 className="text-lg font-semibold text-white">Administrator Access Required</h1>
        <p className="text-sm text-zinc-400">
          This area is protected by verified Firestore role rules. Users cannot grant themselves admin privileges.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-zinc-400">Live platform metrics, Academy course review, and moderation queue.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Profiles', value: stats.profiles },
          { label: 'Community Posts', value: stats.posts },
          { label: 'Repositories', value: stats.repos },
          { label: 'Marketplace Listings', value: stats.listings },
          { label: 'Academy Progress Docs', value: stats.enrollments },
          { label: 'Issued Certificates', value: stats.certificates },
          { label: 'Academy Discussions', value: stats.discussions },
          { label: 'Instructor Submissions', value: instructorCourses.length },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-1">
            <p className="text-xs text-zinc-400">{kpi.label}</p>
            <p className="text-2xl font-bold text-white tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      <section className="bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Academy Instructor Course Review</h2>
        {loading ? (
          <div className="h-24 bg-white/5 rounded-lg animate-pulse" />
        ) : instructorCourses.length === 0 ? (
          <p className="text-sm text-zinc-500">No instructor-submitted courses awaiting review.</p>
        ) : (
          <div className="divide-y divide-white/8">
            {instructorCourses.map((course) => (
              <div key={course.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-white">
                    {course.title} · {course.languageLabel}
                  </p>
                  <p className="text-xs text-zinc-500">
                    By {course.ownerName} · {course.difficulty} · Status: {course.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={course.status === 'published'}
                    onClick={() => void reviewInstructorCourse(course, 'published')}
                    className="px-3 py-1 text-xs bg-emerald-600 disabled:opacity-40 text-white rounded cursor-pointer"
                  >
                    Approve &amp; Publish
                  </button>
                  <button
                    type="button"
                    disabled={course.status === 'rejected'}
                    onClick={() => void reviewInstructorCourse(course, 'rejected')}
                    className="px-3 py-1 text-xs bg-white/10 disabled:opacity-40 text-zinc-200 rounded cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Moderation Reports</h2>
        {loading ? (
          <div className="h-24 bg-white/5 rounded-lg animate-pulse" />
        ) : reports.length === 0 ? (
          <p className="text-sm text-zinc-500">No open moderation reports.</p>
        ) : (
          <div className="divide-y divide-white/8">
            {reports.map((rep) => (
              <div key={rep.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-white">
                    {rep.targetType} · {rep.reason}
                  </p>
                  <p className="text-xs text-zinc-500">
                    ID: {rep.targetId} · Status: {rep.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void updateReportStatus(rep, 'resolved')}
                    className="px-3 py-1 text-xs bg-emerald-600 text-white rounded cursor-pointer"
                  >
                    Resolve
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateReportStatus(rep, 'dismissed')}
                    className="px-3 py-1 text-xs bg-white/10 text-zinc-200 rounded cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
