import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Play, RotateCcw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  DifficultyText,
  ProgressBar,
  SectionHeader,
  Select,
} from '../components/ui/primitives';
import { APTITUDE_TOPICS } from '../data/aptitudeAndTests';
import { apiRequest } from '../lib/api';
import { formatDurationSeconds } from '../lib/utils';
import type { AptitudeSection, McqQuestion, TestAttempt } from '../types/index';

export function AptitudePage() {
  const [questions, setQuestions] = useState<McqQuestion[]>([]);
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [section, setSection] = useState<AptitudeSection>('Quantitative Aptitude');
  const [topic, setTopic] = useState<string>('All');
  const [difficulty, setDifficulty] = useState<string>('All');

  // Instant practice selections
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, string>>({});

  // Timed Sprint mode
  const [sprintActive, setSprintActive] = useState(false);
  const [sprintQuestions, setSprintQuestions] = useState<McqQuestion[]>([]);
  const [sprintAnswers, setSprintAnswers] = useState<Record<string, string>>({});
  const [timeLeftSec, setTimeLeftSec] = useState(300);
  const [sprintStartTs, setSprintStartTs] = useState(0);
  const [latestAttempt, setLatestAttempt] = useState<TestAttempt | null>(null);

  useEffect(() => {
    apiRequest<{ questions: McqQuestion[]; attempts: TestAttempt[]; aiConfigured?: boolean }>(
      '/api/aptitude/questions'
    )
      .then((res) => {
        setQuestions(res.questions);
        setAttempts(res.attempts);
        setAiConfigured(Boolean(res.aiConfigured));
      })
      .catch(() => toast.error('Failed to load aptitude questions'));
  }, []);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (q.section !== section) return false;
      if (topic !== 'All' && q.topic !== topic) return false;
      if (difficulty !== 'All' && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [questions, section, topic, difficulty]);

  useEffect(() => {
    if (!sprintActive) return;
    if (timeLeftSec <= 0) {
      submitSprint();
      return;
    }
    const timer = setInterval(() => setTimeLeftSec((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sprintActive, timeLeftSec]);

  const startTimedSprint = () => {
    const pool = filtered.length >= 3 ? filtered.slice(0, 10) : questions.slice(0, 10);
    setSprintQuestions(pool);
    setSprintAnswers({});
    setTimeLeftSec(pool.length * 45);
    setSprintStartTs(Date.now());
    setLatestAttempt(null);
    setSprintActive(true);
  };

  const submitSprint = async () => {
    if (!sprintActive) return;
    setSprintActive(false);
    const elapsed = Math.max(1, Math.round((Date.now() - sprintStartTs) / 1000));
    try {
      const res = await apiRequest<{ attempt: TestAttempt }>('/api/tests/submit', {
        method: 'POST',
        body: {
          testType: 'Aptitude Assessment',
          title: `${section} Timed Sprint`,
          questionIds: sprintQuestions.map((q) => q.id),
          answers: sprintAnswers,
          negativeMarking: 0,
          timeTakenSec: elapsed,
        },
      });
      setLatestAttempt(res.attempt);
      setAttempts((prev) => [res.attempt, ...prev]);
      toast.success(`Sprint graded: ${res.attempt.score}/${res.attempt.maxScore} (${res.attempt.accuracy}% accuracy)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to grade aptitude sprint');
    }
  };

  const generateAiSet = async () => {
    if (generatingAi) return;
    setGeneratingAi(true);
    try {
      const res = await apiRequest<{ questions: McqQuestion[] }>('/api/aptitude/generate', {
        method: 'POST',
        body: { section, topic, difficulty, count: 5 },
      });
      setQuestions((prev) => [...res.questions, ...prev]);
      toast.success(`Generated ${res.questions.length} fresh ${section} MCQs with Gemini AI!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not generate AI questions');
    } finally {
      setGeneratingAi(false);
    }
  };

  const selectInstantAnswer = (q: McqQuestion, opt: string) => {
    setPracticeAnswers((p) => ({ ...p, [q.id]: opt }));
    apiRequest('/api/aptitude/practice-answer', {
      method: 'POST',
      body: {
        questionId: q.id,
        isCorrect: opt === q.correctAnswer,
        topic: q.topic,
      },
    }).catch(() => {});
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Aptitude Preparation"
        description="Practice Quantitative Aptitude, Logical Reasoning, and Verbal Ability with instant explanations, AI-generated practice sets, or timed sprints."
        action={
          !sprintActive ? (
            <div className="flex flex-wrap items-center gap-2">
              {aiConfigured && (
                <Button size="sm" variant="outline" onClick={generateAiSet} disabled={generatingAi}>
                  <Sparkles className="h-4 w-4" />
                  {generatingAi ? 'Generating...' : 'Generate 5 AI MCQs'}
                </Button>
              )}
              <Button size="sm" onClick={startTimedSprint}>
                <Play className="h-4 w-4" />
                Start Timed Sprint
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="danger" onClick={submitSprint}>
              Finish & Grade
            </Button>
          )
        }
      />

      {/* Section Tabs */}
      {!sprintActive && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800/80 p-1 gap-1">
            {(Object.keys(APTITUDE_TOPICS) as AptitudeSection[]).map((sec) => (
              <button
                key={sec}
                onClick={() => {
                  setSection(sec);
                  setTopic('All');
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  section === sec
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#111827] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Select
              aria-label="Filter aptitude topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-52 h-9"
            >
              <option value="All">All {section} Topics</option>
              {APTITUDE_TOPICS[section].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter aptitude difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-36 h-9"
            >
              <option value="All">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </Select>
          </div>
        </div>
      )}

      {/* Timed Sprint View */}
      {sprintActive ? (
        <div className="space-y-4">
          <Card className="p-4 flex items-center justify-between">
            <div className="text-sm font-medium text-slate-900 dark:text-white">
              Timed Sprint · {Object.keys(sprintAnswers).length}/{sprintQuestions.length} answered
            </div>
            <div className="flex items-center gap-2 font-mono text-sm font-semibold text-amber-500 tabular-nums">
              <Clock className="h-4 w-4" />
              {formatDurationSeconds(timeLeftSec)}
            </div>
          </Card>

          <div className="space-y-4">
            {sprintQuestions.map((q, idx) => (
              <Card key={q.id} className="p-5">
                <p className="text-xs text-slate-500 mb-1">
                  Q{idx + 1} · {q.topic} · <DifficultyText difficulty={q.difficulty} />
                </p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{q.question}</p>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(q.options ?? []).map((opt) => {
                    const selected = sprintAnswers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        onClick={() => setSprintAnswers((p) => ({ ...p, [q.id]: opt }))}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                          selected
                            ? 'border-violet-500 bg-violet-600/15 text-violet-700 dark:text-violet-300 font-medium'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Latest Sprint Summary */}
          {latestAttempt && (
            <Card className="p-5 border-violet-500/40 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Sprint Result: {latestAttempt.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Speed: {Math.round(latestAttempt.timeTakenSec / Math.max(1, latestAttempt.totalQuestions))}s / question · Accuracy: {latestAttempt.accuracy}%
                  </p>
                </div>
                <span className="font-mono text-2xl font-bold text-violet-500 tabular-nums">
                  {latestAttempt.score}/{latestAttempt.maxScore}
                </span>
              </div>
              <ProgressBar value={latestAttempt.accuracy} color="emerald" />
            </Card>
          )}

          {/* Topic-wise Interactive Practice Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-4">
              {filtered.map((q, idx) => {
                const chosen = practiceAnswers[q.id];
                const answered = Boolean(chosen);
                const isCorrect = chosen === q.correctAnswer;
                return (
                  <Card key={q.id} className="p-5">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span>
                        {idx + 1}. {q.topic} · <DifficultyText difficulty={q.difficulty} />
                      </span>
                      {answered && (
                        <button
                          onClick={() =>
                            setPracticeAnswers((prev) => {
                              const next = { ...prev };
                              delete next[q.id];
                              return next;
                            })
                          }
                          className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" /> Retry
                        </button>
                      )}
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                      {q.question}
                    </p>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options ?? []).map((opt) => {
                        let cls =
                          'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-500/50';
                        if (answered) {
                          if (opt === q.correctAnswer) {
                            cls =
                              'border-emerald-500 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-medium';
                          } else if (opt === chosen) {
                            cls =
                              'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-300 font-medium';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            disabled={answered}
                            onClick={() => selectInstantAnswer(q, opt)}
                            className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div className="mt-3 rounded-lg bg-slate-100 dark:bg-[#0D1322] p-3 text-xs text-slate-700 dark:text-slate-300">
                        <strong className={isCorrect ? 'text-emerald-500' : 'text-rose-500'}>
                          {isCorrect ? 'Correct! ' : `Incorrect (Correct: ${q.correctAnswer}). `}
                        </strong>
                        {q.explanation}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>

            {/* Right Column: Topic Index & Previous Attempts */}
            <div className="lg:col-span-4 space-y-5">
              <Card className="p-5">
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
                  {section} Syllabus ({APTITUDE_TOPICS[section].length} Topics)
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {APTITUDE_TOPICS[section].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTopic(topic === t ? 'All' : t)}
                      className={`rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                        topic === t
                          ? 'bg-violet-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
                  Previous Aptitude Attempts
                </h2>
                {attempts.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Complete a timed sprint to track speed and accuracy trends here.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                    {attempts.slice(0, 5).map((a) => (
                      <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-white truncate">
                            {a.title}
                          </p>
                          <p className="text-slate-500">
                            {a.accuracy}% accuracy · {a.timeTakenSec}s
                          </p>
                        </div>
                        <span className="font-mono font-semibold text-violet-500 tabular-nums">
                          {a.score}/{a.maxScore}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
