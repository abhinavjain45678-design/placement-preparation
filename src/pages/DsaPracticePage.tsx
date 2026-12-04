import React, { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  DifficultyText,
  Input,
  SectionHeader,
  Select,
  Skeleton,
} from '../components/ui/primitives';
import { DSA_CATEGORIES } from '../data/dsaProblems';
import { COMPANY_TRACKS } from '../data/companiesAndHr';
import { apiRequest } from '../lib/api';
import { runJsInIsolatedWorker } from '../lib/jsSandbox';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { CodingProblem, CodingSubmission, ProgrammingLanguage } from '../types/index';

interface EnrichedProblem extends CodingProblem {
  solved: boolean;
  submissionCount: number;
  acceptanceRate: number | null;
}

interface RunResult {
  status: 'Accepted' | 'Needs Review' | 'Failed Checks';
  passedTests: number;
  totalTests: number;
  feedback: string;
  runtimeMs: number;
  executionMode?: 'sandbox' | 'ai-evaluator' | 'static-analysis';
  caseResults: {
    input: string;
    expectedOutput: string;
    actualOutput?: string;
    passed: boolean;
    note: string;
  }[];
}

export function DsaPracticePage({ initialCompany }: { initialCompany?: string }) {
  const { user, aiConfigured } = useAuth();
  const { theme } = useTheme();
  const [problems, setProblems] = useState<EnrichedProblem[]>([]);
  const [submissions, setSubmissions] = useState<CodingSubmission[]>([]);
  const [sandboxConfigured, setSandboxConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState(initialCompany || 'All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Solved' | 'Unsolved'>('All');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [language, setLanguage] = useState<ProgrammingLanguage>(user?.preferredLanguage || 'java');
  const [code, setCode] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [detailTab, setDetailTab] = useState<'statement' | 'hints' | 'solution' | 'history' | 'review'>('statement');
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [aiReview, setAiReview] = useState<{ review: string; aiMode: 'live' | 'demo' } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{
        problems: EnrichedProblem[];
        submissions: CodingSubmission[];
        sandboxConfigured: boolean;
      }>('/api/coding/problems');
      setProblems(res.problems);
      setSubmissions(res.submissions);
      setSandboxConfigured(res.sandboxConfigured);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load DSA problems');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (initialCompany) setCompanyFilter(initialCompany);
  }, [initialCompany]);

  const selectedProblem = useMemo(
    () => problems.find((p) => p.id === selectedId) ?? null,
    [problems, selectedId]
  );

  const openProblem = (prob: EnrichedProblem) => {
    setSelectedId(prob.id);
    const lang = user?.preferredLanguage || 'java';
    setLanguage(lang);
    setCode(prob.starterCode[lang]);
    setCustomInput('');
    setDetailTab('statement');
    setRunResult(null);
    setAiReview(null);
  };

  const handleLanguageChange = (nextLang: ProgrammingLanguage) => {
    setLanguage(nextLang);
    if (selectedProblem) {
      setCode(selectedProblem.starterCode[nextLang]);
      setRunResult(null);
      setAiReview(null);
    }
  };

  const handleRun = async () => {
    if (!selectedProblem) return;
    setRunning(true);
    try {
      // Run real isolated Web Worker test execution for JavaScript when inputs are JSON-structured
      if (language === 'javascript') {
        const jsRun = await runJsInIsolatedWorker({
          code,
          starterCode: selectedProblem.starterCode.javascript,
          testCases: selectedProblem.testCases,
          customInput,
        });
        if (jsRun?.executed) {
          setRunResult({
            status: jsRun.status,
            passedTests: jsRun.passedTests,
            totalTests: jsRun.totalTests,
            feedback: jsRun.feedback,
            runtimeMs: jsRun.runtimeMs,
            executionMode: 'sandbox',
            caseResults: jsRun.caseResults,
          });
          setRunning(false);
          return;
        }
      }

      const res = await apiRequest<RunResult>('/api/coding/run', {
        method: 'POST',
        body: { problemId: selectedProblem.id, language, code, customInput },
      });
      setRunResult(res);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Execution check failed');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedProblem) return;
    setRunning(true);
    try {
      let sandboxResult: Record<string, unknown> | undefined;
      if (language === 'javascript') {
        const jsRun = await runJsInIsolatedWorker({
          code,
          starterCode: selectedProblem.starterCode.javascript,
          testCases: selectedProblem.testCases,
          customInput,
        });
        if (jsRun?.executed) {
          sandboxResult = jsRun as unknown as Record<string, unknown>;
        }
      }

      const res = await apiRequest<{
        submission: CodingSubmission;
        caseResults: RunResult['caseResults'];
      }>('/api/coding/submit', {
        method: 'POST',
        body: { problemId: selectedProblem.id, language, code, customInput, sandboxResult },
      });
      setRunResult({
        status: res.submission.status,
        passedTests: res.submission.passedTests,
        totalTests: res.submission.totalTests,
        feedback: res.submission.feedback,
        runtimeMs: res.submission.runtimeMs,
        executionMode: res.submission.executionMode,
        caseResults: res.caseResults,
      });
      setSubmissions((prev) => [res.submission, ...prev]);
      if (res.submission.status === 'Accepted') {
        setProblems((prev) =>
          prev.map((p) => (p.id === selectedProblem.id ? { ...p, solved: true } : p))
        );
        toast.success('Submission accepted! Problem marked solved.');
      } else {
        toast.info(`Submission saved (${res.submission.status}). Review test feedback below.`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setRunning(false);
    }
  };

  const handleAiReview = async () => {
    if (!selectedProblem || reviewing) return;
    setReviewing(true);
    setDetailTab('review');
    try {
      const res = await apiRequest<{ review: string; aiMode: 'live' | 'demo' }>('/api/coding/review', {
        method: 'POST',
        body: { problemId: selectedProblem.id, language, code },
      });
      setAiReview(res);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Code review failed');
    } finally {
      setReviewing(false);
    }
  };

  const filtered = useMemo(() => {
    return problems.filter((p) => {
      if (topicFilter !== 'All' && p.category !== topicFilter) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (companyFilter !== 'All' && !p.companyTags.includes(companyFilter)) return false;
      if (statusFilter === 'Solved' && !p.solved) return false;
      if (statusFilter === 'Unsolved' && p.solved) return false;
      if (
        search.trim() &&
        !p.title.toLowerCase().includes(search.toLowerCase()) &&
        !p.category.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [problems, topicFilter, difficultyFilter, companyFilter, statusFilter, search]);

  if (selectedProblem) {
    const problemSubs = submissions.filter((s) => s.problemId === selectedProblem.id);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button size="sm" variant="outline" onClick={() => setSelectedId(null)}>
              <ArrowLeft className="h-4 w-4" />
              All Problems
            </Button>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {selectedProblem.title}
                {selectedProblem.solved && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-label="Solved" />
                )}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedProblem.category} · <DifficultyText difficulty={selectedProblem.difficulty} /> ·{' '}
                {selectedProblem.sourceLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Select
              aria-label="Programming language"
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as ProgrammingLanguage)}
              className="w-36 h-9"
            >
              <option value="java">Java</option>
              <option value="python">Python</option>
              <option value="cpp">C++</option>
              <option value="javascript">JavaScript</option>
            </Select>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setCode(selectedProblem.starterCode[language])}
              title="Reset starter template"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
            <Button size="sm" variant="outline" onClick={handleAiReview} disabled={reviewing}>
              <Sparkles className="h-3.5 w-3.5" />
              {reviewing ? 'Reviewing...' : 'AI Review'}
            </Button>
            <Button size="sm" variant="secondary" onClick={handleRun} disabled={running}>
              <Play className="h-3.5 w-3.5" />
              {running ? 'Running...' : 'Run Code'}
            </Button>
            <Button size="sm" onClick={handleSubmit} disabled={running}>
              <Send className="h-3.5 w-3.5" />
              Submit
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Panel: Problem Description / Hints / Solution / History / AI Review */}
          <Card className="lg:col-span-5 flex flex-col max-h-[700px] overflow-hidden">
            <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 px-3 pt-2 gap-1">
              {(
                [
                  ['statement', 'Statement'],
                  ['hints', 'Hints'],
                  ['solution', 'Solution'],
                  ['history', `History (${problemSubs.length})`],
                  ['review', 'AI Review'],
                ] as const
              ).map(([tabId, label]) => (
                <button
                  key={tabId}
                  onClick={() => setDetailTab(tabId)}
                  className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    detailTab === tabId
                      ? 'border-violet-500 text-violet-600 dark:text-violet-400'
                      : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
              {detailTab === 'statement' && (
                <>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedProblem.statement}
                  </p>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Companies: {selectedProblem.companyTags.join(' · ')}
                  </div>
                  <div className="space-y-3">
                    <h2 className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                      Examples
                    </h2>
                    {selectedProblem.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-slate-100 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3 font-mono text-xs space-y-1"
                      >
                        <div>
                          <span className="text-slate-500">Input: </span>
                          {ex.input}
                        </div>
                        <div>
                          <span className="text-slate-500">Output: </span>
                          {ex.output}
                        </div>
                        {ex.explanation && (
                          <div className="font-sans text-slate-500 pt-1">{ex.explanation}</div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div>
                    <h2 className="font-display text-xs font-semibold text-slate-900 dark:text-white mb-2">
                      Constraints
                    </h2>
                    <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-400 space-y-1 font-mono">
                      {selectedProblem.constraints.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {detailTab === 'hints' && (
                <div className="space-y-3">
                  {selectedProblem.hints.map((h, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-xs text-slate-700 dark:text-slate-300 flex gap-2.5"
                    >
                      <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              )}

              {detailTab === 'solution' && (
                <div className="space-y-4">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedProblem.solutionExplanation}
                  </p>
                  <div className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
                    Time: {selectedProblem.timeComplexity} · Space: {selectedProblem.spaceComplexity}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Reference ({language.toUpperCase()})
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setCode(selectedProblem.solutions[language]);
                        toast.info('Loaded reference solution into editor');
                      }}
                    >
                      Load into Editor
                    </Button>
                  </div>
                  <pre className="rounded-lg bg-slate-950 text-slate-200 p-4 text-xs overflow-x-auto border border-slate-800">
                    <code>{selectedProblem.solutions[language]}</code>
                  </pre>
                </div>
              )}

              {detailTab === 'history' && (
                <div className="space-y-3">
                  {problemSubs.length === 0 ? (
                    <p className="text-xs text-slate-500">No submissions yet for this problem.</p>
                  ) : (
                    problemSubs.map((sub) => (
                      <div
                        key={sub.id}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={
                              sub.status === 'Accepted'
                                ? 'font-semibold text-emerald-500'
                                : 'font-semibold text-amber-500'
                            }
                          >
                            {sub.status} ({sub.passedTests}/{sub.totalTests} checks)
                          </span>
                          <span className="font-mono text-slate-500">
                            {sub.language.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400">{sub.feedback}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {detailTab === 'review' && (
                <div className="space-y-3">
                  {reviewing ? (
                    <p className="text-xs text-slate-500">Analyzing your {language.toUpperCase()} code for bugs, edge cases, and complexity...</p>
                  ) : aiReview ? (
                    <div className="space-y-3">
                      <div className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
                        {aiReview.aiMode === 'live' ? 'Live Gemini Code Mentor' : 'Demo Review Mode'}
                      </div>
                      <div className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiReview.review}</ReactMarkdown>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-500">
                        Click <strong>AI Review</strong> above to get line-by-line debugging tips, boundary-case checks, and time/space complexity analysis on your current solution.
                      </p>
                      <Button size="sm" variant="outline" onClick={handleAiReview}>
                        <Sparkles className="h-3.5 w-3.5" />
                        Review Current Code
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Right Panel: Monaco Editor + Test Case Results */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <Card className="overflow-hidden border-slate-200 dark:border-slate-800">
              <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>Monaco Editor · {language.toUpperCase()}</span>
                <span>
                  {language === 'javascript'
                    ? 'Isolated JS Worker Sandbox (1.5s timeout)'
                    : sandboxConfigured
                      ? 'External Sandbox Execution'
                      : aiConfigured
                        ? 'Live Gemini AI Test-Case Judge'
                        : 'Safe Static & Structural Verification'}
                </span>
              </div>
              <div className="h-[360px]">
                <Editor
                  height="360px"
                  language={language === 'cpp' ? 'cpp' : language}
                  theme={theme === 'dark' ? 'vs-dark' : 'light'}
                  value={code}
                  onChange={(val) => setCode(val ?? '')}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    fontFamily: 'JetBrains Mono, monospace',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 12 },
                  }}
                />
              </div>
            </Card>

            <Card className="p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Test Cases & Execution Output
                </h2>
                {runResult && (
                  <span
                    className={`text-xs font-semibold ${
                      runResult.status === 'Accepted'
                        ? 'text-emerald-500'
                        : runResult.status === 'Needs Review'
                          ? 'text-amber-500'
                          : 'text-rose-500'
                    }`}
                  >
                    {runResult.status} · {runResult.passedTests}/{runResult.totalTests} passed ·{' '}
                    {runResult.runtimeMs}ms
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Input
                  aria-label="Custom test case input"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder={`Optional custom input (e.g. ${selectedProblem.testCases[0]?.input ?? 'nums=[1,2,3]'})`}
                  className="h-8 text-xs font-mono"
                />
              </div>

              {runResult ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {runResult.feedback}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {runResult.caseResults.map((tc, i) => (
                      <div
                        key={i}
                        className={`rounded-lg border p-2.5 text-xs font-mono ${
                          tc.passed
                            ? 'border-emerald-500/30 bg-emerald-500/5'
                            : 'border-rose-500/30 bg-rose-500/5'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">
                            {tc.expectedOutput === '(Custom Input)' ? 'Custom Case' : `Case ${i + 1}`}
                          </span>
                          <span className={tc.passed ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                            {tc.passed ? 'Passed' : 'Failed'}
                          </span>
                        </div>
                        <div className="mt-1 truncate text-slate-700 dark:text-slate-300">
                          In: {tc.input}
                        </div>
                        <div className="truncate text-slate-500">Exp: {tc.expectedOutput}</div>
                        {tc.actualOutput !== undefined && (
                          <div className="truncate text-cyan-600 dark:text-cyan-400">
                            Out: {tc.actualOutput}
                          </div>
                        )}
                        {tc.note && (
                          <div className="mt-1 font-sans text-[11px] text-slate-500">{tc.note}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedProblem.testCases.map((tc, i) => (
                    <div
                      key={i}
                      className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-2.5 text-xs font-mono"
                    >
                      <div className="text-slate-500">Sample Case {i + 1}</div>
                      <div className="mt-1 truncate text-slate-800 dark:text-slate-200">
                        In: {tc.input}
                      </div>
                      <div className="truncate text-slate-500">Exp: {tc.expectedOutput}</div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="DSA & Coding Practice"
        description="Original curated placement practice problems across all 16 core data structure and algorithm categories. Write solutions in Java, Python, C++, or JavaScript."
      />

      {/* Category Filter Bar */}
      <div className="flex flex-wrap gap-1.5">
        {['All', ...DSA_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setTopicFilter(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              topicFilter === cat
                ? 'bg-violet-600 text-white'
                : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-violet-500/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Input
          aria-label="Search DSA problems"
          placeholder="Search problems or topics..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          aria-label="Filter by difficulty"
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
        >
          <option value="All">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </Select>
        <Select
          aria-label="Filter by company"
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
        >
          <option value="All">All Companies</option>
          {COMPANY_TRACKS.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by solved status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Solved' | 'Unsolved')}
        >
          <option value="All">All Statuses</option>
          <option value="Solved">Solved Only</option>
          <option value="Unsolved">Unsolved Only</option>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-500">No coding problems match your active filters.</p>
          <Button
            size="sm"
            variant="outline"
            className="mt-3"
            onClick={() => {
              setSearch('');
              setTopicFilter('All');
              setDifficultyFilter('All');
              setCompanyFilter('All');
              setStatusFilter('All');
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D1322] text-xs text-slate-500">
                <tr>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Problem</th>
                  <th className="py-3 px-4 font-medium">Topic</th>
                  <th className="py-3 px-4 font-medium">Difficulty</th>
                  <th className="py-3 px-4 font-medium">Acceptance</th>
                  <th className="py-3 px-4 font-medium">Company Tags</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {filtered.map((prob) => (
                  <tr
                    key={prob.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      {prob.solved ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          Solved
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Unsolved</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white">
                      {prob.title}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                      {prob.category}
                    </td>
                    <td className="py-3.5 px-4">
                      <DifficultyText difficulty={prob.difficulty} />
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums">
                      {prob.acceptanceRate !== null ? `${prob.acceptanceRate}%` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400">
                      {prob.companyTags.slice(0, 3).join(' · ')}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button size="sm" variant="outline" onClick={() => openProblem(prob)}>
                        Solve
                      </Button>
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
