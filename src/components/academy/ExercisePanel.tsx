import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, HelpCircle } from 'lucide-react';
import { evaluateExerciseAttempt, type ExerciseEvaluationResult } from '../../lib/academyLogic';
import type { AcademyExercise } from '../../types';

const TYPE_LABELS: Record<AcademyExercise['type'], string> = {
  mcq: 'Multiple Choice',
  find_error: 'Find the Error',
  predict_output: 'Predict Output',
  fill_blank: 'Fill in the Blank',
  write_code: 'Write Code',
  match_terms: 'Match Terms',
  debug_program: 'Debug Program',
  mini_project: 'Mini-Project Task',
};

interface ExercisePanelProps {
  exercises: AcademyExercise[];
  savedResults: Record<string, boolean>;
  onResult: (exerciseId: string, correct: boolean) => void;
}

export function ExercisePanel({ exercises, savedResults, onResult }: ExercisePanelProps) {
  const [selectedOption, setSelectedOption] = useState<Record<string, number>>({});
  const [textInput, setTextInput] = useState<Record<string, string>>({});
  const [matchInput, setMatchInput] = useState<Record<string, Record<string, string>>>({});
  const [feedback, setFeedback] = useState<Record<string, ExerciseEvaluationResult>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});

  if (exercises.length === 0) return null;

  const submitExercise = (ex: AcademyExercise) => {
    const res = evaluateExerciseAttempt(ex, {
      selectedOptionIndex: selectedOption[ex.id],
      textAnswer: textInput[ex.id],
      codeAnswer: textInput[ex.id],
      matchedMap: matchInput[ex.id],
    });
    setFeedback((prev) => ({ ...prev, [ex.id]: res }));
    onResult(ex.id, res.correct);
  };

  const resetExercise = (exId: string) => {
    setFeedback((prev) => {
      const next = { ...prev };
      delete next[exId];
      return next;
    });
    setSelectedOption((prev) => {
      const next = { ...prev };
      delete next[exId];
      return next;
    });
    setTextInput((prev) => {
      const next = { ...prev };
      delete next[exId];
      return next;
    });
    setMatchInput((prev) => {
      const next = { ...prev };
      delete next[exId];
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {exercises.map((ex, idx) => (
        <ExerciseCard
          key={ex.id}
          index={idx}
          exercise={ex}
          solvedPreviously={Boolean(savedResults[ex.id])}
          selectedOption={selectedOption[ex.id]}
          onSelectOption={(val) => setSelectedOption((p) => ({ ...p, [ex.id]: val }))}
          textValue={textInput[ex.id] ?? ''}
          onTextChange={(val) => setTextInput((p) => ({ ...p, [ex.id]: val }))}
          matchValue={matchInput[ex.id] ?? {}}
          onMatchChange={(term, def) =>
            setMatchInput((p) => ({ ...p, [ex.id]: { ...(p[ex.id] ?? {}), [term]: def } }))
          }
          result={feedback[ex.id]}
          hintOpen={Boolean(showHint[ex.id])}
          onToggleHint={() => setShowHint((p) => ({ ...p, [ex.id]: !p[ex.id] }))}
          onSubmit={() => submitExercise(ex)}
          onReset={() => resetExercise(ex.id)}
        />
      ))}
    </div>
  );
}

interface CardProps {
  index: number;
  exercise: AcademyExercise;
  solvedPreviously: boolean;
  selectedOption?: number;
  onSelectOption: (v: number) => void;
  textValue: string;
  onTextChange: (v: string) => void;
  matchValue: Record<string, string>;
  onMatchChange: (term: string, def: string) => void;
  result?: ExerciseEvaluationResult;
  hintOpen: boolean;
  onToggleHint: () => void;
  onSubmit: () => void;
  onReset: () => void;
}

function ExerciseCard({
  index,
  exercise,
  solvedPreviously,
  selectedOption,
  onSelectOption,
  textValue,
  onTextChange,
  matchValue,
  onMatchChange,
  result,
  hintOpen,
  onToggleHint,
  onSubmit,
  onReset,
}: CardProps) {
  const shuffledDefs = useMemo(() => {
    const defs = (exercise.matchPairs ?? []).map((p) => p.definition);
    return [...defs].sort((a, b) => a.localeCompare(b));
  }, [exercise.matchPairs]);

  const isChoice =
    exercise.type === 'mcq' || exercise.type === 'find_error' || exercise.type === 'predict_output';
  const isCode =
    exercise.type === 'write_code' ||
    exercise.type === 'debug_program' ||
    exercise.type === 'mini_project';

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#12121A] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Exercise {index + 1} · {TYPE_LABELS[exercise.type]}
          {solvedPreviously && <span className="text-emerald-600 dark:text-emerald-400"> · Passed</span>}
        </p>
        {exercise.hint && (
          <button
            type="button"
            onClick={onToggleHint}
            className="inline-flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {hintOpen ? 'Hide Hint' : 'Hint'}
          </button>
        )}
      </div>

      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{exercise.prompt}</p>

      {hintOpen && exercise.hint && (
        <p className="text-xs text-violet-700 dark:text-violet-300 bg-violet-500/10 border border-violet-500/20 rounded-lg p-2.5">
          {exercise.hint}
        </p>
      )}

      {exercise.codeSnippet && (
        <pre className="text-xs font-mono bg-zinc-950 text-zinc-100 border border-zinc-800 rounded-lg p-3 overflow-x-auto leading-relaxed">
          <code>{exercise.codeSnippet}</code>
        </pre>
      )}

      {isChoice && (
        <div className="space-y-2">
          {(exercise.options ?? []).map((opt, idx) => {
            const picked = selectedOption === idx;
            const revealedWrong = result && picked && !result.correct;
            const revealedCorrect = result && idx === exercise.correctIndex;
            return (
              <button
                key={idx}
                type="button"
                disabled={Boolean(result)}
                onClick={() => onSelectOption(idx)}
                className={`w-full text-left px-3 py-2 text-xs rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${
                  revealedCorrect
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                    : revealedWrong
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-900 dark:text-rose-200'
                    : picked
                    ? 'bg-violet-500/15 border-violet-500 text-zinc-900 dark:text-white'
                    : 'bg-zinc-50 dark:bg-[#0B0B0F] border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-violet-500/50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {exercise.type === 'fill_blank' && (
        <input
          type="text"
          value={textValue}
          onChange={(e) => onTextChange(e.target.value)}
          disabled={Boolean(result)}
          placeholder="Type the missing syntax..."
          aria-label={`Answer for exercise ${index + 1}`}
          className="w-full h-9 px-3 text-xs font-mono rounded-lg border border-zinc-300 dark:border-white/15 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white focus:outline-none focus:border-violet-500"
        />
      )}

      {isCode && (
        <textarea
          rows={4}
          value={textValue}
          onChange={(e) => onTextChange(e.target.value)}
          disabled={Boolean(result)}
          placeholder={exercise.starterCode || 'Write your code solution here...'}
          aria-label={`Code answer for exercise ${index + 1}`}
          className="w-full p-3 text-xs font-mono rounded-lg border border-zinc-300 dark:border-white/15 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white focus:outline-none focus:border-violet-500 resize-y"
        />
      )}

      {exercise.type === 'match_terms' && (
        <div className="space-y-2">
          {(exercise.matchPairs ?? []).map((pair) => (
            <div key={pair.term} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <span className="sm:col-span-4 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {pair.term}
              </span>
              <select
                value={matchValue[pair.term] ?? ''}
                disabled={Boolean(result)}
                onChange={(e) => onMatchChange(pair.term, e.target.value)}
                aria-label={`Match definition for ${pair.term}`}
                className="sm:col-span-8 h-8 px-2 text-xs rounded-lg border border-zinc-300 dark:border-white/15 bg-zinc-50 dark:bg-[#0B0B0F] text-zinc-900 dark:text-white focus:outline-none focus:border-violet-500"
              >
                <option value="">Select definition...</option>
                {shuffledDefs.map((def) => (
                  <option key={def} value={def}>
                    {def}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {!result ? (
          <button
            type="button"
            onClick={onSubmit}
            disabled={isChoice && selectedOption === undefined}
            className="px-3.5 py-1.5 text-xs font-semibold bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-50 text-white rounded-lg transition-colors cursor-pointer"
          >
            Check Answer
          </button>
        ) : (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-zinc-200 dark:bg-white/10 hover:bg-zinc-300 dark:hover:bg-white/15 text-zinc-800 dark:text-zinc-200 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Try Again
          </button>
        )}
      </div>

      {result && (
        <div
          role="status"
          className={`rounded-lg p-3 text-xs space-y-1.5 border ${
            result.correct
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-200'
          }`}
        >
          <p className="font-semibold inline-flex items-center gap-1.5">
            {result.correct ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Correct!
              </>
            ) : (
              <>
                <XCircle className="w-3.5 h-3.5" />
                Not quite right
              </>
            )}
          </p>
          {!result.correct && result.wrongReason && (
            <p className="text-rose-800 dark:text-rose-300">Why incorrect: {result.wrongReason}</p>
          )}
          {!result.correct && result.correctAnswerLabel && (
            <p className="font-medium">Expected: {result.correctAnswerLabel}</p>
          )}
          <p className="text-zinc-700 dark:text-zinc-300">{result.explanation}</p>
        </div>
      )}
    </div>
  );
}
