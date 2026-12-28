import React, { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  limit,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { ArrowRight, Code2, BookOpen, FolderGit2, Trophy, Bell } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { ACADEMY_COURSES, ACHIEVEMENT_DEFINITIONS } from '../lib/catalog';
import type { RouteKey, StudioProject, PostItem, NotificationItem } from '../types';

interface DashboardViewProps {
  onNavigate: (route: RouteKey) => void;
  onOpenProject: (project: StudioProject) => void;
}

export function DashboardView({ onNavigate, onOpenProject }: DashboardViewProps) {
  const { user, profile, authReady, openAuthModal } = useAuth();
  const [recentProjects, setRecentProjects] = useState<StudioProject[]>([]);
  const [recentPosts, setRecentPosts] = useState<PostItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [completedLessonsCount, setCompletedLessonsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        // Public community snapshot
        const postSnap = await getDocs(
          query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(4))
        );
        if (active) {
          setRecentPosts(postSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as PostItem));
        }

        if (user) {
          const [projSnap, progSnap, notifSnap] = await Promise.all([
            getDocs(
              query(collection(db, 'projects'), where('ownerId', '==', user.uid), limit(5))
            ),
            getDocs(
              query(collection(db, 'courseProgress'), where('userId', '==', user.uid), limit(20))
            ),
            getDocs(
              query(collection(db, 'notifications'), where('recipientId', '==', user.uid), limit(5))
            ),
          ]);

          if (active) {
            setRecentProjects(projSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as StudioProject));
            const totalLessons = progSnap.docs.reduce((acc, docSnap) => {
              const ids = docSnap.data().completedLessonIds;
              return acc + (Array.isArray(ids) ? ids.length : 0);
            }, 0);
            setCompletedLessonsCount(totalLessons);
            setNotifications(notifSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as NotificationItem));
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'dashboard');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const totalAcademyLessons = ACADEMY_COURSES.reduce((sum, c) => sum + c.lessons.length, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/8">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {user ? `Welcome back, ${profile?.displayName || 'Creator'}` : 'Creator Dashboard'}
          </h1>
          <p className="text-sm text-zinc-400">
            {user
              ? 'Your live projects, course progress, and community activity from Cloud Firestore.'
              : 'Sign in with Google to save personal projects, track Academy progress, and connect with peers.'}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {!user ? (
            <button
              type="button"
              onClick={openAuthModal}
              className="px-4 py-2 text-sm font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg transition-colors cursor-pointer"
            >
              Sign In
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg transition-colors cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              New Project
            </button>
          )}
        </div>
      </div>

      {/* Real Firestore KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-1">
          <p className="text-xs text-zinc-400">Saved Projects</p>
          <p className="text-2xl font-bold text-white tabular-nums">
            {user ? recentProjects.length : 0}
          </p>
        </div>
        <div className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-1">
          <p className="text-xs text-zinc-400">Lessons Completed</p>
          <p className="text-2xl font-bold text-white tabular-nums">
            {completedLessonsCount}
            <span className="text-sm font-normal text-zinc-500"> / {totalAcademyLessons}</span>
          </p>
        </div>
        <div className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-1">
          <p className="text-xs text-zinc-400">Challenge Points</p>
          <p className="text-2xl font-bold text-white tabular-nums">
            {profile?.challengePoints ?? 0}
          </p>
        </div>
        <div className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-1">
          <p className="text-xs text-zinc-400">Followers</p>
          <p className="text-2xl font-bold text-white tabular-nums">
            {profile?.followersCount ?? 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Projects */}
        <section className="lg:col-span-7 bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Recent Projects</h2>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="text-xs font-medium text-[#A78BFA] hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              Open Studio <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 rounded-lg bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : !user ? (
            <div className="py-10 text-center space-y-3">
              <FolderGit2 className="w-6 h-6 text-zinc-500 mx-auto" />
              <p className="text-sm text-zinc-400">Sign in to store and reopen your programming projects.</p>
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="text-xs font-medium text-[#A78BFA] hover:text-white cursor-pointer"
              >
                Try the Studio Sandbox
              </button>
            </div>
          ) : recentProjects.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <Code2 className="w-6 h-6 text-zinc-500 mx-auto" />
              <p className="text-sm text-zinc-400">You have not saved any projects yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="px-4 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
              >
                Create First Project
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/8">
              {recentProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onOpenProject(project)}
                  className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-white/[0.02] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{project.name}</p>
                    <p className="text-xs text-zinc-500">
                      {project.language.toUpperCase()}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {project.visibility}
                    </p>
                  </div>
                  <span className="text-xs text-zinc-400 shrink-0">Open</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Notifications & Achievements */}
        <section className="lg:col-span-5 bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Notifications</h2>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="text-xs font-medium text-[#60A5FA] hover:text-white cursor-pointer"
            >
              View all
            </button>
          </div>
          {notifications.length === 0 ? (
            <div className="flex items-center gap-3 text-sm text-zinc-400 py-3">
              <Bell className="w-4 h-4 text-zinc-500 shrink-0" />
              <span>No unread alerts right now.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="text-sm border-b border-white/6 pb-2.5 last:border-b-0">
                  <p className="text-zinc-100 font-medium">{n.title}</p>
                  <p className="text-xs text-zinc-500">{n.body}</p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-white/8 space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#A78BFA]" />
              <h3 className="text-sm font-semibold text-white">Achievements</h3>
            </div>
            <div className="space-y-2">
              {ACHIEVEMENT_DEFINITIONS.slice(0, 3).map((ach) => {
                const unlocked =
                  (ach.key === 'first_project' && recentProjects.length > 0) ||
                  (ach.key === 'course_lesson' && completedLessonsCount > 0);
                return (
                  <div key={ach.key} className="flex items-center justify-between text-xs gap-2">
                    <span className={unlocked ? 'text-white font-medium' : 'text-zinc-500'}>
                      {ach.title}
                    </span>
                    <span className={unlocked ? 'text-emerald-400' : 'text-zinc-600'}>
                      {unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Latest Community Activity & Academy Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Latest Community Posts</h2>
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="text-xs font-medium text-[#A78BFA] hover:text-white cursor-pointer"
            >
              Open Community
            </button>
          </div>
          {recentPosts.length === 0 ? (
            <p className="text-sm text-zinc-400 py-6">
              No community posts published yet. Share the first project, tutorial, or creative update.
            </p>
          ) : (
            <div className="divide-y divide-white/8">
              {recentPosts.map((post) => (
                <div key={post.id} className="py-3.5 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="font-medium text-zinc-200">{post.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>@{post.authorUsername}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.category}</span>
                  </div>
                  <p className="text-sm text-zinc-300 line-clamp-2">{post.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-4 bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#60A5FA]" />
            <h2 className="text-base font-semibold text-white">Start Learning</h2>
          </div>
          <div className="space-y-2.5">
            {ACADEMY_COURSES.slice(0, 3).map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => onNavigate('academy')}
                className="w-full text-left py-2.5 px-3 rounded-lg bg-[#0B0B0F] hover:bg-white/[0.04] border border-white/6 transition-colors cursor-pointer"
              >
                <p className="text-sm font-medium text-white truncate">{course.title}</p>
                <p className="text-xs text-zinc-500">
                  {course.level} · {course.lessons.length} {course.lessons.length === 1 ? 'lesson' : 'lessons'}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
