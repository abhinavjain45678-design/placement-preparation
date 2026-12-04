import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CheckCircle2, Circle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, ProgressBar, SectionHeader } from '../components/ui/primitives';
import { AIML_MODULES, AIML_TOPICS_CATALOG } from '../data/technicalAndAiMl';
import { apiRequest } from '../lib/api';

export function AiMlPrepPage() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [selectedNoteTopic, setSelectedNoteTopic] = useState<string>('RAG');
  const [notesContent, setNotesContent] = useState<string | null>(null);
  const [notesMode, setNotesMode] = useState<'live' | 'demo'>('demo');
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [revealedScenarios, setRevealedScenarios] = useState<Record<string, boolean>>({});

  useEffect(() => {
    apiRequest<{ completedAiMlTopicIds: string[] }>('/api/learning/progress')
      .then((res) => setCompletedIds(res.completedAiMlTopicIds))
      .catch(() => {});
  }, []);

  const toggleModule = async (topicId: string, title: string) => {
    try {
      const res = await apiRequest<{ completed: boolean; completedAiMlTopicIds: string[] }>(
        '/api/learning/toggle-topic',
        { method: 'POST', body: { kind: 'aiml', topicId, title } }
      );
      setCompletedIds(res.completedAiMlTopicIds);
      toast.success(res.completed ? 'AI/ML module completed' : 'Marked incomplete');
    } catch {
      toast.error('Could not save progress');
    }
  };

  const generateNotes = async (topicTitle: string) => {
    setSelectedNoteTopic(topicTitle);
    setLoadingNotes(true);
    try {
      const res = await apiRequest<{ notes: string; aiMode: 'live' | 'demo' }>(
        '/api/aiml/revision-notes',
        { method: 'POST', body: { topicTitle } }
      );
      setNotesContent(res.notes);
      setNotesMode(res.aiMode);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate notes');
    } finally {
      setLoadingNotes(false);
    }
  };

  const pct = Math.round((completedIds.length / AIML_MODULES.length) * 100);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="AI & Machine Learning Preparation"
        description="End-to-end interview readiness across Classical ML, Deep Learning, Transformers, LLMs, RAG, Vector Databases, and Responsible AI."
        action={
          <div className="w-44 text-right">
            <p className="text-xs text-slate-500 mb-1 font-mono tabular-nums">
              {completedIds.length}/{AIML_MODULES.length} modules ({pct}%)
            </p>
            <ProgressBar value={pct} color="violet" />
          </div>
        }
      />

      {/* Interactive 28-Topic AI/ML Revision Note Generator */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              AI Revision Notes Generator (28 Syllabus Topics)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any AI/ML topic below to generate concise interview revision notes.
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => generateNotes(selectedNoteTopic)}
            disabled={loadingNotes}
          >
            <FileText className="h-4 w-4" />
            {loadingNotes ? 'Generating...' : `Generate Notes: ${selectedNoteTopic}`}
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {AIML_TOPICS_CATALOG.map((topic) => (
            <button
              key={topic}
              onClick={() => generateNotes(topic)}
              className={`rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                selectedNoteTopic === topic
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        {notesContent && (
          <div className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2">
              <span>Topic: {selectedNoteTopic}</span>
              <span>{notesMode === 'live' ? 'Live Gemini AI Notes' : 'Demo Mode Notes'}</span>
            </div>
            <div className="prepai-prose text-sm text-slate-800 dark:text-slate-200">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{notesContent}</ReactMarkdown>
            </div>
          </div>
        )}
      </Card>

      {/* Deep Modules */}
      <div className="space-y-5">
        {AIML_MODULES.map((mod) => {
          const isDone = completedIds.includes(mod.id);
          return (
            <Card key={mod.id} className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
                    {mod.group}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {mod.title}
                  </h2>
                </div>
                <Button
                  size="sm"
                  variant={isDone ? 'secondary' : 'outline'}
                  onClick={() => toggleModule(mod.id, mod.title)}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Completed
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4" /> Mark Complete
                    </>
                  )}
                </Button>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {mod.explanation}
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5 text-xs">
                  <p className="font-semibold text-cyan-600 dark:text-cyan-400">
                    Real-World Engineering Application
                  </p>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {mod.realWorldExample}
                  </p>
                </div>

                <div className="rounded-lg bg-slate-50 dark:bg-[#0D1322] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2 text-xs">
                  <p className="font-semibold text-amber-600 dark:text-amber-400">
                    Scenario-Based Interview Challenge
                  </p>
                  <p className="text-slate-900 dark:text-white font-medium">{mod.scenarioQuestion}</p>
                  {revealedScenarios[mod.id] ? (
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                      {mod.scenarioGuidance}
                    </p>
                  ) : (
                    <button
                      onClick={() => setRevealedScenarios((p) => ({ ...p, [mod.id]: true }))}
                      className="text-violet-600 dark:text-violet-400 font-medium hover:underline cursor-pointer"
                    >
                      Reveal Expected Approach
                    </button>
                  )}
                </div>
              </div>

              {mod.mcqs.map((mcq) => {
                const chosen = mcqAnswers[mcq.id];
                const answered = Boolean(chosen);
                const correct = chosen === mcq.correctAnswer;
                return (
                  <div key={mcq.id} className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-500">MCQ Concept Check</p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{mcq.question}</p>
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
                            className={`rounded-lg border px-3 py-2 text-left text-xs cursor-pointer ${cls}`}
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
