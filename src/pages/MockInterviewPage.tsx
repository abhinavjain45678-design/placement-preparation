import React, { useEffect, useState } from 'react';
import { Clock, Mic, MicOff, Play, Send, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  ProgressBar,
  SectionHeader,
  Select,
  Textarea,
} from '../components/ui/primitives';
import { COMPANY_TRACKS } from '../data/companiesAndHr';
import { apiRequest } from '../lib/api';
import { formatDurationSeconds } from '../lib/utils';
import type { Difficulty, MockInterviewSession } from '../types/index';

const INTERVIEW_TYPES = [
  'HR Interview',
  'Technical Interview',
  'Java Interview',
  'DSA Interview',
  'SQL Interview',
  'AI/ML Interview',
  'Company-Specific Interview',
];

export function MockInterviewPage({ initialCompany }: { initialCompany?: string }) {
  const [interviews, setInterviews] = useState<MockInterviewSession[]>([]);
  const [aiConfigured, setAiConfigured] = useState(false);

  const [interviewType, setInterviewType] = useState(
    initialCompany ? 'Company-Specific Interview' : 'Technical Interview'
  );
  const [companyName, setCompanyName] = useState(initialCompany || 'Amazon');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [totalQuestions, setTotalQuestions] = useState(3);

  const [activeSession, setActiveSession] = useState<MockInterviewSession | null>(null);
  const [answer, setAnswer] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [busy, setBusy] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [readAloud, setReadAloud] = useState(false);

  useEffect(() => {
    if (initialCompany) {
      setInterviewType('Company-Specific Interview');
      setCompanyName(initialCompany);
    }
  }, [initialCompany]);

  useEffect(() => {
    apiRequest<{ interviews: MockInterviewSession[]; aiConfigured: boolean }>('/api/interviews')
      .then((res) => {
        setInterviews(res.interviews);
        setAiConfigured(res.aiConfigured);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!readAloud || !activeSession || activeSession.status !== 'in_progress') return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const latestInterviewerMsg = [...activeSession.messages]
      .reverse()
      .find((m) => m.role === 'interviewer');
    if (!latestInterviewerMsg) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(latestInterviewerMsg.content);
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [readAloud, activeSession?.messages.length, activeSession?.status]);

  useEffect(() => {
    if (!activeSession || activeSession.status !== 'in_progress') return;
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [activeSession]);

  const startInterview = async () => {
    setBusy(true);
    try {
      const res = await apiRequest<{ session: MockInterviewSession }>('/api/interviews/start', {
        method: 'POST',
        body: {
          interviewType,
          companyName: interviewType === 'Company-Specific Interview' ? companyName : undefined,
          difficulty,
          totalQuestions,
        },
      });
      setActiveSession(res.session);
      setInterviews((prev) => [res.session, ...prev]);
      setElapsedSec(0);
      setAnswer('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to start interview');
    } finally {
      setBusy(false);
    }
  };

  const submitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !answer.trim() || busy) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ session: MockInterviewSession }>(
        `/api/interviews/${activeSession.id}/respond`,
        {
          method: 'POST',
          body: { answer, durationSec: elapsedSec },
        }
      );
      setActiveSession(res.session);
      setInterviews((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
      setAnswer('');
      if (res.session.status === 'completed') {
        toast.success('Interview completed! Detailed evaluation report ready.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to evaluate answer');
    } finally {
      setBusy(false);
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (!SpeechRec) {
      toast.info('Voice dictation is not supported in this browser. Type your response below.');
      return;
    }
    if (dictating) {
      setDictating(false);
      return;
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRec as any)();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.onstart = () => setDictating(true);
      recognition.onend = () => setDictating(false);
      recognition.onerror = () => setDictating(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.start();
    } catch {
      setDictating(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="AI Mock Interviews"
        description={
          aiConfigured
            ? 'Realistic one-question-at-a-time mock interviews with follow-ups and detailed rubric reports (Live Gemini AI).'
            : 'Demo Mode active (no live GEMINI_API_KEY configured). Uses deterministic interview bank & written-response rubric scoring.'
        }
        action={
          activeSession && (
            <Button size="sm" variant="outline" onClick={() => setActiveSession(null)}>
              New Interview Setup
            </Button>
          )
        }
      />

      {!activeSession ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Configure Your Mock Interview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mi-type" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Interview Track
                </label>
                <Select
                  id="mi-type"
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value)}
                >
                  {INTERVIEW_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </div>

              {interviewType === 'Company-Specific Interview' && (
                <div>
                  <label htmlFor="mi-company" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Target Company
                  </label>
                  <Select
                    id="mi-company"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  >
                    {COMPANY_TRACKS.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              <div>
                <label htmlFor="mi-diff" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Difficulty Level
                </label>
                <Select
                  id="mi-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                >
                  <option value="Easy">Easy (Campus Foundations)</option>
                  <option value="Medium">Medium (Standard SDE / Analyst)</option>
                  <option value="Hard">Hard (Product / Deep Dive)</option>
                </Select>
              </div>

              <div>
                <label htmlFor="mi-count" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Number of Questions
                </label>
                <Select
                  id="mi-count"
                  value={totalQuestions}
                  onChange={(e) => setTotalQuestions(Number(e.target.value))}
                >
                  {[2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} Questions
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 text-xs text-slate-600 dark:text-slate-400">
              Evaluation criteria: Technical Correctness, Concept Clarity, Written Communication, Problem Solving, Answer Structure, and Relevance. Text-based evaluation never fabricates vocal confidence or body-language scores.
            </div>

            <Button size="lg" onClick={startInterview} disabled={busy}>
              <Play className="h-4 w-4" />
              {busy ? 'Starting Interview...' : 'Start Mock Interview'}
            </Button>
          </Card>

          <Card className="lg:col-span-5 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
              Past Interview Reports
            </h2>
            {interviews.length === 0 ? (
              <p className="text-xs text-slate-500">
                No mock interviews completed yet. Configure and launch your first session.
              </p>
            ) : (
              <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {interviews.map((session) => (
                  <div key={session.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {session.companyName ? `${session.companyName} · ` : ''}
                        {session.interviewType}
                      </p>
                      <p className="text-xs text-slate-500">
                        {session.difficulty} · {session.status === 'completed' ? 'Completed' : 'In Progress'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {session.report && (
                        <span className="font-mono text-sm font-bold text-violet-500 tabular-nums">
                          {session.report.overallScore}/100
                        </span>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setActiveSession(session);
                          setElapsedSec(session.durationSec);
                        }}
                      >
                        {session.status === 'completed' ? 'Report' : 'Resume'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Active Header & Progress */}
          <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {activeSession.companyName ? `${activeSession.companyName} · ` : ''}
                {activeSession.interviewType} ({activeSession.difficulty})
              </p>
              <p className="text-xs text-slate-500">
                Question {Math.min(activeSession.currentQuestionIndex + 1, activeSession.totalQuestions)} of{' '}
                {activeSession.totalQuestions} ·{' '}
                {activeSession.aiMode === 'live' ? 'Live Gemini AI' : 'Demo Rubric Mode'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (readAloud && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                  setReadAloud((v) => !v);
                }}
                title="Read interviewer questions aloud"
              >
                {readAloud ? <Volume2 className="h-3.5 w-3.5 text-cyan-500" /> : <VolumeX className="h-3.5 w-3.5" />}
                {readAloud ? 'Voice On' : 'Read Aloud'}
              </Button>
              <div className="w-32 hidden sm:block">
                <ProgressBar
                  value={Math.round(
                    (activeSession.currentQuestionIndex / activeSession.totalQuestions) * 100
                  )}
                  color="cyan"
                />
              </div>
              <div className="flex items-center gap-1.5 font-mono text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                <Clock className="h-4 w-4 text-cyan-500" />
                {formatDurationSeconds(elapsedSec)}
              </div>
            </div>
          </Card>

          {/* Final Detailed Report */}
          {activeSession.status === 'completed' && activeSession.report && (
            <Card className="p-6 border-violet-500/50 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
                    Final Interview Evaluation Report
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    Overall Score: {activeSession.report.overallScore} / 100
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {activeSession.report.modalityNote}
                  </p>
                </div>
                <Button onClick={() => setActiveSession(null)}>Start Another Interview</Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  ['Technical', activeSession.report.skillScores.technicalCorrectness],
                  ['Clarity', activeSession.report.skillScores.conceptClarity],
                  ['Communication', activeSession.report.skillScores.communication],
                  ['Problem Solving', activeSession.report.skillScores.problemSolving],
                  ['Structure', activeSession.report.skillScores.answerStructure],
                  ['Relevance', activeSession.report.skillScores.relevance],
                ].map(([label, score]) => (
                  <div
                    key={label as string}
                    className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3"
                  >
                    <p className="text-[11px] text-slate-500">{label}</p>
                    <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {score}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="rounded-lg bg-slate-50 dark:bg-[#0D1322] p-4 border border-slate-200 dark:border-slate-800">
                  <p className="font-semibold text-emerald-500 mb-2">Strong Areas</p>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {activeSession.report.strongAreas.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-[#0D1322] p-4 border border-slate-200 dark:border-slate-800">
                  <p className="font-semibold text-amber-500 mb-2">Areas to Improve</p>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {activeSession.report.weakAreas.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-[#0D1322] p-4 border border-slate-200 dark:border-slate-800">
                  <p className="font-semibold text-cyan-500 mb-2">Recommended Revision</p>
                  <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc pl-4">
                    {activeSession.report.recommendedTopics.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          )}

          {/* Transcript & Per-Question Feedback */}
          <Card className="p-5 space-y-4">
            {activeSession.messages.map((msg) => (
              <div key={msg.id} className="space-y-2">
                <div
                  className={`rounded-xl p-4 text-sm ${
                    msg.role === 'interviewer'
                      ? 'bg-slate-100 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800'
                      : 'bg-violet-600/10 border border-violet-500/30 ml-4 sm:ml-10'
                  }`}
                >
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">
                    {msg.role === 'interviewer' ? 'AI Interviewer' : 'Your Response'}
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                    {msg.content}
                  </p>
                </div>

                {msg.evaluation && (
                  <div className="ml-4 sm:ml-10 rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1.5">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-500">
                      <span>Tech: {msg.evaluation.technicalCorrectness}</span>
                      <span>Clarity: {msg.evaluation.conceptClarity}</span>
                      <span>Structure: {msg.evaluation.structureScore}</span>
                      <span>Relevance: {msg.evaluation.relevance}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <strong>Feedback: </strong>
                      {msg.evaluation.feedback}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      <strong>Ideal Approach: </strong>
                      {msg.evaluation.idealAnswer}
                    </p>
                  </div>
                )}
              </div>
            ))}

            {activeSession.status === 'in_progress' && (
              <form onSubmit={submitAnswer} className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <label htmlFor="mi-answer" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Your Answer (include examples, complexity, or tradeoffs where relevant)
                </label>
                <Textarea
                  id="mi-answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Write your response clearly..."
                  className="min-h-[110px]"
                />
                <div className="flex items-center justify-between gap-3">
                  <Button type="button" variant="outline" size="sm" onClick={toggleVoiceInput}>
                    {dictating ? <MicOff className="h-4 w-4 text-rose-500" /> : <Mic className="h-4 w-4" />}
                    {dictating ? 'Listening...' : 'Voice Dictation'}
                  </Button>
                  <Button type="submit" disabled={busy || answer.trim().length < 3}>
                    <Send className="h-4 w-4" />
                    {busy ? 'Evaluating...' : 'Submit Answer'}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
