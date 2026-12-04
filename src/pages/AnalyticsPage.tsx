import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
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
import { Card, ProgressBar, SectionHeader, Skeleton } from '../components/ui/primitives';
import { apiRequest } from '../lib/api';
import type { ReadinessBreakdown } from '../types/index';

interface AnalyticsPayload {
  readiness: ReadinessBreakdown;
  weeklyActivity: { date: string; label: string; questions: number; minutes: number }[];
  difficultyDistribution: { difficulty: string; solved: number; total: number }[];
  topicPerformance: { topic: string; accuracy: number; total: number }[];
  accuracyTrend: { attempt: string; accuracy: number; scorePct: number }[];
  totalStudyMinutes: number;
}

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<AnalyticsPayload>('/api/dashboard')
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  const { readiness } = data;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Performance Analytics"
        description="Transparent metrics across coding accuracy, MCQ accuracy, mock interviews, study time, and weighted placement readiness."
      />

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          ['Readiness Score', `${readiness.overallScore}/100`],
          ['Questions Solved', readiness.totalQuestionsSolved],
          ['Study Time', `${Math.round(data.totalStudyMinutes / 60)}h ${data.totalStudyMinutes % 60}m`],
          ['Coding Accuracy', `${readiness.codingAccuracy}%`],
          ['MCQ Accuracy', `${readiness.mcqAccuracy}%`],
          ['Plan Completion', `${readiness.studyPlanCompletion}%`],
        ].map(([label, val]) => (
          <Card key={label as string} className="p-4">
            <p className="text-[11px] text-slate-500">{label}</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {val}
            </p>
          </Card>
        ))}
      </div>

      {/* Transparent Placement Readiness Breakdown */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              How Your Placement Readiness Score Is Calculated
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {readiness.disclaimer}
            </p>
          </div>
          <span className="font-mono text-2xl font-bold text-violet-500 tabular-nums">
            {readiness.overallScore} / 100
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
          {readiness.components.map((comp) => (
            <div
              key={comp.label}
              className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Weight {comp.weight}%
                </span>
                <span className="font-mono font-bold text-violet-500 tabular-nums">
                  {comp.score}%
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900 dark:text-white">{comp.label}</p>
              <ProgressBar value={comp.score} color="violet" />
              <p className="text-[11px] text-slate-500 leading-snug">{comp.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Weekly Activity Trend
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="questions" name="Solved" stroke="#8B5CF6" strokeWidth={2.5} />
                <Line type="monotone" dataKey="minutes" name="Minutes" stroke="#06B6D4" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            7-Skill Radar Profile
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={readiness.skillRadar}>
                <PolarGrid stroke="rgba(148,163,184,0.25)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar dataKey="score" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.28} />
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

        <Card className="p-5">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            DSA Difficulty Distribution
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.difficultyDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="difficulty" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="solved" name="Solved" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="total" name="Available" fill="#334155" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Topic-Wise Assessment Accuracy (%)
          </h2>
          {data.topicPerformance.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-500">
              Complete an Aptitude or Mock Test to populate topic-wise accuracy charts.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topicPerformance.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="topic" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="accuracy" name="Accuracy %" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
