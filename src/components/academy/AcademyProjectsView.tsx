import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, Play, Save } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import type { AcademyProjectDef, AcademyProjectProgressRecord } from '../../types';

interface AcademyProjectsViewProps {
  projects: AcademyProjectDef[];
  progressMap: Record<string, AcademyProjectProgressRecord>;
  isDarkTheme: boolean;
  onUpdateProgress: (projId: string, record: AcademyProjectProgressRecord) => void;
}

export function AcademyProjectsView({
  projects,
  progressMap,
  isDarkTheme,
  onUpdateProgress,
}: AcademyProjectsViewProps) {
  const { user, openAuthModal } = useAuth();
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [active, setActive] = useState<AcademyProjectDef | null>(null);
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!active) return;
    const saved = progressMap[active.id]?.savedCode;
    const initial = saved && saved.length > 0 ? saved : active.starterCode;
    setCode(initial);
    setPreview(active.runnableInBrowser ? initial : '');
  }, [active, progressMap]);

  const filtered =
    levelFilter === 'All' ? projects : projects.filter((p) => p.level === levelFilter);

  const persist = async (proj: AcademyProjectDef, checklist: string[], nextCode: string) => {
    if (!user) {
      openAuthModal();
      return;
    }
    setSaving(true);
    const done = proj.checklist.every((item) => checklist.includes(item));
    const docId = `${user.uid}_${proj.id}`;
    try {
      await setDoc(doc(db, 'academyProjectProgress', docId), {
        userId: user.uid,
        projectId: proj.id,
        completedChecklist: checklist,
        savedCode: nextCode,
        completed: done,
        updatedAt: serverTimestamp(),
      });
      onUpdateProgress(proj.id, {
        userId: user.uid,
        projectId: proj.id,
        completedChecklist: checklist,
        savedCode: nextCode,
        completed: done,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `academyProjectProgress/${docId}`);
    } finally {
      setSaving(false);
    }
  };

  if (active) {
    const rec = progressMap[active.id];
    const checked = rec?.completedChecklist ?? [];
    const completed = Boolean(rec?.completed);

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActive(null)}
            className="inline-flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </button>
          <span className="text-xs text-zinc-500 tabular-nums">
            {checked.length} / {active.checklist.length} checklist items complete
            {completed && <span className="text-emerald-500 font-semibold"> · Project Completed</span>}
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs text-zinc-500">
                {active.level} · {active.primaryLanguage} · ~{active.estimatedHours}h
              </p>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">{active.title}</h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{active.description}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">Required Skills</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{active.requiredSkills.join(' · ')}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">Step-by-Step Build Instructions</h3>
              <ol className="list-decimal pl-4 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                {active.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-white/8">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">Completion Checklist</h3>
              {active.checklist.map((item) => {
                const isChecked = checked.includes(item);
                return (
                  <label
                    key={item}
                    className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        const next = isChecked ? checked.filter((c) => c !== item) : [...checked, item];
                        void persist(active, next, code);
                      }}
                      className="mt-0.5 accent-violet-600"
                    />
                    <span className={isChecked ? 'line-through text-zinc-400' : ''}>{item}</span>
                  </label>
                );
              })}
            </div>

            <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-4 space-y-1">
              <p className="text-xs font-semibold text-violet-700 dark:text-violet-300">Final Challenge</p>
              <p className="text-xs text-zinc-700 dark:text-zinc-300">{active.finalChallenge}</p>
            </div>
          </div>

          <div className="xl:col-span-7 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#101017] flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Project Workspace · {active.editorLanguage.toUpperCase()}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void persist(active, checked, code)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  <Save className="w-3 h-3" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                {active.runnableInBrowser && (
                  <button
                    type="button"
                    onClick={() => setPreview(code)}
                    className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded bg-[#8B5CF6] hover:bg-[#7C3AED] text-white cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    Run Preview
                  </button>
                )}
              </div>
            </div>

            <div className={active.runnableInBrowser ? 'h-72 border-b border-zinc-200 dark:border-white/10' : 'h-[480px]'}>
              <Editor
                height="100%"
                theme={isDarkTheme ? 'vs-dark' : 'vs'}
                language={active.editorLanguage}
                value={code}
                onChange={(v) => setCode(v ?? '')}
                options={{
                  fontSize: 13,
                  fontFamily: 'JetBrains Mono, ui-monospace, monospace',
                  minimap: { enabled: false },
                  automaticLayout: true,
                  wordWrap: 'off',
                }}
              />
            </div>

            {active.runnableInBrowser ? (
              <iframe
                title="Project Live Preview"
                sandbox="allow-scripts"
                srcDoc={preview}
                className="h-[420px] w-full bg-[#0B0B0F] border-0"
              />
            ) : (
              <div className="p-4 text-xs text-zinc-500 bg-zinc-50 dark:bg-[#0B0B0F] border-t border-zinc-200 dark:border-white/10">
                Use this starter architecture inside your local repository or CreatorSpace Developer Studio. Non-browser languages require an isolated runner configured via <code className="font-mono">CODE_EXECUTION_URL</code>.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Project-Based Learning</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Build portfolio-ready Beginner, Intermediate, and Advanced software projects with checklists and starter files.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white'
                  : 'bg-white dark:bg-[#15151D] border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((proj) => {
          const rec = progressMap[proj.id];
          const doneCount = rec?.completedChecklist.length ?? 0;
          return (
            <article
              key={proj.id}
              className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-zinc-500">
                  {proj.level} · {proj.primaryLanguage} · ~{proj.estimatedHours}h
                </p>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                  {proj.title}
                  {rec?.completed && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{proj.description}</p>
              </div>
              <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-white/8">
                <p className="text-[11px] text-zinc-500 tabular-nums">
                  {doneCount} / {proj.checklist.length} steps checked
                </p>
                <button
                  type="button"
                  onClick={() => setActive(proj)}
                  aria-label={`Open project ${proj.title}`}
                  className="w-full py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-lg cursor-pointer"
                >
                  {doneCount > 0 ? 'Continue Project' : 'Start Project'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
