import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, MessageSquarePlus, Send, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, SectionHeader, Textarea } from '../components/ui/primitives';
import { apiRequest } from '../lib/api';
import type { ChatSession } from '../types/index';

const SUGGESTED_PROMPTS = [
  'Explain OOP in Java with examples.',
  'Give me 20 Capgemini technical MCQs.',
  'Start a DSA mock interview.',
  'Test my SQL knowledge.',
  'Prepare a 7-day placement study plan.',
];

export function AiCoachPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiRequest<{ sessions: ChatSession[]; aiConfigured: boolean }>('/api/ai/coach/sessions')
      .then((res) => {
        setSessions(res.sessions);
        setAiConfigured(res.aiConfigured);
        if (res.sessions.length > 0) setActiveId(res.sessions[0].id);
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Failed to load chats'));
  }, []);

  const activeSession = sessions.find((s) => s.id === activeId) ?? null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages.length, sending]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;
    setInput('');
    setSending(true);
    try {
      const res = await apiRequest<{ session: ChatSession; aiMode: 'live' | 'demo' }>(
        '/api/ai/coach/message',
        {
          method: 'POST',
          body: { sessionId: activeId, message: content },
        }
      );
      setSessions((prev) => {
        const exists = prev.some((s) => s.id === res.session.id);
        return exists
          ? [res.session, ...prev.filter((s) => s.id !== res.session.id)]
          : [res.session, ...prev];
      });
      setActiveId(res.session.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not send message');
    } finally {
      setSending(false);
    }
  };

  const deleteSession = async (id: string) => {
    try {
      await apiRequest(`/api/ai/coach/sessions/${id}`, { method: 'DELETE' });
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (activeId === id) setActiveId(null);
      toast.success('Conversation removed');
    } catch {
      toast.error('Failed to delete conversation');
    }
  };

  const copyText = (txt: string) => {
    navigator.clipboard?.writeText(txt);
    toast.success('Response copied to clipboard');
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="PrepAI Coach"
        description={
          aiConfigured
            ? 'Live AI placement mentor powered by server-side Gemini. Ask technical questions, request MCQs, or trace code.'
            : 'Demo Mode active (no live GEMINI_API_KEY configured). Deterministic placement mentor responses are provided.'
        }
        action={
          <Button size="sm" variant="outline" onClick={() => setActiveId(null)}>
            <MessageSquarePlus className="h-4 w-4" />
            New Conversation
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[620px]">
        {/* Chat History Sidebar */}
        <Card className="lg:col-span-3 p-3 flex flex-col max-h-[660px]">
          <p className="px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Conversations ({sessions.length})
          </p>
          <div className="flex-1 overflow-y-auto space-y-1 mt-1">
            {sessions.length === 0 ? (
              <p className="px-2 py-6 text-xs text-slate-500 text-center">
                No conversations yet. Start with a suggested prompt.
              </p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  className={`group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                    s.id === activeId
                      ? 'bg-violet-600/15 text-violet-700 dark:text-violet-300 font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <button
                    onClick={() => setActiveId(s.id)}
                    className="flex-1 text-left truncate cursor-pointer"
                  >
                    {s.title}
                  </button>
                  <button
                    onClick={() => deleteSession(s.id)}
                    aria-label={`Delete conversation ${s.title}`}
                    className="opacity-60 hover:opacity-100 text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Main Chat Thread */}
        <Card className="lg:col-span-9 flex flex-col max-h-[660px] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {!activeSession || activeSession.messages.length === 0 ? (
              <div className="py-10 max-w-2xl mx-auto">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  What would you like to master today?
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  PrepAI Coach explains concepts with code examples, step-by-step dry runs, time/space complexity, and likely interview follow-ups.
                </p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt)}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-violet-500/60 hover:bg-violet-500/5 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeSession.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-4 py-3 text-sm ${
                      msg.role === 'user'
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prepai-prose text-sm">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                  {msg.role === 'assistant' && (
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-slate-500">
                      <span>{msg.aiMode === 'live' ? 'Live Gemini AI' : 'Demo Mentor Mode'}</span>
                      <button
                        onClick={() => copyText(msg.content)}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        Copy
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-block h-2 w-2 rounded-full bg-violet-500 animate-bounce" />
                PrepAI Coach is preparing your explanation...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-slate-200 dark:border-slate-800 p-4 flex gap-3 items-end"
          >
            <Textarea
              aria-label="Ask PrepAI Coach"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask about DSA, Java, SQL, OS, AI/ML, or request a revision plan..."
              className="min-h-[48px] max-h-32 resize-none"
            />
            <Button type="submit" disabled={sending || !input.trim()} aria-label="Send message">
              <Send className="h-4 w-4" />
              Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
