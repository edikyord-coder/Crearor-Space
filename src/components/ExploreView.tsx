import React, { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { Search, ArrowRight } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { ACADEMY_COURSES, CODING_CHALLENGES } from '../lib/catalog';
import type { CreatorProfile, MarketplaceListing, RepositoryItem, RouteKey, StudioProject } from '../types';

interface ExploreViewProps {
  globalQuery: string;
  onGlobalQueryChange: (q: string) => void;
  onNavigate: (route: RouteKey) => void;
  onOpenProfile: (profile: CreatorProfile) => void;
}

type FilterTab = 'all' | 'projects' | 'repos' | 'people' | 'courses' | 'marketplace';

export function ExploreView({
  globalQuery,
  onGlobalQueryChange,
  onNavigate,
  onOpenProfile,
}: ExploreViewProps) {
  const [tab, setTab] = useState<FilterTab>('all');
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [repos, setRepos] = useState<RepositoryItem[]>([]);
  const [people, setPeople] = useState<CreatorProfile[]>([]);
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [projSnap, repoSnap, profSnap, marketSnap] = await Promise.all([
          getDocs(query(collection(db, 'projects'), where('visibility', '==', 'public'), limit(20))),
          getDocs(query(collection(db, 'repositories'), where('visibility', '==', 'public'), limit(20))),
          getDocs(query(collection(db, 'profiles'), limit(20))),
          getDocs(query(collection(db, 'marketplaceListings'), limit(20))),
        ]);
        if (active) {
          setProjects(projSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as StudioProject));
          setRepos(repoSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as RepositoryItem));
          setPeople(profSnap.docs.map((d) => d.data() as CreatorProfile));
          setListings(marketSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as MarketplaceListing));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'explore');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const q = globalQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    const match = (...fields: (string | undefined)[]) =>
      !q || fields.some((f) => (f || '').toLowerCase().includes(q));
    return {
      projects: projects.filter((p) => match(p.name, p.description, p.language)),
      repos: repos.filter((r) => match(r.name, r.description, r.language, r.category)),
      people: people.filter((p) => match(p.displayName, p.username, p.bio, p.skills?.join(' '))),
      courses: ACADEMY_COURSES.filter((c) => match(c.title, c.category, c.description)),
      listings: listings.filter((l) => match(l.title, l.description, l.category, l.skills?.join(' '))),
      challenges: CODING_CHALLENGES.filter((c) => match(c.title, c.description, c.language)),
    };
  }, [q, projects, repos, people, listings]);

  const tabs: Array<{ key: FilterTab; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'courses', label: 'Courses' },
    { key: 'projects', label: 'Projects' },
    { key: 'repos', label: 'Repositories' },
    { key: 'people', label: 'Creators' },
    { key: 'marketplace', label: 'Marketplace' },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Explore CreatorSpace</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Search live Firestore profiles, public projects, repositories, courses, and creative services.
          </p>
        </div>

        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={globalQuery}
            onChange={(e) => onGlobalQueryChange(e.target.value)}
            placeholder="Filter by keyword, username, language, or discipline..."
            className="w-full h-11 pl-10 pr-4 text-sm bg-[#15151D] border border-white/10 rounded-xl text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#15151D] border border-white/8 rounded-lg w-fit">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === t.key ? 'bg-[#8B5CF6] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-[#15151D] rounded-xl animate-pulse border border-white/6" />
          ))}
        </div>
      ) : (
        <div className="space-y-10">
          {(tab === 'all' || tab === 'courses') && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Academy Courses</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('academy')}
                  className="text-xs font-medium text-[#A78BFA] hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  Open Academy <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {filtered.courses.length === 0 ? (
                <p className="text-sm text-zinc-500">No matching courses.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.courses.map((course) => (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => onNavigate('academy')}
                      className="text-left bg-[#15151D] hover:bg-[#1B1B25] border border-white/8 rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
                    >
                      <p className="text-xs text-zinc-400">
                        {course.category} · {course.level}
                      </p>
                      <h3 className="text-base font-semibold text-white">{course.title}</h3>
                      <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">{course.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {(tab === 'all' || tab === 'repos') && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Public Repositories</h2>
              {filtered.repos.length === 0 ? (
                <p className="text-sm text-zinc-500">No public repositories match yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.repos.map((repo) => (
                    <div key={repo.id} className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-2">
                      <p className="text-xs text-zinc-400">
                        @{repo.ownerUsername || 'creator'} · {repo.language} · {repo.category}
                      </p>
                      <h3 className="text-base font-semibold text-white">{repo.name}</h3>
                      <p className="text-xs text-zinc-400 line-clamp-2">{repo.description || 'No description provided.'}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {(tab === 'all' || tab === 'projects') && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Public Studio Projects</h2>
              {filtered.projects.length === 0 ? (
                <p className="text-sm text-zinc-500">No public Studio projects published yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.projects.map((p) => (
                    <div key={p.id} className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-2">
                      <p className="text-xs text-zinc-400">{p.language.toUpperCase()} · {p.folder || 'Workspace'}</p>
                      <h3 className="text-base font-semibold text-white">{p.name}</h3>
                      <p className="text-xs text-zinc-400 line-clamp-2">{p.description || 'Public browser project.'}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {(tab === 'all' || tab === 'people') && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Creators</h2>
              {filtered.people.length === 0 ? (
                <p className="text-sm text-zinc-500">No creator profiles found yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.people.map((person) => (
                    <button
                      key={person.uid}
                      type="button"
                      onClick={() => onOpenProfile(person)}
                      className="text-left bg-[#15151D] hover:bg-[#1B1B25] border border-white/8 rounded-xl p-5 flex items-center gap-3.5 transition-colors cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-[#8B5CF6]/20 text-[#C4B5FD] flex items-center justify-center text-sm font-semibold shrink-0">
                        {person.displayName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{person.displayName}</p>
                        <p className="text-xs text-zinc-500 truncate">@{person.username}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {(tab === 'all' || tab === 'marketplace') && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Marketplace Services</h2>
              {filtered.listings.length === 0 ? (
                <p className="text-sm text-zinc-500">No service listings posted yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.listings.map((item) => (
                    <div key={item.id} className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-2">
                      <p className="text-xs text-zinc-400">{item.category} · @{item.ownerUsername}</p>
                      <h3 className="text-base font-semibold text-white">{item.title}</h3>
                      <p className="text-xs text-zinc-400 line-clamp-2">{item.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
