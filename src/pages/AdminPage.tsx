import React, { useEffect, useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  Input,
  SectionHeader,
  Select,
  Textarea,
} from '../components/ui/primitives';
import { DSA_CATEGORIES } from '../data/dsaProblems';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { CodingProblem, Difficulty, McqQuestion, UserProfile } from '../types/index';

interface AdminOverview {
  stats: {
    totalUsers: number;
    activeUsersToday: number;
    totalCodingProblems: number;
    totalAptitudeQuestions: number;
    totalCompanies: number;
    totalSubmissions: number;
    totalTestAttempts: number;
    totalMockInterviews: number;
  };
  users: {
    id: string;
    fullName: string;
    email: string;
    role: string;
    college: string;
    plan: string;
    createdAt: string;
  }[];
  customCodingProblems: CodingProblem[];
  customMcqQuestions: McqQuestion[];
}

export function AdminPage() {
  const { setUser } = useAuth();
  const [status, setStatus] = useState<{
    isAdmin: boolean;
    needsFirstRunClaim: boolean;
    envPasscodeConfigured: boolean;
  } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [overview, setOverview] = useState<AdminOverview | null>(null);

  // Add MCQ Form
  const [mcqQuestion, setMcqQuestion] = useState('');
  const [mcqTopic, setMcqTopic] = useState('Percentages');
  const [mcqOptions, setMcqOptions] = useState('Option A, Option B, Option C, Option D');
  const [mcqAnswer, setMcqAnswer] = useState('Option A');
  const [mcqExplanation, setMcqExplanation] = useState('');

  // Add Coding Problem Form
  const [dsaTitle, setDsaTitle] = useState('');
  const [dsaCategory, setDsaCategory] = useState('Arrays');
  const [dsaDifficulty, setDsaDifficulty] = useState<Difficulty>('Medium');
  const [dsaStatement, setDsaStatement] = useState('');

  const loadAdmin = async () => {
    try {
      const st = await apiRequest<{
        isAdmin: boolean;
        needsFirstRunClaim: boolean;
        envPasscodeConfigured: boolean;
      }>('/api/admin/status');
      setStatus(st);
      if (st.isAdmin) {
        const ov = await apiRequest<AdminOverview>('/api/admin/overview');
        setOverview(ov);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load admin status');
    }
  };

  useEffect(() => {
    loadAdmin();
  }, []);

  const handleAuthAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!status) return;
    const endpoint = status.needsFirstRunClaim ? '/api/admin/claim' : '/api/admin/unlock';
    try {
      const res = await apiRequest<{ user: UserProfile; message: string }>(endpoint, {
        method: 'POST',
        body: { passcode },
      });
      setUser(res.user);
      setPasscode('');
      toast.success(res.message);
      await loadAdmin();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Admin verification failed');
    }
  };

  const addMcq = async (e: React.FormEvent) => {
    e.preventDefault();
    const opts = mcqOptions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      await apiRequest('/api/admin/questions/mcq', {
        method: 'POST',
        body: {
          section: 'Quantitative Aptitude',
          topic: mcqTopic,
          difficulty: 'Medium',
          question: mcqQuestion,
          options: opts,
          correctAnswer: mcqAnswer,
          explanation: mcqExplanation,
        },
      });
      setMcqQuestion('');
      setMcqExplanation('');
      toast.success('Custom MCQ published to question bank');
      await loadAdmin();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add MCQ');
    }
  };

  const addCodingProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/questions/coding', {
        method: 'POST',
        body: {
          title: dsaTitle,
          category: dsaCategory,
          difficulty: dsaDifficulty,
          statement: dsaStatement,
        },
      });
      setDsaTitle('');
      setDsaStatement('');
      toast.success('Custom coding problem added to DSA bank');
      await loadAdmin();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add coding problem');
    }
  };

  const deleteCustomItem = async (kind: 'mcq' | 'coding', id: string) => {
    try {
      await apiRequest(`/api/admin/questions/${kind}/${id}`, { method: 'DELETE' });
      toast.success('Removed item');
      await loadAdmin();
    } catch {
      toast.error('Failed to remove item');
    }
  };

  if (!status) {
    return <Card className="p-6 text-sm text-slate-500">Checking administrator verification...</Card>;
  }

  if (!status.isAdmin) {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Admin Dashboard"
          description="Protected by server-verified administrator roles. Frontend role flags are never trusted."
        />
        <Card className="p-6 max-w-md space-y-4">
          <div className="flex items-center gap-2.5 text-violet-500">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {status.needsFirstRunClaim
                ? 'First-Run Administrator Setup'
                : 'Verify Administrator Passcode'}
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {status.needsFirstRunClaim
              ? 'No administrator passcode is configured yet. Choose a strong passcode (8+ characters) to claim administrator ownership on this server. Once claimed, this setup form locks permanently.'
              : 'Enter the server administrator passcode to verify your account and access question bank management.'}
          </p>
          <form onSubmit={handleAuthAdmin} className="space-y-3">
            <label htmlFor="adm-pass" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Administrator Passcode
            </label>
            <Input
              id="adm-pass"
              type="password"
              required
              minLength={8}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Minimum 8 characters"
            />
            <Button type="submit" className="w-full">
              {status.needsFirstRunClaim ? 'Claim Administrator Role' : 'Unlock Admin Panel'}
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Admin Dashboard"
        description="Server-verified administration for users, question banks, and platform activity."
      />

      {overview && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              ['Registered Users', overview.stats.totalUsers],
              ['Active Today', overview.stats.activeUsersToday],
              ['DSA Problems', overview.stats.totalCodingProblems],
              ['Aptitude MCQs', overview.stats.totalAptitudeQuestions],
              ['Company Tracks', overview.stats.totalCompanies],
              ['Code Submissions', overview.stats.totalSubmissions],
              ['Test Attempts', overview.stats.totalTestAttempts],
              ['Mock Interviews', overview.stats.totalMockInterviews],
            ].map(([label, value]) => (
              <Card key={label as string} className="p-4">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {value}
                </p>
              </Card>
            ))}
          </div>

          {/* Question Bank Management */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-5 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Add Aptitude / Practice MCQ
              </h2>
              <form onSubmit={addMcq} className="space-y-3">
                <Input
                  placeholder="Topic (e.g., Percentages)"
                  value={mcqTopic}
                  onChange={(e) => setMcqTopic(e.target.value)}
                  required
                />
                <Textarea
                  placeholder="Question prompt..."
                  value={mcqQuestion}
                  onChange={(e) => setMcqQuestion(e.target.value)}
                  required
                />
                <Input
                  placeholder="Comma-separated options"
                  value={mcqOptions}
                  onChange={(e) => setMcqOptions(e.target.value)}
                  required
                />
                <Input
                  placeholder="Exact correct option text"
                  value={mcqAnswer}
                  onChange={(e) => setMcqAnswer(e.target.value)}
                  required
                />
                <Input
                  placeholder="Short explanation"
                  value={mcqExplanation}
                  onChange={(e) => setMcqExplanation(e.target.value)}
                />
                <Button size="sm" type="submit">
                  Publish MCQ
                </Button>
              </form>

              {overview.customMcqQuestions.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-slate-500">Custom MCQs</p>
                  {overview.customMcqQuestions.map((q) => (
                    <div key={q.id} className="flex items-center justify-between text-xs gap-2">
                      <span className="truncate">{q.question}</span>
                      <button
                        onClick={() => deleteCustomItem('mcq', q.id)}
                        aria-label="Delete MCQ"
                        className="text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Add DSA Coding Problem
              </h2>
              <form onSubmit={addCodingProblem} className="space-y-3">
                <Input
                  placeholder="Problem title"
                  value={dsaTitle}
                  onChange={(e) => setDsaTitle(e.target.value)}
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <Select value={dsaCategory} onChange={(e) => setDsaCategory(e.target.value)}>
                    {DSA_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                  <Select
                    value={dsaDifficulty}
                    onChange={(e) => setDsaDifficulty(e.target.value as Difficulty)}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </Select>
                </div>
                <Textarea
                  placeholder="Problem statement..."
                  value={dsaStatement}
                  onChange={(e) => setDsaStatement(e.target.value)}
                  required
                />
                <Button size="sm" type="submit">
                  Publish Coding Problem
                </Button>
              </form>

              {overview.customCodingProblems.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-slate-500">Custom Coding Problems</p>
                  {overview.customCodingProblems.map((p) => (
                    <div key={p.id} className="flex items-center justify-between text-xs gap-2">
                      <span className="truncate">
                        {p.title} ({p.category})
                      </span>
                      <button
                        onClick={() => deleteCustomItem('coding', p.id)}
                        aria-label="Delete coding problem"
                        className="text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Registered Users Table */}
          <Card className="p-5">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-3">
              Registered Users
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 px-3">Email</th>
                    <th className="py-2 px-3">College</th>
                    <th className="py-2 px-3">Role</th>
                    <th className="py-2 pl-3">Plan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                  {overview.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-white">
                        {u.fullName}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{u.email}</td>
                      <td className="py-2.5 px-3 text-slate-500">{u.college || '—'}</td>
                      <td className="py-2.5 px-3 font-mono">{u.role}</td>
                      <td className="py-2.5 pl-3 font-mono uppercase">{u.plan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
