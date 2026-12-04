import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, ProgressBar, SectionHeader } from '../components/ui/primitives';
import { TECHNICAL_TOPICS } from '../data/technicalAndAiMl';
import { apiRequest } from '../lib/api';

const SUBJECTS = [
  'Core Java',
  'DBMS & SQL',
  'Operating System',
  'Computer Networks',
  'OOPs & Software Engineering',
  'Cloud, Python & Web',
] as const;

export function TechnicalPrepPage() {
  const [subject, setSubject] = useState<(typeof SUBJECTS)[number]>('Core Java');
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    apiRequest<{ completedTechTopicIds: string[] }>('/api/learning/progress')
      .then((res) => setCompletedIds(res.completedTechTopicIds))
      .catch(() => {});
  }, []);

  const toggleTopic = async (topicId: string, title: string) => {
    try {
      const res = await apiRequest<{ completed: boolean; completedTechTopicIds: string[] }>(
        '/api/learning/toggle-topic',
        { method: 'POST', body: { kind: 'technical', topicId, title } }
      );
      setCompletedIds(res.completedTechTopicIds);
      toast.success(res.completed ? `Marked "${title}" completed` : 'Marked incomplete');
    } catch {
      toast.error('Failed to update topic progress');
    }
  };

  const filtered = TECHNICAL_TOPICS.filter((t) => t.subject === subject);
  const overallPct = Math.round((completedIds.length / TECHNICAL_TOPICS.length) * 100);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Technical Interview Preparation"
        description="Structured explanations, practical code snippets, interview Q&As, and quick MCQs across Core Java, DBMS & SQL, OS, Computer Networks, OOPs, and Cloud/Web."
        action={
          <div className="w-44 text-right">
            <p className="text-xs text-slate-500 mb-1 font-mono tabular-nums">
              {completedIds.length}/{TECHNICAL_TOPICS.length} topics ({overallPct}%)
            </p>
            <ProgressBar value={overallPct} color="cyan" />
          </div>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {SUBJECTS.map((sub) => (
          <button
            key={sub}
            onClick={() => setSubject(sub)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              subject === sub
                ? 'bg-violet-600 text-white'
                : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-500/40'
            }`}
          >
            {sub}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {filtered.map((topic) => {
          const isDone = completedIds.includes(topic.id);
          return (
            <Card key={topic.id} className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
                    {topic.subject}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {topic.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{topic.summary}</p>
                </div>
                <Button
                  size="sm"
                  variant={isDone ? 'secondary' : 'outline'}
                  onClick={() => toggleTopic(topic.id, topic.title)}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      Completed
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4" />
                      Mark Complete
                    </>
                  )}
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      Core Concept
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {topic.explanation}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      Practical Example
                    </h3>
                    <pre className="rounded-lg bg-slate-950 text-slate-200 p-4 text-xs overflow-x-auto border border-slate-800">
                      <code>{topic.practicalExample}</code>
                    </pre>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      Important Interview Questions
                    </h3>
                    <div className="space-y-3">
                      {topic.interviewQuestions.map((qa) => (
                        <div
                          key={qa.question}
                          className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs space-y-1.5"
                        >
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Q: {qa.question}
                          </p>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            {qa.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Topic MCQ Check */}
              {topic.mcqs.map((mcq) => {
                const chosen = mcqAnswers[mcq.id];
                const answered = Boolean(chosen);
                const correct = chosen === mcq.correctAnswer;
                return (
                  <div
                    key={mcq.id}
                    className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5"
                  >
                    <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                      Quick Concept Check
                    </p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {mcq.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(mcq.options ?? []).map((opt) => {
                        let cls =
                          'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-violet-500/40';
                        if (answered && opt === mcq.correctAnswer) {
                          cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 font-medium';
                        } else if (answered && opt === chosen) {
                          cls = 'border-rose-500 bg-rose-500/12 text-rose-600 dark:text-rose-300';
                        }
                        return (
                          <button
                            key={opt}
                            onClick={() => setMcqAnswers((p) => ({ ...p, [mcq.id]: opt }))}
                            className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        <strong className={correct ? 'text-emerald-500' : 'text-rose-500'}>
                          {correct ? 'Correct: ' : 'Explanation: '}
                        </strong>
                        {mcq.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
