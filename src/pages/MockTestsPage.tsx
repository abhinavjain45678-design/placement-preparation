import React, { useEffect, useState } from 'react';
import { Clock, Flag, Play } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  DifficultyText,
  Input,
  ProgressBar,
  SectionHeader,
  Select,
} from '../components/ui/primitives';
import { COMPANY_TRACKS } from '../data/companiesAndHr';
import { apiRequest } from '../lib/api';
import { formatDurationSeconds } from '../lib/utils';
import type { McqQuestion, TestAttempt } from '../types/index';

interface TestBlueprint {
  id: string;
  testType: string;
  title: string;
  description: string;
  durationMins: number;
  defaultNegativeMarking: number;
  companyName?: string;
  questions: McqQuestion[];
}

interface GradedResponse {
  attempt: TestAttempt;
  questionResults: {
    questionId: string;
    isCorrect: boolean;
    isAttempted: boolean;
    userAnswer: string | string[] | null;
    correctAnswer: string | string[];
  }[];
}

export function MockTestsPage({ initialCompany }: { initialCompany?: string }) {
  const [blueprints, setBlueprints] = useState<TestBlueprint[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [selectedCompany, setSelectedCompany] = useState(initialCompany || '');
  const [negativeSetting, setNegativeSetting] = useState<number>(0.25);

  const [activeTest, setActiveTest] = useState<TestBlueprint | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [timeLeftSec, setTimeLeftSec] = useState(0);
  const [startTs, setStartTs] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [result, setResult] = useState<{ blueprint: TestBlueprint; graded: GradedResponse } | null>(
    null
  );

  useEffect(() => {
    if (initialCompany) setSelectedCompany(initialCompany);
  }, [initialCompany]);

  useEffect(() => {
    const query = selectedCompany ? `?company=${encodeURIComponent(selectedCompany)}` : '';
    apiRequest<{ blueprints: TestBlueprint[]; attempts: TestAttempt[] }>(`/api/tests/catalog${query}`)
      .then((res) => {
        setBlueprints(res.blueprints);
        setAttempts(res.attempts);
      })
      .catch(() => toast.error('Failed to load mock tests'));
  }, [selectedCompany]);

  useEffect(() => {
    if (!activeTest) return;
    if (timeLeftSec <= 0) {
      handleFinalSubmit(true);
      return;
    }
    const timer = setInterval(() => setTimeLeftSec((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTest, timeLeftSec]);

  const startTest = (bp: TestBlueprint) => {
    setActiveTest(bp);
    setCurrentIdx(0);
    setAnswers({});
    setMarked({});
    setConfirmSubmit(false);
    setResult(null);
    setTimeLeftSec(bp.durationMins * 60);
    setStartTs(Date.now());
  };

  const handleFinalSubmit = async (autoSubmitted = false) => {
    if (!activeTest) return;
    const bp = activeTest;
    setActiveTest(null);
    setConfirmSubmit(false);
    const elapsed = Math.max(1, Math.round((Date.now() - startTs) / 1000));
    try {
      const graded = await apiRequest<GradedResponse>('/api/tests/submit', {
        method: 'POST',
        body: {
          testType: bp.testType,
          title: bp.title,
          questionIds: bp.questions.map((q) => q.id),
          answers,
          negativeMarking: negativeSetting,
          timeTakenSec: elapsed,
        },
      });
      setResult({ blueprint: bp, graded });
      setAttempts((prev) => [graded.attempt, ...prev]);
      toast.success(
        autoSubmitted
          ? 'Time expired — test auto-submitted and graded.'
          : `Test submitted! Score: ${graded.attempt.score}/${graded.attempt.maxScore}`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit assessment');
    }
  };

  const toggleMultiOption = (qId: string, opt: string) => {
    setAnswers((prev) => {
      const existing = Array.isArray(prev[qId]) ? (prev[qId] as string[]) : [];
      const next = existing.includes(opt)
        ? existing.filter((o) => o !== opt)
        : [...existing, opt];
      return { ...prev, [qId]: next };
    });
  };

  if (activeTest) {
    const q = activeTest.questions[currentIdx];
    const currentAns = answers[q.id];
    const answeredCount = Object.values(answers).filter((v) =>
      Array.isArray(v) ? v.length > 0 : String(v).trim() !== ''
    ).length;

    return (
      <div className="space-y-5">
        <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {activeTest.title}
            </h1>
            <p className="text-xs text-slate-500">
              {activeTest.testType} · Negative Marking: -{negativeSetting} · Answered {answeredCount}/
              {activeTest.questions.length}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-mono text-sm font-semibold text-amber-500 tabular-nums">
              <Clock className="h-4 w-4" />
              {formatDurationSeconds(timeLeftSec)}
            </span>
            <Button size="sm" variant="danger" onClick={() => setConfirmSubmit(true)}>
              Submit Test
            </Button>
          </div>
        </Card>

        {confirmSubmit && (
          <Card className="p-4 border-amber-500/50 bg-amber-500/5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-800 dark:text-slate-200">
              Confirm submission? You have answered{' '}
              <strong className="font-mono">
                {answeredCount}/{activeTest.questions.length}
              </strong>{' '}
              questions.
            </p>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setConfirmSubmit(false)}>
                Continue Test
              </Button>
              <Button size="sm" variant="danger" onClick={() => handleFinalSubmit(false)}>
                Confirm & Grade
              </Button>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Active Question Panel */}
          <Card className="lg:col-span-8 p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Question {currentIdx + 1} of {activeTest.questions.length} · {q.topic} ·{' '}
                <DifficultyText difficulty={q.difficulty} />
              </span>
              <button
                onClick={() => setMarked((m) => ({ ...m, [q.id]: !m[q.id] }))}
                className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer ${
                  marked[q.id] ? 'text-amber-500' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {marked[q.id] ? 'Marked for Review' : 'Mark for Review'}
              </button>
            </div>

            <p className="text-base font-medium text-slate-900 dark:text-white leading-relaxed">
              {q.question}
            </p>

            {q.format === 'single-mcq' && (
              <div className="space-y-2.5">
                {(q.options ?? []).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                    className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                      currentAns === opt
                        ? 'border-violet-500 bg-violet-600/15 text-violet-700 dark:text-violet-300 font-medium'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {q.format === 'multi-select' && (
              <div className="space-y-2.5">
                <p className="text-xs text-cyan-600 dark:text-cyan-400">
                  Multiple Select: choose all options that apply.
                </p>
                {(q.options ?? []).map((opt) => {
                  const selected = Array.isArray(currentAns) && currentAns.includes(opt);
                  return (
                    <button
                      key={opt}
                      onClick={() => toggleMultiOption(q.id, opt)}
                      className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                        selected
                          ? 'border-cyan-500 bg-cyan-600/15 text-cyan-700 dark:text-cyan-300 font-medium'
                          : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {selected ? '[✓] ' : '[ ] '}
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {(q.format === 'numerical' || q.format === 'text') && (
              <div>
                <label htmlFor="mt-free-input" className="block text-xs text-slate-500 mb-1.5">
                  {q.format === 'numerical' ? 'Enter numerical answer' : 'Enter concise text answer'}
                </label>
                <Input
                  id="mt-free-input"
                  type={q.format === 'numerical' ? 'number' : 'text'}
                  value={typeof currentAns === 'string' ? currentAns : ''}
                  onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                  placeholder={q.format === 'numerical' ? 'e.g., 11' : 'Type your answer...'}
                />
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              >
                Previous
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setAnswers((prev) => {
                      const next = { ...prev };
                      delete next[q.id];
                      return next;
                    })
                  }
                >
                  Clear Response
                </Button>
                {currentIdx < activeTest.questions.length - 1 ? (
                  <Button size="sm" onClick={() => setCurrentIdx((i) => i + 1)}>
                    Save & Next
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => setConfirmSubmit(true)}>
                    Review & Submit
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Question Palette */}
          <Card className="lg:col-span-4 p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Question Palette
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {activeTest.questions.map((item, idx) => {
                const val = answers[item.id];
                const isAns = Array.isArray(val)
                  ? val.length > 0
                  : val !== undefined && String(val).trim() !== '';
                const isMarked = Boolean(marked[item.id]);
                let cls = 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400';
                if (idx === currentIdx) cls = 'border-violet-500 bg-violet-600 text-white';
                else if (isMarked) cls = 'border-amber-500 bg-amber-500/20 text-amber-500';
                else if (isAns) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-500';

                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-lg border font-mono text-xs font-medium cursor-pointer ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-slate-500 space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
              <p>Violet: Current · Green: Answered · Amber: Marked for review</p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Mock Test Center"
        description="Full assessment engine with countdown timers, question palette, mark-for-review, negative marking configuration, and topic-wise analytics."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="company-mock" className="text-xs text-slate-500 whitespace-nowrap">
                Company:
              </label>
              <Select
                id="company-mock"
                aria-label="Target company mock test"
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className="w-40 h-9"
              >
                <option value="">All Mock Tests</option>
                {COMPANY_TRACKS.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} Mock
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="neg-mark" className="text-xs text-slate-500 whitespace-nowrap">
                Negative Marking:
              </label>
              <Select
                id="neg-mark"
                value={negativeSetting}
                onChange={(e) => setNegativeSetting(Number(e.target.value))}
                className="w-32 h-9"
              >
                <option value={0}>None (0)</option>
                <option value={0.25}>-0.25</option>
                <option value={0.33}>-0.33</option>
                <option value={0.5}>-0.50</option>
              </Select>
            </div>
          </div>
        }
      />

      {/* Detailed Result Analysis View */}
      {result && (
        <Card className="p-6 border-violet-500/40 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <p className="text-xs text-violet-600 dark:text-violet-400 font-medium">
                Assessment Results · {result.graded.attempt.testType}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {result.graded.attempt.title}
              </h2>
            </div>
            <Button size="sm" variant="outline" onClick={() => setResult(null)}>
              Close Results
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              ['Total Score', `${result.graded.attempt.score}/${result.graded.attempt.maxScore}`],
              ['Correct', result.graded.attempt.correctCount],
              ['Incorrect', result.graded.attempt.incorrectCount],
              ['Unattempted', result.graded.attempt.unattemptedCount],
              ['Accuracy', `${result.graded.attempt.accuracy}%`],
            ].map(([label, val]) => (
              <div
                key={label as string}
                className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3"
              >
                <p className="text-[11px] text-slate-500">{label}</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {val}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-500">Topic-Wise Breakdown</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {result.graded.attempt.topicBreakdown.map((tb) => (
                <div key={tb.topic} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{tb.topic}</span>
                    <span className="font-mono text-slate-500">
                      {tb.correct}/{tb.total} ({tb.accuracy}%)
                    </span>
                  </div>
                  <ProgressBar value={tb.accuracy} color="cyan" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-500">Solution Explanations</h3>
            {result.blueprint.questions.map((q, i) => {
              const qr = result.graded.questionResults.find((r) => r.questionId === q.id);
              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1"
                >
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-slate-900 dark:text-white">
                      Q{i + 1}. {q.question}
                    </span>
                    <span
                      className={
                        qr?.isCorrect
                          ? 'text-emerald-500 font-semibold shrink-0'
                          : qr?.isAttempted
                            ? 'text-rose-500 font-semibold shrink-0'
                            : 'text-slate-400 shrink-0'
                      }
                    >
                      {qr?.isCorrect ? 'Correct' : qr?.isAttempted ? 'Incorrect' : 'Skipped'}
                    </span>
                  </div>
                  <p className="text-slate-500">
                    Correct Answer:{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {Array.isArray(q.correctAnswer) ? q.correctAnswer.join(', ') : q.correctAnswer}
                    </strong>
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Test Catalog */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {blueprints.map((bp) => (
          <Card key={bp.id} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
                {bp.testType}
              </p>
              <h2 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                {bp.title}
              </h2>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {bp.description}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {bp.questions.length} Qs · {bp.durationMins} mins
              </span>
              <Button size="sm" onClick={() => startTest(bp)}>
                <Play className="h-3.5 w-3.5" />
                Start Test
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Attempts Table */}
      {attempts.length > 0 && (
        <Card className="p-5">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3">
            Recorded Assessment History
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Test</th>
                  <th className="py-2 px-3">Type</th>
                  <th className="py-2 px-3">Score</th>
                  <th className="py-2 px-3">Accuracy</th>
                  <th className="py-2 pl-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">
                      {a.title}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{a.testType}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-violet-500 font-semibold">
                      {a.score}/{a.maxScore}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums">{a.accuracy}%</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-slate-500">
                      {formatDurationSeconds(a.timeTakenSec)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
