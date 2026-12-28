import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Trophy, Play, AlertCircle, CheckCircle2 } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { CODING_CHALLENGES } from '../lib/catalog';
import { makeSafeId } from '../lib/studioUtils';
import type { ChallengeDef, CreatorProfile } from '../types';

export function ChallengesView() {
  const { user, capabilities, openAuthModal } = useAuth();
  const [difficulty, setDifficulty] = useState<'All' | ChallengeDef['difficulty']>('All');
  const [active, setActive] = useState<ChallengeDef>(CODING_CHALLENGES[0]);
  const [code, setCode] = useState(CODING_CHALLENGES[0].starterCode);
  const [submitting, setSubmitting] = useState(false);
  const [verdict, setVerdict] = useState<{
    status: string;
    verdict: string;
    message?: string;
    passedTests?: number;
    totalTests?: number;
    compileOutput?: string;
  } | null>(null);
  const [leaderboard, setLeaderboard] = useState<CreatorProfile[]>([]);
  const [history, setHistory] = useState<Array<{ id: string; challengeId: string; status: string; language: string }>>([]);

  useEffect(() => {
    getDocs(query(collection(db, 'profiles'), orderBy('challengePoints', 'desc'), limit(10)))
      .then((snap) => setLeaderboard(snap.docs.map((d) => d.data() as CreatorProfile)))
      .catch(() => {
        // Ignore if empty index or permissions
      });
  }, []);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    getDocs(query(collection(db, 'submissions'), where('userId', '==', user.uid), limit(10)))
      .then((snap) =>
        setHistory(
          snap.docs.map((d) => ({
            id: d.id,
            challengeId: String(d.data().challengeId || ''),
            status: String(d.data().status || ''),
            language: String(d.data().language || ''),
          }))
        )
      )
      .catch((err) => handleFirestoreError(err, OperationType.LIST, 'submissions'));
  }, [user]);

  const filtered = difficulty === 'All'
    ? CODING_CHALLENGES
    : CODING_CHALLENGES.filter((c) => c.difficulty === difficulty);

  const selectChallenge = (ch: ChallengeDef) => {
    setActive(ch);
    setCode(ch.starterCode);
    setVerdict(null);
  };

  const handleSubmit = async () => {
    if (!user) {
      openAuthModal();
      return;
    }
    setSubmitting(true);
    setVerdict(null);
    try {
      const res = await fetch('/api/challenges/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: active.id,
          language: active.language,
          code,
          testCases: active.testCases,
        }),
      });
      const data = await res.json();
      setVerdict(data);

      // Store honest submission record in Firestore (never self-awarding points or Accepted!)
      const subId = makeSafeId('sub');
      await setDoc(doc(db, 'submissions', subId), {
        userId: user.uid,
        challengeId: active.id,
        language: active.language,
        code: code.slice(0, 50000),
        status: data.status === 'unconfigured' ? 'Unconfigured' : 'Pending',
        createdAt: serverTimestamp(),
      });
      setHistory((prev) => [
        { id: subId, challengeId: active.id, status: data.status === 'unconfigured' ? 'Unconfigured' : 'Pending', language: active.language },
        ...prev.slice(0, 9),
      ]);
    } catch (err) {
      setVerdict({
        status: 'error',
        verdict: 'Submission Error',
        message: err instanceof Error ? err.message : 'Unable to reach evaluation service.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Coding Challenges</h1>
          <p className="text-sm text-zinc-400">
            Test solutions against real test cases in an isolated execution container. Points are never awarded without verified evaluation.
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-[#15151D] border border-white/8 rounded-lg">
          {(['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficulty(lvl)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                difficulty === lvl ? 'bg-[#8B5CF6] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {!capabilities.isolatedRunnerConfigured && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-200">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-100">Automated grading runner is not configured</p>
            <p className="text-xs text-amber-200/80 leading-relaxed">
              Set <code className="font-mono">CODE_EXECUTION_URL</code> on the server to an isolated container runner to evaluate submissions against hidden test cases. Submissions are recorded honestly with no points awarded.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Challenge list */}
        <div className="lg:col-span-4 space-y-3">
          {filtered.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => selectChallenge(ch)}
              className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                active.id === ch.id
                  ? 'bg-[#8B5CF6]/12 border-[#8B5CF6]/50'
                  : 'bg-[#15151D] border-white/8 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
                <span>
                  {ch.difficulty} · {ch.language.toUpperCase()}
                </span>
                <span className="tabular-nums text-zinc-300">{ch.points} pts</span>
              </div>
              <p className="text-sm font-semibold text-white">{ch.title}</p>
            </button>
          ))}

          {/* Leaderboard */}
          <div className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-3 mt-6">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#A78BFA]" />
              <h2 className="text-sm font-semibold text-white">Leaderboard</h2>
            </div>
            {leaderboard.length === 0 ? (
              <p className="text-xs text-zinc-500">No ranked creators yet.</p>
            ) : (
              <div className="divide-y divide-white/6">
                {leaderboard.map((entry, idx) => (
                  <div key={entry.uid} className="py-2 flex items-center justify-between text-xs">
                    <span className="text-zinc-300 truncate">
                      {idx + 1}. {entry.displayName}
                    </span>
                    <span className="font-mono tabular-nums text-zinc-400">
                      {entry.challengePoints} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Active challenge editor */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#15151D] border border-white/8 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-zinc-400">
                  {active.difficulty} · {active.language.toUpperCase()} · {active.points} points
                </p>
                <h2 className="text-xl font-bold text-white">{active.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white rounded-lg cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {submitting ? 'Evaluating...' : 'Submit Solution'}
              </button>
            </div>
            <p className="text-sm text-zinc-300 leading-relaxed">{active.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-[#0B0B0F] border border-white/8 rounded-lg p-3">
                <p className="font-sans text-zinc-500 mb-1">Example Input</p>
                <pre className="text-zinc-200 whitespace-pre-wrap">{active.exampleInput}</pre>
              </div>
              <div className="bg-[#0B0B0F] border border-white/8 rounded-lg p-3">
                <p className="font-sans text-zinc-500 mb-1">Expected Output</p>
                <pre className="text-emerald-300 whitespace-pre-wrap">{active.expectedOutput}</pre>
              </div>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-white/8 h-80 bg-[#0B0B0F]">
            <Editor
              height="100%"
              theme="vs-dark"
              language={active.language}
              value={code}
              onChange={(v) => setCode(v ?? '')}
              options={{
                fontSize: 13,
                fontFamily: 'JetBrains Mono, ui-monospace, monospace',
                minimap: { enabled: false },
                automaticLayout: true,
              }}
            />
          </div>

          {verdict && (
            <div
              className={`p-4 rounded-xl border text-sm space-y-1 ${
                verdict.verdict === 'Accepted'
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                  : verdict.status === 'unconfigured'
                  ? 'bg-amber-500/10 border-amber-500/25 text-amber-200'
                  : 'bg-rose-500/10 border-rose-500/25 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {verdict.verdict === 'Accepted' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <span>{verdict.verdict}</span>
                {typeof verdict.totalTests === 'number' && verdict.totalTests > 0 && (
                  <span className="text-xs font-mono tabular-nums ml-auto">
                    {verdict.passedTests ?? 0}/{verdict.totalTests} passed
                  </span>
                )}
              </div>
              {verdict.message && <p className="text-xs opacity-90">{verdict.message}</p>}
              {verdict.compileOutput && (
                <pre className="text-xs font-mono bg-black/30 p-2 rounded mt-2 overflow-x-auto">
                  {verdict.compileOutput}
                </pre>
              )}
            </div>
          )}

          {history.length > 0 && (
            <div className="bg-[#15151D] border border-white/8 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">My Recent Submissions</h3>
              <div className="divide-y divide-white/6 text-xs">
                {history.map((sub) => (
                  <div key={sub.id} className="py-2 flex items-center justify-between gap-4">
                    <span className="text-zinc-300">{sub.challengeId} · {sub.language.toUpperCase()}</span>
                    <span className="text-zinc-400">{sub.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
