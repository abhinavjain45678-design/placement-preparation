import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  Circle,
  Code2,
  Mic,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button, Card, ProgressBar, Skeleton } from '../components/ui/primitives';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import type { AppRoute } from '../components/layout/AppShell';
import type { DailyActivity, ReadinessBreakdown, StudyPlan, UserPreferences } from '../types/index';

interface DashboardPayload {
  readiness: ReadinessBreakdown;
  weeklyActivity: { date: string; label: string; questions: number; minutes: number }[];
  todayActivity: DailyActivity;
  recentItems: { title: string; module: string; route: string; accessedAt: string }[];
  recommendations: { skill: string; currentScore: number; action: string; route: string }[];
  activePlan: StudyPlan | null;
  preferences: UserPreferences | null;
}

export function DashboardPage({
  onNavigate,
}: {
  onNavigate: (r: AppRoute, ctx?: { companyName?: string }) => void;
}) {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);

  const loadDashboard = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await apiRequest<DashboardPayload>('/api/dashboard');
      setData(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(true);
  }, [loadDashboard]);

  async function toggleUpcomingTask(planId: string, taskId: string, title: string) {
    setTogglingTaskId(taskId);
    try {
      await apiRequest(`/api/study-plans/${planId}/tasks/${taskId}/toggle`, {
        method: 'POST',
      });
      toast.success(`Completed: ${title}`);
      await loadDashboard(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update study task');
    } finally {
      setTogglingTaskId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="h-72 lg:col-span-7" />
          <Skeleton className="h-72 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="p-6">
        <p className="text-sm text-rose-500">{error || 'Unable to load dashboard.'}</p>
      </Card>
    );
  }

  const { readiness, todayActivity, preferences } = data;
  const goals = [
    {
      label: `Solve ${preferences?.dailyGoalCoding ?? 2} coding problems`,
      current: todayActivity.codingSolved,
      target: preferences?.dailyGoalCoding ?? 2,
      route: 'dsa' as AppRoute,
    },
    {
      label: `Complete ${preferences?.dailyGoalAptitude ?? 10} aptitude questions`,
      current: todayActivity.aptitudeSolved,
      target: preferences?.dailyGoalAptitude ?? 10,
      route: 'aptitude' as AppRoute,
    },
    {
      label: `Revise ${preferences?.dailyGoalTechConcepts ?? 5} technical concepts`,
      current: todayActivity.techConceptsRevised,
      target: preferences?.dailyGoalTechConcepts ?? 5,
      route: 'technical' as AppRoute,
    },
    {
      label: `Complete ${preferences?.dailyGoalInterview ?? 1} interview exercise`,
      current: todayActivity.interviewsCompleted,
      target: preferences?.dailyGoalInterview ?? 1,
      route: 'interviews' as AppRoute,
    },
  ];

  const upcomingTasks = (data.activePlan?.tasks ?? []).filter((t) => !t.completed).slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {user?.college ? `${user.college} · ` : ''}
            Target: {user?.targetCompanies?.slice(0, 3).join(', ') || 'Campus Placements'} · Stack:{' '}
            {user?.preferredLanguage?.toUpperCase()}
          </p>
        </div>
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          <Button size="sm" onClick={() => onNavigate('dsa')}>
            <Code2 className="h-4 w-4" />
            Start Coding
          </Button>
          <Button size="sm" variant="outline" onClick={() => onNavigate('aptitude')}>
            <Brain className="h-4 w-4" />
            Take Aptitude Test
          </Button>
          <Button size="sm" variant="outline" onClick={() => onNavigate('interviews')}>
            <Mic className="h-4 w-4" />
            Start Mock Interview
          </Button>
          <Button size="sm" variant="secondary" onClick={() => onNavigate('coach')}>
            <Bot className="h-4 w-4" />
            Ask AI Tutor
          </Button>
        </div>
      </div>

      {/* Top 4 KPI Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Placement Readiness Score
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-bold text-violet-600 dark:text-violet-400 tabular-nums">
              {readiness.overallScore}
            </span>
            <span className="text-xs text-slate-500">/ 100</span>
          </div>
          <ProgressBar value={readiness.overallScore} className="mt-3" color="violet" />
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Questions Solved
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {readiness.totalQuestionsSolved}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Coding accuracy: {readiness.codingAccuracy}% · MCQ: {readiness.mcqAccuracy}%
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Mock Interviews Completed
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
            {readiness.mockInterviewsCompleted}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Text-rubric evaluated sessions
          </p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Current Learning Streak
          </p>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {readiness.streakDays} <span className="text-sm font-sans font-normal">days</span>
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Today: {todayActivity.studyMinutes} mins logged
          </p>
        </Card>
      </div>

      {/* Charts Row: Weekly Performance & Skill Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="p-5 lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Weekly Performance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily questions & concepts completed over the last 7 days
              </p>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Full Analytics
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="questions"
                  name="Items Completed"
                  stroke="#8B5CF6"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#8B5CF6' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="minutes"
                  name="Study Minutes"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#06B6D4' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Skill Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Recorded mastery across DSA, Java, SQL, Aptitude, AI/ML & Interviews
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={readiness.skillRadar}>
                <PolarGrid stroke="rgba(148,163,184,0.25)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.3}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Lower Grid: Daily Goals, Continue Learning, Recommended for You, Upcoming Preparation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Goals */}
        <Card className="p-5">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Daily Goals
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Updates automatically as you submit code, complete quizzes, or finish topics.
          </p>
          <div className="space-y-3.5">
            {goals.map((g) => {
              const done = g.current >= g.target;
              const pct = Math.min(100, Math.round((g.current / g.target) * 100));
              return (
                <div key={g.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <button
                      onClick={() => onNavigate(g.route)}
                      className="flex items-center gap-2 text-left text-slate-800 dark:text-slate-200 hover:text-violet-600 dark:hover:text-violet-400 cursor-pointer"
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <span>{g.label}</span>
                    </button>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {g.current}/{g.target}
                    </span>
                  </div>
                  <ProgressBar value={pct} color={done ? 'emerald' : 'violet'} />
                </div>
              );
            })}
          </div>
        </Card>

        {/* Recommended for You */}
        <Card className="p-5">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Recommended for You
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Prioritized from your lowest recorded skill areas
          </p>
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {data.recommendations.map((rec) => (
              <div key={rec.skill} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {rec.action}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Focus skill: {rec.skill} · Current recorded score: {rec.currentScore}%
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onNavigate(rec.route as AppRoute)}
                >
                  Practice
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </Card>

        {/* Continue Learning */}
        <Card className="p-5">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Continue Learning
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Recently accessed problems, technical modules, and assessments
          </p>
          {data.recentItems.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No recent practice sessions logged yet.
              </p>
              <Button size="sm" className="mt-3" onClick={() => onNavigate('dsa')}>
                Solve Your First DSA Problem
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {data.recentItems.map((item) => (
                <div key={item.title} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.module}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onNavigate(item.route as AppRoute)}
                  >
                    Resume
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming Preparation */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Upcoming Preparation
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {data.activePlan ? data.activePlan.title : 'Generate a personalized study schedule'}
              </p>
            </div>
            <button
              onClick={() => onNavigate('planner')}
              className="text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Open Planner
            </button>
          </div>
          {upcomingTasks.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No pending milestones in your study planner.
              </p>
              <Button size="sm" variant="outline" className="mt-3" onClick={() => onNavigate('planner')}>
                Create 7-Day Study Plan
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {upcomingTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  disabled={!data.activePlan || togglingTaskId === task.id}
                  onClick={() =>
                    data.activePlan && toggleUpcomingTask(data.activePlan.id, task.id, task.title)
                  }
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left group hover:bg-slate-50 dark:hover:bg-slate-900/50 -mx-2 px-2 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {togglingTaskId === task.id ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-400 group-hover:text-violet-500 mt-0.5 shrink-0 transition-colors" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {task.category} · {task.scheduledDate} · {task.durationMins} mins
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-400 group-hover:text-violet-500 shrink-0">
                    Mark done
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
