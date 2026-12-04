import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, SectionHeader, Textarea } from '../components/ui/primitives';
import { HR_QUESTIONS } from '../data/companiesAndHr';
import { apiRequest } from '../lib/api';
import type { HrPracticeRecord } from '../types/index';

export function HrPrepPage() {
  const [selectedId, setSelectedId] = useState(HR_QUESTIONS[0].id);
  const [answer, setAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [history, setHistory] = useState<HrPracticeRecord[]>([]);
  const [latest, setLatest] = useState<HrPracticeRecord | null>(null);

  useEffect(() => {
    apiRequest<{ records: HrPracticeRecord[] }>('/api/hr/history')
      .then((res) => setHistory(res.records))
      .catch(() => {});
  }, []);

  const currentQ = HR_QUESTIONS.find((q) => q.id === selectedId) ?? HR_QUESTIONS[0];

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim().length < 10) {
      toast.error('Write at least a brief paragraph so PrepAI can evaluate your wording.');
      return;
    }
    setEvaluating(true);
    try {
      const res = await apiRequest<{ record: HrPracticeRecord }>('/api/hr/evaluate', {
        method: 'POST',
        body: {
          category: currentQ.category,
          question: currentQ.question,
          userAnswer: answer,
        },
      });
      setLatest(res.record);
      setHistory((prev) => [res.record, ...prev]);
      toast.success(`HR answer evaluated (${res.record.score}/100)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Evaluation failed');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="HR Interview Preparation"
        description="Draft responses across all 13 behavioral & HR categories and receive AI wording polish, critique, and realistic follow-up prompts."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category List */}
        <Card className="lg:col-span-4 p-3 max-h-[680px] overflow-y-auto space-y-1">
          {HR_QUESTIONS.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedId(item.id);
                setAnswer('');
                setLatest(null);
              }}
              className={`w-full text-left rounded-lg px-3 py-2.5 text-xs transition-colors cursor-pointer ${
                item.id === selectedId
                  ? 'bg-violet-600/15 text-violet-700 dark:text-violet-300 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="font-mono text-[11px] text-slate-400 mr-2">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              {item.category}
            </button>
          ))}
        </Card>

        {/* Active Composer & AI Polish */}
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-6 space-y-4">
            <div>
              <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
                {currentQ.category}
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                {currentQ.question}
              </h2>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong>Framework Tip: </strong>
                {currentQ.frameworkTip}
              </p>
            </div>

            <form onSubmit={handleEvaluate} className="space-y-3">
              <label htmlFor="hr-answer" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Draft Your Answer
              </label>
              <Textarea
                id="hr-answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Write how you would answer this in a campus HR round..."
                className="min-h-[130px]"
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={evaluating}>
                  <Send className="h-4 w-4" />
                  {evaluating ? 'Evaluating & Polishing...' : 'Evaluate & Polish Answer'}
                </Button>
              </div>
            </form>
          </Card>

          {latest && (
            <Card className="p-6 border-violet-500/40 space-y-4 text-sm">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="font-display font-semibold text-slate-900 dark:text-white">
                    AI Evaluation & Polished Sample
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {latest.aiMode === 'live' ? 'Live Gemini AI' : 'Demo Rubric Mode'}
                  </p>
                </div>
                <span className="font-mono text-xl font-bold text-violet-500 tabular-nums">
                  {latest.score}/100
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-emerald-500 mb-1.5">What Works Well</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                    {latest.strengths.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-amber-500 mb-1.5">Suggested Improvements</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                    {latest.improvements.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-1.5">
                <p className="font-semibold text-violet-600 dark:text-violet-400">
                  Polished Sample Wording
                </p>
                <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                  {latest.polishedAnswer}
                </p>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-cyan-500">Likely Follow-Up: </strong>
                {latest.followUpQuestion}
              </div>
            </Card>
          )}

          {history.length > 0 && (
            <Card className="p-5">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
                Saved HR Practice History ({history.length})
              </h3>
              <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {history.slice(0, 5).map((rec) => (
                  <div key={rec.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white truncate">
                        {rec.category}
                      </p>
                      <p className="text-slate-500 truncate">{rec.userAnswer}</p>
                    </div>
                    <span className="font-mono font-semibold text-violet-500 shrink-0 ml-3 tabular-nums">
                      {rec.score}/100
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
