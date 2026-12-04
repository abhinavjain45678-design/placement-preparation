import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Circle, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  Input,
  ProgressBar,
  SectionHeader,
  Select,
} from '../components/ui/primitives';
import { COMPANY_TRACKS } from '../data/companiesAndHr';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { PrepLevel, StudyPlan } from '../types/index';

const WEAK_SUBJECT_OPTIONS = [
  'DSA',
  'Dynamic Programming',
  'Core Java',
  'SQL & DBMS',
  'Aptitude',
  'OS & CN',
  'AI/ML',
  'HR Communication',
];

export function StudyPlannerPage({ initialCompany }: { initialCompany?: string }) {
  const { user } = useAuth();
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'checklist' | 'calendar'>('checklist');

  // Generator form
  const [targetCompany, setTargetCompany] = useState(
    initialCompany || user?.targetCompanies?.[0] || 'TCS'
  );
  const [durationPreset, setDurationPreset] = useState<'7' | '15' | '30' | 'custom'>('7');
  const [customDays, setCustomDays] = useState(10);
  const [dailyHours, setDailyHours] = useState(3);
  const [placementDate, setPlacementDate] = useState('');
  const [prepLevel, setPrepLevel] = useState<PrepLevel>(user?.prepLevel || 'Intermediate');
  const [weakSubjects, setWeakSubjects] = useState<string[]>(['DSA', 'SQL & DBMS']);
  const [generating, setGenerating] = useState(false);

  // Add Custom Task form
  const [showAddTask, setShowAddTask] = useState(false);
  const [customTaskTitle, setCustomTaskTitle] = useState('');
  const [customTaskCategory, setCustomTaskCategory] = useState('DSA');
  const [customTaskMins, setCustomTaskMins] = useState(45);
  const [customTaskDate, setCustomTaskDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    apiRequest<{ plans: StudyPlan[] }>('/api/study-plans')
      .then((res) => {
        setPlans(res.plans);
        if (res.plans.length > 0) setActivePlanId(res.plans[0].id);
      })
      .catch(() => {});
  }, []);

  const activePlan = plans.find((p) => p.id === activePlanId) ?? plans[0] ?? null;

  const toggleWeak = (sub: string) => {
    setWeakSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const generatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    const durationDays = durationPreset === 'custom' ? customDays : Number(durationPreset);
    try {
      const res = await apiRequest<{ plan: StudyPlan }>('/api/study-plans/generate', {
        method: 'POST',
        body: {
          targetCompany,
          placementDate,
          dailyHours,
          durationDays,
          prepLevel,
          weakSubjects,
        },
      });
      setPlans((prev) => [res.plan, ...prev]);
      setActivePlanId(res.plan.id);
      toast.success(`Generated ${res.plan.title} (${res.plan.tasks.length} tasks)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate study plan');
    } finally {
      setGenerating(false);
    }
  };

  const toggleTask = async (planId: string, taskId: string) => {
    try {
      const res = await apiRequest<{ plan: StudyPlan }>(
        `/api/study-plans/${planId}/tasks/${taskId}/toggle`,
        { method: 'POST' }
      );
      setPlans((prev) => prev.map((p) => (p.id === res.plan.id ? res.plan : p)));
    } catch {
      toast.error('Failed to update task');
    }
  };

  const reschedule = async (planId: string) => {
    try {
      const res = await apiRequest<{ plan: StudyPlan }>(
        `/api/study-plans/${planId}/reschedule`,
        { method: 'POST' }
      );
      setPlans((prev) => prev.map((p) => (p.id === res.plan.id ? res.plan : p)));
      toast.success('Overdue incomplete tasks rescheduled starting today.');
    } catch {
      toast.error('Could not reschedule tasks');
    }
  };

  const addCustomTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlan || !customTaskTitle.trim()) return;
    try {
      const res = await apiRequest<{ plan: StudyPlan }>(`/api/study-plans/${activePlan.id}/tasks`, {
        method: 'POST',
        body: {
          title: customTaskTitle.trim(),
          category: customTaskCategory,
          durationMins: Number(customTaskMins) || 45,
          scheduledDate: customTaskDate,
        },
      });
      setPlans((prev) => prev.map((p) => (p.id === res.plan.id ? res.plan : p)));
      setCustomTaskTitle('');
      setShowAddTask(false);
      toast.success('Custom study task added');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add task');
    }
  };

  const deletePlan = async (planId: string) => {
    try {
      await apiRequest(`/api/study-plans/${planId}`, { method: 'DELETE' });
      const remaining = plans.filter((p) => p.id !== planId);
      setPlans(remaining);
      setActivePlanId(remaining[0]?.id ?? null);
      toast.success('Study plan deleted');
    } catch {
      toast.error('Failed to delete plan');
    }
  };

  const groupedByDate = useMemo(() => {
    if (!activePlan) return [];
    const map = new Map<string, typeof activePlan.tasks>();
    for (const t of activePlan.tasks) {
      const list = map.get(t.scheduledDate) ?? [];
      list.push(t);
      map.set(t.scheduledDate, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [activePlan]);

  const completedCount = activePlan ? activePlan.tasks.filter((t) => t.completed).length : 0;
  const completionPct =
    activePlan && activePlan.tasks.length > 0
      ? Math.round((completedCount / activePlan.tasks.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Personalized Study Planner"
        description="Create 7-day, 15-day, 30-day, or custom placement schedules with daily coding, aptitude, technical revision, and mock interview checklists."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Plan Builder Form */}
        <Card className="lg:col-span-4 p-5 space-y-4 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Generate Study Plan
          </h2>

          <form onSubmit={generatePlan} className="space-y-3.5">
            <div>
              <label htmlFor="sp-company" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Target Company
              </label>
              <Select
                id="sp-company"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
              >
                {COMPANY_TRACKS.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sp-duration" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Plan Duration
                </label>
                <Select
                  id="sp-duration"
                  value={durationPreset}
                  onChange={(e) =>
                    setDurationPreset(e.target.value as '7' | '15' | '30' | 'custom')
                  }
                >
                  <option value="7">7-Day Sprint</option>
                  <option value="15">15-Day Focus</option>
                  <option value="30">30-Day Full Prep</option>
                  <option value="custom">Custom Days</option>
                </Select>
              </div>
              <div>
                <label htmlFor="sp-hours" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Daily Hours
                </label>
                <Select
                  id="sp-hours"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6].map((h) => (
                    <option key={h} value={h}>
                      {h} hrs / day
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {durationPreset === 'custom' && (
              <div>
                <label htmlFor="sp-custom-days" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Custom Days (3–60)
                </label>
                <Input
                  id="sp-custom-days"
                  type="number"
                  min={3}
                  max={60}
                  value={customDays}
                  onChange={(e) => setCustomDays(Number(e.target.value))}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sp-date" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Placement Date
                </label>
                <Input
                  id="sp-date"
                  type="date"
                  value={placementDate}
                  onChange={(e) => setPlacementDate(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="sp-level" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Skill Level
                </label>
                <Select
                  id="sp-level"
                  value={prepLevel}
                  onChange={(e) => setPrepLevel(e.target.value as PrepLevel)}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </Select>
              </div>
            </div>

            <div>
              <p className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Weak Subjects to Prioritize
              </p>
              <div className="flex flex-wrap gap-1.5">
                {WEAK_SUBJECT_OPTIONS.map((sub) => (
                  <button
                    type="button"
                    key={sub}
                    onClick={() => toggleWeak(sub)}
                    className={`rounded-md px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                      weakSubjects.includes(sub)
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={generating}>
              {generating ? 'Building Schedule...' : 'Generate Personalized Plan'}
            </Button>
          </form>

          {plans.length > 1 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">Saved Plans</p>
              {plans.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActivePlanId(p.id)}
                  className={`w-full text-left rounded-lg px-3 py-2 text-xs cursor-pointer ${
                    p.id === activePlan?.id
                      ? 'bg-violet-600/15 text-violet-600 dark:text-violet-300 font-medium'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Active Study Plan Schedule */}
        <div className="lg:col-span-8 space-y-4">
          {!activePlan ? (
            <Card className="p-10 text-center">
              <Calendar className="h-8 w-8 mx-auto text-slate-400 mb-3" />
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                No study plan generated yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Choose your target company and hours on the left to build a day-by-day placement roadmap.
              </p>
            </Card>
          ) : (
            <>
              <Card className="p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {activePlan.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {activePlan.dailyHours} hrs/day · {completedCount}/{activePlan.tasks.length} tasks done ({completionPct}%) ·{' '}
                      {activePlan.aiMode === 'live' ? 'Gemini AI Tailored' : 'Standard Schedule'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-xs">
                      <button
                        onClick={() => setViewMode('checklist')}
                        className={`rounded-md px-2.5 py-1 cursor-pointer ${
                          viewMode === 'checklist'
                            ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white font-medium'
                            : 'text-slate-500'
                        }`}
                      >
                        Checklist
                      </button>
                      <button
                        onClick={() => setViewMode('calendar')}
                        className={`rounded-md px-2.5 py-1 cursor-pointer ${
                          viewMode === 'calendar'
                            ? 'bg-white dark:bg-[#111827] text-slate-900 dark:text-white font-medium'
                            : 'text-slate-500'
                        }`}
                      >
                        Calendar Grid
                      </button>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setShowAddTask((v) => !v)}>
                      <Plus className="h-3.5 w-3.5" />
                      Add Task
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => reschedule(activePlan.id)}>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Reschedule
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deletePlan(activePlan.id)}
                      aria-label="Delete study plan"
                      title="Delete study plan"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                    </Button>
                  </div>
                </div>
                <ProgressBar value={completionPct} color="emerald" />

                {showAddTask && (
                  <form
                    onSubmit={addCustomTask}
                    className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                  >
                    <div className="sm:col-span-5">
                      <label htmlFor="custom-task-title" className="block text-[11px] text-slate-500 mb-1">
                        Task Title
                      </label>
                      <Input
                        id="custom-task-title"
                        required
                        value={customTaskTitle}
                        onChange={(e) => setCustomTaskTitle(e.target.value)}
                        placeholder="e.g., Solve 3 Sliding Window problems"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="custom-task-cat" className="block text-[11px] text-slate-500 mb-1">
                        Category
                      </label>
                      <Select
                        id="custom-task-cat"
                        value={customTaskCategory}
                        onChange={(e) => setCustomTaskCategory(e.target.value)}
                        className="h-9 text-xs"
                      >
                        {['DSA', 'Aptitude', 'Technical', 'AI/ML', 'Interview', 'Company Prep'].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="custom-task-date" className="block text-[11px] text-slate-500 mb-1">
                        Date
                      </label>
                      <Input
                        id="custom-task-date"
                        type="date"
                        value={customTaskDate}
                        onChange={(e) => setCustomTaskDate(e.target.value)}
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <label htmlFor="custom-task-mins" className="block text-[11px] text-slate-500 mb-1">
                        Mins
                      </label>
                      <Input
                        id="custom-task-mins"
                        type="number"
                        min={10}
                        max={240}
                        value={customTaskMins}
                        onChange={(e) => setCustomTaskMins(Number(e.target.value))}
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Button type="submit" size="sm" className="w-full h-9">
                        Save Task
                      </Button>
                    </div>
                  </form>
                )}
              </Card>

              {viewMode === 'checklist' ? (
                <div className="space-y-4">
                  {groupedByDate.map(([date, tasks]) => (
                    <Card key={date} className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800">
                        <span className="font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                          {date}
                        </span>
                        <span className="text-xs text-slate-500">
                          {tasks.filter((t) => t.completed).length}/{tasks.length} completed
                        </span>
                      </div>
                      {tasks.map((task) => (
                        <button
                          key={task.id}
                          onClick={() => toggleTask(activePlan.id, task.id)}
                          className="flex w-full items-start gap-3 rounded-lg p-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                        >
                          {task.completed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-medium ${
                                task.completed
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {task.category} · {task.durationMins} mins · {task.description}
                            </p>
                          </div>
                        </button>
                      ))}
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {groupedByDate.map(([date, tasks]) => (
                    <Card key={date} className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-semibold text-violet-500">{date}</span>
                        <span className="text-slate-500">
                          {tasks.filter((t) => t.completed).length}/{tasks.length}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {tasks.map((task) => (
                          <button
                            key={task.id}
                            onClick={() => toggleTask(activePlan.id, task.id)}
                            className={`w-full text-left rounded-md border px-2.5 py-1.5 text-[11px] cursor-pointer ${
                              task.completed
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 line-through'
                                : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {task.category}: {task.title.replace(/^Day \d+:\s*/, '')}
                          </button>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
