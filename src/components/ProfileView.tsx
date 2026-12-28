import React, { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { MapPin, UserPlus, UserCheck, LayoutGrid } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { calculateLevel } from '../lib/studioUtils';
import type { CreatorProfile, RepositoryItem, StudioProject } from '../types';

interface ProfileViewProps {
  viewedProfile: CreatorProfile | null;
  onEditSettings: () => void;
}

export function ProfileView({ viewedProfile, onEditSettings }: ProfileViewProps) {
  const { user, profile: myProfile, openAuthModal } = useAuth();
  const target = viewedProfile || myProfile;
  const isSelf = Boolean(user && target && user.uid === target.uid);

  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [repos, setRepos] = useState<RepositoryItem[]>([]);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    if (!target) return;
    let active = true;
    Promise.all([
      getDocs(query(collection(db, 'projects'), where('ownerId', '==', target.uid), where('visibility', '==', 'public'), limit(12))),
      getDocs(query(collection(db, 'repositories'), where('ownerId', '==', target.uid), where('visibility', '==', 'public'), limit(12))),
    ])
      .then(([projSnap, repoSnap]) => {
        if (!active) return;
        setProjects(projSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as StudioProject));
        setRepos(repoSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as RepositoryItem));
      })
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'profile_content'));

    if (user && !isSelf) {
      const followId = `${user.uid}_${target.uid}`;
      getDoc(doc(db, 'follows', followId))
        .then((snap) => {
          if (active) setFollowing(snap.exists());
        })
        .catch(() => {
          // Ignore silently
        });
    }
    return () => {
      active = false;
    };
  }, [target, user, isSelf]);

  const handleToggleFollow = async () => {
    if (!user || !target) {
      openAuthModal();
      return;
    }
    const followId = `${user.uid}_${target.uid}`;
    const ref = doc(db, 'follows', followId);
    try {
      if (following) {
        await deleteDoc(ref);
        setFollowing(false);
      } else {
        await setDoc(ref, {
          followerId: user.uid,
          followingId: target.uid,
          createdAt: serverTimestamp(),
        });
        setFollowing(true);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `follows/${followId}`);
    }
  };

  if (!target) {
    return (
      <div className="bg-[#15151D] border border-white/8 rounded-xl p-12 text-center space-y-3 max-w-lg mx-auto mt-10">
        <h1 className="text-lg font-semibold text-white">Creator Profile</h1>
        <p className="text-sm text-zinc-400">Sign in to customize your public CreatorSpace profile.</p>
        <button
          type="button"
          onClick={openAuthModal}
          className="px-4 py-2 text-xs font-semibold bg-[#8B5CF6] text-white rounded-lg cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const level = calculateLevel(target.challengePoints || 0, projects.length + repos.length);

  return (
    <div className="space-y-8">
      <div className="bg-[#15151D] border border-white/8 rounded-xl overflow-hidden">
        <div className="h-32 sm:h-40 bg-gradient-to-r from-[#1A1432] via-[#131A2F] to-[#15151D]" />
        <div className="px-6 pb-6 -mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <div className="w-20 h-20 rounded-2xl bg-[#0B0B0F] border-4 border-[#15151D] flex items-center justify-center text-2xl font-bold text-[#C4B5FD] shrink-0 overflow-hidden">
              {target.avatarUrl ? (
                <img src={target.avatarUrl} alt={target.displayName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              ) : (
                target.displayName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="pb-1 space-y-0.5">
              <h1 className="text-xl sm:text-2xl font-bold text-white">{target.displayName}</h1>
              <p className="text-xs text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>@{target.username}</span>
                <span aria-hidden="true">·</span>
                <span>Level {level}</span>
                {target.country && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {target.country}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isSelf ? (
              <button
                type="button"
                onClick={onEditSettings}
                className="px-4 py-2 text-xs font-semibold bg-[#1C1C26] hover:bg-[#262634] border border-white/12 text-white rounded-lg cursor-pointer"
              >
                Edit Profile
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleToggleFollow()}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                  following
                    ? 'bg-white/10 text-white'
                    : 'bg-[#8B5CF6] hover:bg-[#7C3AED] text-white'
                }`}
              >
                {following ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                {following ? 'Following' : 'Follow'}
              </button>
            )}
          </div>
        </div>

        <div className="px-6 pb-6 space-y-4 border-t border-white/6 pt-4">
          <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
            {target.bio || 'No biography added yet.'}
          </p>
          {target.skills && target.skills.length > 0 && (
            <p className="text-xs text-zinc-400">{target.skills.join(' · ')}</p>
          )}
          <div className="flex flex-wrap gap-6 text-xs text-zinc-400 tabular-nums">
            <span><strong className="text-white">{target.followersCount ?? 0}</strong> Followers</span>
            <span><strong className="text-white">{target.followingCount ?? 0}</strong> Following</span>
            <span><strong className="text-white">{projects.length}</strong> Public Projects</span>
            <span><strong className="text-white">{repos.length}</strong> Public Repositories</span>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Published Work</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 capitalize">
            <LayoutGrid className="w-3.5 h-3.5" />
            {target.portfolioLayout || 'grid'} layout
          </span>
        </div>

        {projects.length === 0 && repos.length === 0 ? (
          <div className="bg-[#15151D] border border-white/8 rounded-xl p-10 text-center text-sm text-zinc-500">
            No public projects or repositories published yet.
          </div>
        ) : (
          <div
            className={
              target.portfolioLayout === 'compact'
                ? 'divide-y divide-white/8 bg-[#15151D] border border-white/8 rounded-xl'
                : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
            }
          >
            {projects.map((p) => (
              <div key={p.id} className={target.portfolioLayout === 'compact' ? 'p-4' : 'bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-1.5'}>
                <p className="text-xs text-zinc-500">Project · {p.language.toUpperCase()}</p>
                <h3 className="text-base font-semibold text-white">{p.name}</h3>
                <p className="text-xs text-zinc-400">{p.description || 'Public Studio project'}</p>
              </div>
            ))}
            {repos.map((r) => (
              <div key={r.id} className={target.portfolioLayout === 'compact' ? 'p-4' : 'bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-1.5'}>
                <p className="text-xs text-zinc-500">Repository · {r.language}</p>
                <h3 className="text-base font-semibold text-white">{r.name}</h3>
                <p className="text-xs text-zinc-400">{r.description || 'Public repository'}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
