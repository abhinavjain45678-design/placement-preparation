import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, Input, ProgressBar, SectionHeader } from '../components/ui/primitives';
import { apiRequest } from '../lib/api';
import type { AppRoute } from '../components/layout/AppShell';
import type { CompanyTrack } from '../types/index';

export function CompanyPrepPage({
  onNavigate,
}: {
  onNavigate: (r: AppRoute, ctx?: { companyName?: string }) => void;
}) {
  const [companies, setCompanies] = useState<CompanyTrack[]>([]);
  const [checklistDone, setChecklistDone] = useState<Record<string, string[]>>({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<{ companies: CompanyTrack[]; companyChecklistDone: Record<string, string[]> }>(
      '/api/companies'
    )
      .then((res) => {
        setCompanies(res.companies);
        setChecklistDone(res.companyChecklistDone);
      })
      .catch(() => toast.error('Failed to load company tracks'));
  }, []);

  const toggleCheckItem = async (companyId: string, item: string) => {
    try {
      const res = await apiRequest<{ companyChecklistDone: Record<string, string[]> }>(
        '/api/companies/checklist',
        { method: 'POST', body: { companyId, item } }
      );
      setChecklistDone(res.companyChecklistDone);
    } catch {
      toast.error('Failed to update readiness tracker');
    }
  };

  const selected = companies.find((c) => c.id === selectedId) ?? null;

  if (selected) {
    const doneList = checklistDone[selected.id] ?? [];
    const readinessPct = Math.round(
      (doneList.length / Math.max(1, selected.checklistItems.length)) * 100
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Button size="sm" variant="outline" onClick={() => setSelectedId(null)}>
              <ArrowLeft className="h-4 w-4" />
              All Companies
            </Button>
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {selected.name} Preparation Track
              </h1>
              <p className="text-xs text-slate-500">{selected.category} · Practice Roadmap</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate('dsa', { companyName: selected.name })}
            >
              Practice {selected.name} DSA
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate('tests', { companyName: selected.name })}
            >
              Take Mock Test
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onNavigate('planner', { companyName: selected.name })}
            >
              Build Study Plan
            </Button>
            <Button
              size="sm"
              onClick={() => onNavigate('interviews', { companyName: selected.name })}
            >
              Mock Interview
            </Button>
          </div>
        </div>

        <div className="rounded-lg border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
          <strong>Practice Material Notice: </strong>
          {selected.policyNote}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            <Card className="p-5 space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Overview & General Eligibility Guidance
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {selected.overview}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong>General Eligibility Note: </strong>
                {selected.typicalEligibility}
              </p>
            </Card>

            <Card className="p-5 space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Typical Assessment Rounds
              </h2>
              <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {selected.assessmentRounds.map((round, i) => (
                  <div key={round.name} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {i + 1}. {round.name}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Focus: {round.focus} · Format: {round.typicalFormat}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Practice Questions (Original Practice Sets)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-violet-600 dark:text-violet-400 mb-1.5">
                    Aptitude Focus Areas
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                    {selected.aptitudeFocus.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-cyan-600 dark:text-cyan-400 mb-1.5">
                    Coding Patterns Focus
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                    {selected.codingFocus.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500">
                  Technical Interview Practice Prompts
                </p>
                {selected.technicalQuestions.map((tq) => (
                  <div
                    key={tq.question}
                    className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{tq.question}</p>
                    <p className="text-slate-600 dark:text-slate-400">{tq.guidance}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500">HR Practice Prompts</p>
                <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  {selected.hrQuestions.map((hq) => (
                    <li key={hq}>{hq}</li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>

          {/* Right Column: Readiness Tracker + Roadmap */}
          <div className="lg:col-span-4 space-y-5">
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Company Readiness Tracker
                </h2>
                <span className="font-mono text-sm font-bold text-violet-500 tabular-nums">
                  {readinessPct}%
                </span>
              </div>
              <ProgressBar value={readinessPct} color="violet" />
              <div className="space-y-2">
                {selected.checklistItems.map((item) => {
                  const checked = doneList.includes(item);
                  return (
                    <button
                      key={item}
                      onClick={() => toggleCheckItem(selected.id, item)}
                      className="flex w-full items-start gap-2.5 rounded-lg p-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                    >
                      {checked ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={
                          checked
                            ? 'line-through text-slate-400'
                            : 'text-slate-800 dark:text-slate-200'
                        }
                      >
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Preparation Roadmap
              </h2>
              {selected.roadmapWeeks.map((rw) => (
                <div
                  key={rw.week}
                  className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1.5"
                >
                  <p className="font-semibold text-cyan-600 dark:text-cyan-400">
                    {rw.week}: {rw.goal}
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                    {rw.tasks.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const filtered = companies.filter((c) => {
    if (category !== 'All' && c.category !== category) return false;
    if (search.trim() && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Company-Specific Preparation"
        description="Structured practice roadmaps and readiness checklists for 15 major campus and off-campus recruiters."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800/80 p-1 gap-1">
          {['All', 'IT Services & Consulting', 'Product & Cloud', 'Global Tech'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                category === cat
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#111827] dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <Input
          aria-label="Search companies"
          placeholder="Search company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-64 h-9"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((c) => {
          const done = (checklistDone[c.id] ?? []).length;
          const pct = Math.round((done / Math.max(1, c.checklistItems.length)) * 100);
          return (
            <Card key={c.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {c.name}
                  </h2>
                  <span className="font-mono text-xs text-violet-500 tabular-nums">{pct}%</span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{c.category}</p>
                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {c.overview}
                </p>
              </div>
              <div className="space-y-3">
                <ProgressBar value={pct} color="violet" />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    {c.assessmentRounds.length} rounds · {c.codingFocus.slice(0, 2).join(', ')}
                  </span>
                  <Button size="sm" variant="outline" onClick={() => setSelectedId(c.id)}>
                    Open Track
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
