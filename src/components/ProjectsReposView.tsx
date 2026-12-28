import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { FolderGit2, Plus, Trash2, Globe, Lock, FileText } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { REPO_CATEGORIES } from '../lib/catalog';
import { makeSafeId } from '../lib/studioUtils';
import type { RepoCategory, RepositoryItem } from '../types';

export function ProjectsReposView() {
  const { user, profile, openAuthModal } = useAuth();
  const [category, setCategory] = useState('All');
  const [repos, setRepos] = useState<RepositoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState<RepositoryItem | null>(null);
  const [readmeDraft, setReadmeDraft] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState('TypeScript');
  const [repoCategory, setRepoCategory] = useState<RepoCategory>('Applications');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [error, setError] = useState<string | null>(null);

  const loadRepos = async () => {
    setLoading(true);
    try {
      const publicSnap = await getDocs(
        query(collection(db, 'repositories'), where('visibility', '==', 'public'), limit(30))
      );
      const map = new Map<string, RepositoryItem>();
      publicSnap.docs.forEach((d) => map.set(d.id, { id: d.id, ...d.data() } as RepositoryItem));

      if (user) {
        const mineSnap = await getDocs(
          query(collection(db, 'repositories'), where('ownerId', '==', user.uid), limit(30))
        );
        mineSnap.docs.forEach((d) => map.set(d.id, { id: d.id, ...d.data() } as RepositoryItem));
      }
      setRepos(Array.from(map.values()));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'repositories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRepos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    const cleanName = name.trim().replace(/\s+/g, '-');
    if (!/^[a-zA-Z0-9._-]{1,80}$/.test(cleanName)) {
      setError('Repository name may only contain letters, numbers, dots, underscores, and hyphens.');
      return;
    }
    setError(null);
    const id = makeSafeId('repo');
    const readme = `# ${cleanName}\n\n${description.trim() || 'Describe your project architecture, setup steps, and license.'}\n`;
    try {
      await setDoc(doc(db, 'repositories', id), {
        ownerId: user.uid,
        ownerUsername: profile?.username || 'creator',
        name: cleanName,
        description: description.trim().slice(0, 500),
        language,
        category: repoCategory,
        visibility,
        readme,
        starsCount: 0,
        forksCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setName('');
      setDescription('');
      setShowCreate(false);
      await loadRepos();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `repositories/${id}`);
    }
  };

  const handleSaveReadme = async () => {
    if (!user || !selectedRepo || selectedRepo.ownerId !== user.uid) return;
    try {
      await updateDoc(doc(db, 'repositories', selectedRepo.id), {
        readme: readmeDraft.slice(0, 40000),
        updatedAt: serverTimestamp(),
      });
      setSelectedRepo({ ...selectedRepo, readme: readmeDraft });
      setRepos((prev) => prev.map((r) => (r.id === selectedRepo.id ? { ...r, readme: readmeDraft } : r)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `repositories/${selectedRepo.id}`);
    }
  };

  const handleDelete = async (repo: RepositoryItem) => {
    if (!user || repo.ownerId !== user.uid) return;
    try {
      await deleteDoc(doc(db, 'repositories', repo.id));
      setRepos((prev) => prev.filter((r) => r.id !== repo.id));
      if (selectedRepo?.id === repo.id) setSelectedRepo(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `repositories/${repo.id}`);
    }
  };

  const visible = category === 'All' ? repos : repos.filter((r) => r.category === category);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Projects &amp; Repositories</h1>
          <p className="text-sm text-zinc-400">
            Create public or private repositories with README editing and category organization.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (user ? setShowCreate((s) => !s) : openAuthModal())}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Repository
        </button>
      </div>

      {showCreate && (
        <form onSubmit={(e) => void handleCreate(e)} className="bg-[#15151D] border border-white/10 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Create Repository</h2>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="repo-name" className="text-xs text-zinc-400">Repository Name</label>
              <input
                id="repo-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="audio-visualizer"
                className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="repo-lang" className="text-xs text-zinc-400">Primary Language</label>
              <select
                id="repo-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
              >
                {['JavaScript', 'TypeScript', 'Python', 'C', 'C++', 'HTML/CSS'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="repo-cat" className="text-xs text-zinc-400">Category</label>
              <select
                id="repo-cat"
                value={repoCategory}
                onChange={(e) => setRepoCategory(e.target.value as RepoCategory)}
                className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
              >
                {REPO_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="repo-vis" className="text-xs text-zinc-400">Visibility</label>
              <select
                id="repo-vis"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
                className="w-full h-10 px-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="repo-desc" className="text-xs text-zinc-400">Description</label>
            <textarea
              id="repo-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Concise summary of what this repository builds..."
              className="w-full p-3 text-sm bg-[#0B0B0F] border border-white/10 rounded-lg text-white"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 text-xs text-zinc-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
            >
              Create
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-1.5">
        {REPO_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
              category === cat
                ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white'
                : 'bg-[#15151D] border-white/8 text-zinc-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-3">
          {loading ? (
            <div className="h-32 bg-[#15151D] rounded-xl animate-pulse" />
          ) : visible.length === 0 ? (
            <div className="bg-[#15151D] border border-white/8 rounded-xl p-10 text-center space-y-2">
              <FolderGit2 className="w-6 h-6 text-zinc-500 mx-auto" />
              <p className="text-sm text-zinc-300">No repositories yet in this category.</p>
              <p className="text-xs text-zinc-500">Create your first public or private repository above.</p>
            </div>
          ) : (
            visible.map((repo) => (
              <div
                key={repo.id}
                className={`bg-[#15151D] border rounded-xl p-5 space-y-2 transition-colors ${
                  selectedRepo?.id === repo.id ? 'border-[#8B5CF6]/60' : 'border-white/8'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRepo(repo);
                      setReadmeDraft(repo.readme);
                    }}
                    className="text-left min-w-0 cursor-pointer"
                  >
                    <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                      {repo.visibility === 'public' ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                      @{repo.ownerUsername || 'creator'} · {repo.language} · {repo.category}
                    </p>
                    <h3 className="text-base font-semibold text-white truncate mt-0.5">{repo.name}</h3>
                  </button>
                  {user?.uid === repo.ownerId && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(repo)}
                      aria-label={`Delete ${repo.name}`}
                      className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-zinc-400">{repo.description || 'No description provided.'}</p>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-6">
          {selectedRepo ? (
            <div className="bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#A78BFA]" />
                  <h2 className="text-base font-semibold text-white">{selectedRepo.name} / README.md</h2>
                </div>
                {user?.uid === selectedRepo.ownerId && (
                  <button
                    type="button"
                    onClick={() => void handleSaveReadme()}
                    className="px-3 py-1.5 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-md cursor-pointer"
                  >
                    Save README
                  </button>
                )}
              </div>
              {user?.uid === selectedRepo.ownerId ? (
                <textarea
                  rows={12}
                  value={readmeDraft}
                  onChange={(e) => setReadmeDraft(e.target.value)}
                  className="w-full p-3 text-xs font-mono bg-[#0B0B0F] border border-white/10 rounded-lg text-zinc-200 focus:outline-none focus:border-[#8B5CF6]"
                />
              ) : (
                <pre className="p-4 bg-[#0B0B0F] border border-white/8 rounded-lg text-xs font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed">
                  {selectedRepo.readme}
                </pre>
              )}
              <p className="text-xs text-zinc-500">
                Note: Remote Git push/pull transport requires a dedicated Git server integration not attached to this starter environment.
              </p>
            </div>
          ) : (
            <div className="bg-[#15151D] border border-white/8 rounded-xl p-10 text-center text-sm text-zinc-500">
              Select a repository to inspect or edit its README.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
