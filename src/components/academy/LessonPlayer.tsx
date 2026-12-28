import React, { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Play,
  RotateCcw,
  Save,
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { flattenCourseLessons } from '../../lib/academyLogic';
import { ConceptDiagram } from './ConceptDiagram';
import { ExercisePanel } from './ExercisePanel';
import type { AcademyCourse, AcademyLesson, AcademyProgressRecord } from '../../types';

function buildJsSandboxDoc(source: string): string {
  const safeEncoded = JSON.stringify(source);
  return `<!doctype html>
<html>
<head><meta charset="utf-8" /><style>
body { margin: 0; padding: 12px; background: #0B0B0F; color: #E4E4E7; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; line-height: 1.5; }
.err { color: #fda4af; }
.row { border-bottom: 1px solid rgba(255,255,255,0.06); padding: 3px 0; white-space: pre-wrap; word-break: break-word; }
</style></head>
<body><div id="out"></div>
<script>
const out = document.getElementById('out');
function print(msg, cls) {
  const div = document.createElement('div');
  div.className = cls ? 'row ' + cls : 'row';
  div.textContent = msg;
  out.appendChild(div);
}
function fmt(val) {
  if (typeof val === 'string') return val;
  try { return JSON.stringify(val); } catch { return String(val); }
}
console.log = (...args) => print(args.map(fmt).join(' '));
console.table = (val) => print(fmt(val));
console.error = (...args) => print(args.map(fmt).join(' '), 'err');
try {
  const userCode = ${safeEncoded};
  (new Function(userCode))();
  if (!out.childNodes.length) print('(Finished with no console output)');
} catch (err) {
  print(err && err.message ? err.name + ': ' + err.message : String(err), 'err');
}
</script></body></html>`;
}

interface LessonPlayerProps {
  course: AcademyCourse;
  lesson: AcademyLesson;
  progress?: AcademyProgressRecord;
  isDarkTheme: boolean;
  onBack: () => void;
  onNavigateLesson: (lesson: AcademyLesson) => void;
  onCompleteLesson: (lesson: AcademyLesson) => Promise<void>;
  onSaveQuizScore: (lessonId: string, scorePercent: number) => Promise<void>;
  onSaveExerciseResult: (exerciseId: string, correct: boolean) => Promise<void>;
}

export function LessonPlayer({
  course,
  lesson,
  progress,
  isDarkTheme,
  onBack,
  onNavigateLesson,
  onCompleteLesson,
  onSaveQuizScore,
  onSaveExerciseResult,
}: LessonPlayerProps) {
  const { user, openAuthModal } = useAuth();
  const [code, setCode] = useState(lesson.starterCode);
  const [showSolution, setShowSolution] = useState(false);
  const [previewSrcDoc, setPreviewSrcDoc] = useState('');
  const [runnerMessage, setRunnerMessage] = useState('');
  const [runningRemote, setRunningRemote] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftSavedMsg, setDraftSavedMsg] = useState('');
  const [completing, setCompleting] = useState(false);

  const [kcChoice, setKcChoice] = useState<number | null>(null);
  const [kcSubmitted, setKcSubmitted] = useState(false);

  const flat = useMemo(() => flattenCourseLessons(course), [course]);
  const currentIdx = flat.findIndex((i) => i.lesson.id === lesson.id);
  const prevLesson = currentIdx > 0 ? flat[currentIdx - 1].lesson : undefined;
  const nextLesson = currentIdx >= 0 && currentIdx < flat.length - 1 ? flat[currentIdx + 1].lesson : undefined;

  const isCompleted = Boolean(progress?.completedLessonIds.includes(lesson.id));
  const savedQuizScore = progress?.quizScores?.[lesson.id];

  useEffect(() => {
    setCode(lesson.starterCode);
    setShowSolution(false);
    setRunnerMessage('');
    setDraftSavedMsg('');
    setKcChoice(null);
    setKcSubmitted(false);
    if (lesson.editorLanguage === 'html') {
      setPreviewSrcDoc(lesson.starterCode);
    } else if (lesson.editorLanguage === 'javascript') {
      setPreviewSrcDoc(buildJsSandboxDoc(lesson.starterCode));
    } else {
      setPreviewSrcDoc('');
    }

    if (!user) return;
    const draftId = `${user.uid}_${lesson.id}`;
    getDoc(doc(db, 'lessonDrafts', draftId))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data.code === 'string' && data.code.length > 0) {
            setCode(data.code);
            if (lesson.editorLanguage === 'html') setPreviewSrcDoc(data.code);
            if (lesson.editorLanguage === 'javascript') setPreviewSrcDoc(buildJsSandboxDoc(data.code));
          }
        }
      })
      .catch(() => {
        // Ignore read error gracefully if draft doesn't exist
      });
  }, [lesson, user]);

  const handleRun = async () => {
    setRunnerMessage('');
    if (lesson.editorLanguage === 'html') {
      setPreviewSrcDoc(code);
      return;
    }
    if (lesson.editorLanguage === 'javascript') {
      setPreviewSrcDoc(buildJsSandboxDoc(code));
      return;
    }
    setRunningRemote(true);
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lesson.editorLanguage, source: code }),
      });
      const data = (await res.json()) as { stdout?: string; stderr?: string; message?: string; status?: string };
      if (!res.ok) {
        setRunnerMessage(
          data.message ||
            'Isolated backend execution is unconfigured (CODE_EXECUTION_URL is not set). Non-browser code is never executed unsafely on the app server.'
        );
      } else {
        setRunnerMessage([data.stdout, data.stderr].filter(Boolean).join('\n') || '(Finished with no output)');
      }
    } catch {
      setRunnerMessage('Could not reach /api/execute right now.');
    } finally {
      setRunningRemote(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    setSavingDraft(true);
    const draftId = `${user.uid}_${lesson.id}`;
    try {
      await setDoc(doc(db, 'lessonDrafts', draftId), {
        userId: user.uid,
        lessonId: lesson.id,
        code,
        updatedAt: serverTimestamp(),
      });
      setDraftSavedMsg('Saved');
      window.setTimeout(() => setDraftSavedMsg(''), 2500);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `lessonDrafts/${draftId}`);
    } finally {
      setSavingDraft(false);
    }
  };

  const handleCheckKnowledge = async () => {
    if (kcChoice === null) return;
    setKcSubmitted(true);
    const score = kcChoice === lesson.knowledgeCheck.correctIndex ? 100 : 0;
    if (user) {
      await onSaveQuizScore(lesson.id, score);
    }
  };

  const handleMarkDone = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    setCompleting(true);
    try {
      await onCompleteLesson(lesson);
    } finally {
      setCompleting(false);
    }
  };

  const kcCorrect = kcSubmitted && kcChoice === lesson.knowledgeCheck.correctIndex;
  const kcPickedOpt = kcChoice !== null ? lesson.knowledgeCheck.options[kcChoice] : undefined;

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {course.title}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-500 tabular-nums">
            Lesson {currentIdx + 1} / {flat.length}
          </span>
          <button
            type="button"
            disabled={completing || isCompleted}
            onClick={() => void handleMarkDone()}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                : 'bg-[#8B5CF6] hover:bg-[#7C3AED] text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isCompleted ? 'Completed' : completing ? 'Saving...' : 'Mark Lesson Complete'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Structured 12-Part Lesson Column */}
        <article className="xl:col-span-6 space-y-6 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] p-6 sm:p-7">
          {/* 1. Header & Intro */}
          <header className="space-y-2 border-b border-zinc-200 dark:border-white/8 pb-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {course.languageLabel} · {lesson.level} · {lesson.durationMin} min
              {lesson.environmentNote ? ` · ${lesson.environmentNote}` : ''}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
              {lesson.title}
            </h2>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{lesson.intro}</p>
          </header>

          {/* 2. Explanation */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Concept Explanation</h3>
            <div className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {lesson.explanation.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          {/* 3. Optional SVG Diagram */}
          <ConceptDiagram kind={lesson.diagram} />

          {/* 4. Important Terminology */}
          {lesson.terminology.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Key Terminology</h3>
              <dl className="divide-y divide-zinc-200 dark:divide-white/8 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] px-4">
                {lesson.terminology.map((t) => (
                  <div key={t.term} className="py-2.5 text-xs">
                    <dt className="font-semibold text-zinc-900 dark:text-white">{t.term}</dt>
                    <dd className="text-zinc-600 dark:text-zinc-400 mt-0.5">{t.definition}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* 5. Real-World Examples */}
          {lesson.realWorldExamples.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Real-World Examples</h3>
              <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 list-disc pl-4">
                {lesson.realWorldExamples.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ul>
            </section>
          )}

          {/* 6. Syntax Code Example + Step-by-Step Walkthrough */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              Code Example: {lesson.codeExample.title}
            </h3>
            <pre className="rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 p-4 text-xs font-mono overflow-x-auto leading-relaxed">
              <code>{lesson.codeExample.code}</code>
            </pre>
            {lesson.codeExample.output && (
              <div className="rounded-lg bg-zinc-100 dark:bg-[#0B0B0F] border border-zinc-200 dark:border-white/10 p-3 text-xs font-mono text-emerald-700 dark:text-emerald-300 whitespace-pre-wrap">
                Output: {lesson.codeExample.output}
              </div>
            )}
            {lesson.codeExample.walkthrough.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Step-by-Step Walkthrough</p>
                <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                  {lesson.codeExample.walkthrough.map((w, i) => (
                    <li key={i}>
                      <span className="font-mono font-semibold text-violet-600 dark:text-violet-400">{w.lineLabel}:</span>{' '}
                      {w.explanation}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 7. Common Mistakes */}
          {lesson.commonMistakes.length > 0 && (
            <section className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 space-y-2">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Common Mistakes to Avoid
              </p>
              <ul className="space-y-1 text-xs text-amber-900/90 dark:text-amber-200/90 list-disc pl-4">
                {lesson.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </section>
          )}

          {/* 8. Practical Exercises (Multi-type) */}
          {lesson.exercises.length > 0 && (
            <section className="space-y-3 pt-2 border-t border-zinc-200 dark:border-white/8">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Practice Exercises</h3>
              <ExercisePanel
                exercises={lesson.exercises}
                savedResults={progress?.exerciseResults ?? {}}
                onResult={(exId, correct) => {
                  if (user) void onSaveExerciseResult(exId, correct);
                }}
              />
            </section>
          )}

          {/* 9. Knowledge Check */}
          <section className="space-y-3 pt-3 border-t border-zinc-200 dark:border-white/8">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">Knowledge Check</h3>
              {savedQuizScore !== undefined && (
                <span className="text-xs text-zinc-500 tabular-nums">Best recorded: {savedQuizScore}%</span>
              )}
            </div>
            <p className="text-xs text-zinc-800 dark:text-zinc-200">{lesson.knowledgeCheck.question}</p>
            <div className="space-y-2">
              {lesson.knowledgeCheck.options.map((opt, idx) => {
                const picked = kcChoice === idx;
                const showRight = kcSubmitted && idx === lesson.knowledgeCheck.correctIndex;
                const showWrong = kcSubmitted && picked && !kcCorrect;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={kcSubmitted}
                    onClick={() => setKcChoice(idx)}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg border cursor-pointer disabled:cursor-default ${
                      showRight
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                        : showWrong
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-900 dark:text-rose-200'
                        : picked
                        ? 'bg-violet-500/15 border-violet-500 text-zinc-900 dark:text-white'
                        : 'bg-zinc-50 dark:bg-[#0B0B0F] border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              {!kcSubmitted ? (
                <button
                  type="button"
                  disabled={kcChoice === null}
                  onClick={() => void handleCheckKnowledge()}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-50 text-white rounded-lg cursor-pointer"
                >
                  Submit Check
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setKcChoice(null);
                    setKcSubmitted(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-zinc-200 dark:bg-white/10 text-zinc-800 dark:text-zinc-200 rounded-lg cursor-pointer"
                >
                  Retake Check
                </button>
              )}
            </div>
            {kcSubmitted && (
              <div
                role="status"
                className={`p-3 rounded-lg border text-xs space-y-1 ${
                  kcCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-200'
                }`}
              >
                <p className="font-semibold">{kcCorrect ? 'Passed (100%)' : 'Review and try again'}</p>
                {!kcCorrect && kcPickedOpt?.whyWrong && <p>Why incorrect: {kcPickedOpt.whyWrong}</p>}
                <p className="text-zinc-700 dark:text-zinc-300">{lesson.knowledgeCheck.explanation}</p>
              </div>
            )}
          </section>

          {/* 10. Summary */}
          <section className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0B0F] p-4 space-y-2">
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">Lesson Summary</h3>
            <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-400 list-disc pl-4">
              {lesson.summary.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>

          {/* 11. Previous / Next Lesson */}
          <nav aria-label="Lesson navigation" className="flex items-center justify-between gap-3 pt-2">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => onNavigateLesson(prevLesson)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-zinc-300 dark:border-white/15 hover:border-violet-500 text-zinc-800 dark:text-zinc-200 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous Lesson
              </button>
            ) : (
              <span />
            )}
            {nextLesson ? (
              <button
                type="button"
                onClick={() => onNavigateLesson(nextLesson)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white cursor-pointer"
              >
                Next Lesson
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
              >
                Finish Track Overview
              </button>
            )}
          </nav>
        </article>

        {/* Sticky Interactive Monaco Editor Column */}
        <aside className="xl:col-span-6 xl:sticky xl:top-20 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#15151D] overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#101017] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Interactive Editor · {lesson.editorLanguage.toUpperCase()}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCode(lesson.starterCode);
                  setShowSolution(false);
                }}
                aria-label="Reset starter code"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/10 cursor-pointer"
              >
                <Eye className="w-3 h-3" />
                {showSolution ? 'Hide Solution' : 'Compare Solution'}
              </button>
              <button
                type="button"
                disabled={savingDraft}
                onClick={() => void handleSaveDraft()}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded border border-zinc-300 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/10 cursor-pointer"
              >
                <Save className="w-3 h-3" />
                {draftSavedMsg || (savingDraft ? 'Saving...' : 'Save')}
              </button>
              <button
                type="button"
                disabled={runningRemote}
                onClick={() => void handleRun()}
                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded bg-[#8B5CF6] hover:bg-[#7C3AED] text-white cursor-pointer"
              >
                <Play className="w-3 h-3" />
                {runningRemote ? 'Running...' : 'Run'}
              </button>
            </div>
          </div>

          <div className="h-[340px] border-b border-zinc-200 dark:border-white/10">
            <Editor
              height="100%"
              theme={isDarkTheme ? 'vs-dark' : 'vs'}
              language={
                lesson.editorLanguage === 'shell' || lesson.editorLanguage === 'markdown'
                  ? lesson.editorLanguage
                  : lesson.editorLanguage
              }
              value={code}
              onChange={(v) => setCode(v ?? '')}
              options={{
                fontSize: 13,
                fontFamily: 'JetBrains Mono, ui-monospace, monospace',
                minimap: { enabled: false },
                automaticLayout: true,
                scrollBeyondLastLine: false,
                wordWrap: 'off',
              }}
            />
          </div>

          {showSolution && (
            <div className="border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0D0D14] p-3 space-y-1.5">
              <p className="text-[11px] font-semibold text-violet-600 dark:text-violet-400">Example Reference Solution</p>
              <pre className="text-xs font-mono text-zinc-800 dark:text-zinc-200 overflow-x-auto leading-relaxed">
                <code>{lesson.solutionCode}</code>
              </pre>
            </div>
          )}

          <div className="bg-zinc-950 text-zinc-200 min-h-[190px] flex flex-col">
            <div className="px-4 py-1.5 border-b border-white/10 text-[11px] text-zinc-400">
              {lesson.editorLanguage === 'html' || lesson.editorLanguage === 'javascript'
                ? 'Sandboxed Browser Output (allow-scripts only)'
                : `Server Execution Output (/api/execute · ${lesson.editorLanguage.toUpperCase()})`}
            </div>
            {lesson.editorLanguage === 'html' || lesson.editorLanguage === 'javascript' ? (
              <iframe
                title="Lesson Live Sandbox"
                sandbox="allow-scripts"
                srcDoc={previewSrcDoc}
                className="flex-1 min-h-[170px] w-full bg-[#0B0B0F] border-0"
              />
            ) : (
              <div className="p-4 text-xs font-mono whitespace-pre-wrap text-zinc-300">
                {runnerMessage ||
                  `Press Run to request isolated container execution for ${lesson.editorLanguage.toUpperCase()}. When CODE_EXECUTION_URL is not configured, the API honestly reports unconfigured status rather than faking output.`}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
