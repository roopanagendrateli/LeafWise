import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Moon,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { PERSISTENT_SAFETY_NOTICE } from '../api/_lib/contacts';
import type {
  ChatApiResponse,
  ChatHistoryItem,
  FieldContext,
  HealthApiResponse,
} from '../api/_lib/types';
import {
  HerbariumSpecimenIllustration,
  LeafwiseMark,
  SproutTypingIndicator,
} from './components/BotanicalIcons';
import { DiseaseIndexView } from './components/DiseaseIndexView';
import { FieldCard } from './components/FieldCard';
import { HelpFaqView } from './components/HelpFaqView';
import { SpecimenCard, type FeedbackVote } from './components/SpecimenCard';

type ActiveTab = 'desk' | 'index' | 'help';

interface ChatMessageEntry {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  contextSnapshot?: FieldContext;
  response?: ChatApiResponse;
  createdAt: string;
}

const DEFAULT_CONTEXT: FieldContext = {
  crop: '',
  location: '',
  growthStage: '',
  symptomArea: '',
  urgency: 'watching',
  reportingFrom: '',
};

const SUGGESTED_PROMPTS = [
  'Brown spots on my tomato leaves',
  'Is blight risk high this week in Nashik?',
  'Who do I call for a crop sample?',
  'White powder on my grapevine leaves',
];

const STORAGE_MESSAGES_KEY = 'leafwise_messages_v1';
const STORAGE_FEEDBACK_KEY = 'leafwise_feedback_v1';
const STORAGE_CONTEXT_KEY = 'leafwise_context_v1';
const STORAGE_THEME_KEY = 'leafwise_theme_v1';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function summarizeContext(ctx?: FieldContext): string {
  if (!ctx) return '';
  const parts: string[] = [];
  if (ctx.crop) parts.push(ctx.crop.charAt(0).toUpperCase() + ctx.crop.slice(1));
  if (ctx.location) parts.push(ctx.location);
  if (ctx.symptomArea) parts.push(ctx.symptomArea);
  if (ctx.growthStage) parts.push(ctx.growthStage);
  if (ctx.urgency !== 'watching') parts.push(`urgency: ${ctx.urgency}`);
  return parts.join(' · ');
}

function toHistorySummary(entries: ChatMessageEntry[]): ChatHistoryItem[] {
  return entries.slice(-6).map((m) => {
    if (m.role === 'user') {
      return { role: 'user', content: m.text || '' };
    }
    const r = m.response;
    if (!r) return { role: 'assistant', content: '' };
    if (r.kind === 'advisory') return { role: 'assistant', content: r.advisory.summary };
    if (r.kind === 'clarification') return { role: 'assistant', content: r.question };
    if (r.kind === 'not_covered') return { role: 'assistant', content: r.message };
    if (r.kind === 'blocked' || r.kind === 'emergency') {
      return { role: 'assistant', content: r.message };
    }
    return { role: 'assistant', content: r.message };
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('desk');
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    loadStorage<boolean>(STORAGE_THEME_KEY, false)
  );
  const [context, setContext] = useState<FieldContext>(() =>
    loadStorage<FieldContext>(STORAGE_CONTEXT_KEY, DEFAULT_CONTEXT)
  );
  const [messages, setMessages] = useState<ChatMessageEntry[]>(() =>
    loadStorage<ChatMessageEntry[]>(STORAGE_MESSAGES_KEY, [])
  );
  const [feedbackMap, setFeedbackMap] = useState<Record<string, FeedbackVote>>(() =>
    loadStorage<Record<string, FeedbackVote>>(STORAGE_FEEDBACK_KEY, {})
  );

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [health, setHealth] = useState<HealthApiResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [toastError, setToastError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, JSON.stringify(darkMode));
    } catch {
      // ignore storage quota errors
    }
  }, [darkMode]);

  // Persist Field Card, messages, and feedback
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONTEXT_KEY, JSON.stringify(context));
    } catch {
      // ignore
    }
  }, [context]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FEEDBACK_KEY, JSON.stringify(feedbackMap));
    } catch {
      // ignore
    }
  }, [feedbackMap]);

  const showToast = useCallback((msg: string) => {
    setToastError(msg);
  }, []);

  useEffect(() => {
    if (!toastError) return;
    const t = setTimeout(() => setToastError(null), 6500);
    return () => clearTimeout(t);
  }, [toastError]);

  const fetchHealth = useCallback(async () => {
    setHealthLoading(true);
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = (await res.json()) as HealthApiResponse;
        setHealth(data);
      }
    } catch {
      setHealth({
        ok: false,
        status: 'network_error',
        message: 'Could not reach service health endpoint.',
        model: 'openai/gpt-oss-120b',
        weatherFeed: 'degraded',
        advisoryDeskHours: '06:00–22:00 IST daily (Kisan Call Centre · 1800-180-1551)',
        checkedAt: new Date().toISOString(),
      });
    } finally {
      setHealthLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchHealth();
  }, [fetchHealth]);

  useEffect(() => {
    if (messages.length > 0 && activeTab === 'desk') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isSending, activeTab]);

  const sendMessage = useCallback(
    async (rawText: string, overrideContext?: FieldContext) => {
      const text = rawText.trim();
      if (!text || isSending) return;

      const usedContext = overrideContext ?? context;
      const userEntry: ChatMessageEntry = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
        contextSnapshot: usedContext,
        createdAt: new Date().toISOString(),
      };

      const historyPayload = toHistorySummary(messages);
      setMessages((prev) => [...prev, userEntry]);
      setInput('');
      setIsSending(true);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            context: usedContext,
            history: historyPayload,
          }),
        });

        const data = (await res.json()) as ChatApiResponse;
        if (!res.ok && data.kind === 'error') {
          showToast(data.message);
        }

        const assistantEntry: ChatMessageEntry = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          response: data,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantEntry]);
        if (data.kind === 'clarification') {
          setTimeout(() => inputRef.current?.focus(), 60);
        }
      } catch {
        const errMsg =
          'Network error reaching Leafwise. Please check your connection and try again.';
        showToast(errMsg);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            response: {
              kind: 'error',
              code: 'network_error',
              message: errMsg,
              safetyNotice: PERSISTENT_SAFETY_NOTICE,
            },
            createdAt: new Date().toISOString(),
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [context, isSending, messages, showToast]
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleFeedback = (id: string, vote: 'up' | 'down') => {
    setFeedbackMap((prev) => ({
      ...prev,
      [id]: prev[id] === vote ? null : vote,
    }));
  };

  const handleClearLog = () => {
    setMessages([]);
    setFeedbackMap({});
    try {
      localStorage.removeItem(STORAGE_MESSAGES_KEY);
      localStorage.removeItem(STORAGE_FEEDBACK_KEY);
    } catch {
      // ignore
    }
  };

  const handleAskFromIndex = (prompt: string, crop?: string) => {
    const nextCtx = crop ? { ...context, crop } : context;
    if (crop) setContext(nextCtx);
    setActiveTab('desk');
    void sendMessage(prompt, nextCtx);
  };

  const contextSummary = summarizeContext(context);

  return (
    <div className="min-h-screen flex flex-col paper-contour-bg text-[var(--ink-primary)] transition-colors duration-150">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('desk')}
            className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] rounded"
          >
            <LeafwiseMark className="w-7 h-7 shrink-0" />
            <span className="font-serif-display text-lg sm:text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Leafwise
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-3.5 sm:gap-7 text-xs sm:text-sm font-medium overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('desk')}
              aria-current={activeTab === 'desk' ? 'page' : undefined}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] ${
                activeTab === 'desk'
                  ? 'border-[var(--accent-marigold)] text-[var(--ink-primary)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Field Desk
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('index')}
              aria-current={activeTab === 'index' ? 'page' : undefined}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] ${
                activeTab === 'index'
                  ? 'border-[var(--accent-marigold)] text-[var(--ink-primary)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Disease Index
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('help')}
              aria-current={activeTab === 'help' ? 'page' : undefined}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] ${
                activeTab === 'help'
                  ? 'border-[var(--accent-marigold)] text-[var(--ink-primary)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Help &amp; FAQ
            </button>
          </nav>

          {/* Zone 3: Single Theme Switch Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to Day Field light theme' : 'Switch to Night Field dark theme'}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--ink-secondary)] transition-colors whitespace-nowrap shrink-0 min-h-[36px] focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)]"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[var(--accent-marigold)]" aria-hidden="true" />
                  <span className="hidden sm:inline">Day Field</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[var(--ink-secondary)]" aria-hidden="true" />
                  <span className="hidden sm:inline">Night Field</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Slim Operational Status Strip */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs font-mono-data text-[var(--ink-secondary)]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Weather feed:{' '}
              <strong className="font-medium text-[var(--ink-primary)]">
                {health
                  ? health.weatherFeed === 'operational'
                    ? 'Open-Meteo ready'
                    : 'Open-Meteo degraded'
                  : 'Checking…'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Advisory desk: 06:00–22:00 IST (KCC 1800-180-1551)
            </span>
            {health && !health.ok && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C23526] dark:text-[#EA5444]">
                  Model: {health.status === 'missing_key' ? 'GROQ_API_KEY not set' : health.status}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => void fetchHealth()}
            disabled={healthLoading}
            className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)]"
          >
            <RefreshCw
              className={`w-3 h-3 ${healthLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh status</span>
          </button>
        </div>
      </div>

      {/* Dismissible Error Toast */}
      {toastError && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border border-[#C23526] bg-[var(--bg-surface)] p-3.5 shadow-lg flex items-start gap-2.5 text-xs"
        >
          <AlertCircle className="w-4 h-4 text-[#C23526] dark:text-[#EA5444] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-[var(--ink-primary)] leading-relaxed flex-1">{toastError}</p>
          <button
            type="button"
            onClick={() => setToastError(null)}
            aria-label="Dismiss error"
            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] p-0.5"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full">
        {activeTab === 'index' && (
          <DiseaseIndexView onAskAboutTopic={handleAskFromIndex} />
        )}

        {activeTab === 'help' && (
          <HelpFaqView onBackToDesk={() => setActiveTab('desk')} />
        )}

        {activeTab === 'desk' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
            {/* Field Card (Desktop Sidebar + Mobile Bottom Sheet) */}
            <FieldCard
              context={context}
              onChange={setContext}
              onReset={() => setContext(DEFAULT_CONTEXT)}
              isMobileSheetOpen={isMobileSheetOpen}
              onCloseMobileSheet={() => setIsMobileSheetOpen(false)}
              onNotifyError={showToast}
            />

            {/* Center Almanac Chat Workspace */}
            <section
              aria-label="Crop Advisory Conversation"
              className="flex-1 min-w-0 w-full flex flex-col gap-4"
            >
              {/* Mobile Field Card Trigger Bar (non-sticky so 0% mobile sticky overhead) */}
              <div className="lg:hidden flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
                <div className="min-w-0">
                  <div className="font-mono-data text-[11px] text-[var(--ink-muted)]">
                    Field Card
                  </div>
                  <div className="text-xs font-medium text-[var(--ink-primary)] truncate">
                    {contextSummary || 'No crop or location selected'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileSheetOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-xs font-medium text-[var(--ink-primary)] whitespace-nowrap shrink-0 min-h-[38px]"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit Field Card
                </button>
              </div>

              {/* Welcome State or Conversation Thread */}
              {messages.length === 0 ? (
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                    <HerbariumSpecimenIllustration className="w-24 h-24 sm:w-28 sm:h-28 shrink-0" />
                    <div className="space-y-2">
                      <p className="font-mono-data text-xs text-[var(--ink-muted)]">
                        India Field Almanac · Integrated Pest Management
                      </p>
                      <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)] text-balance">
                        Crop Disease &amp; Weather Risk Advisory
                      </h1>
                      <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-xl">
                        Describe leaf spots, wilting, or local weather concerns in English, Hindi, Kannada, or another Indian language. Select plot details on the Field Card to narrow your specimen check.
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                    <div className="font-mono-data text-xs text-[var(--ink-muted)]">
                      Try an Almanac Query
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SUGGESTED_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          className="text-left px-3.5 py-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)]/70 hover:border-[var(--accent-marigold)] text-sm text-[var(--ink-primary)] transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)]"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="font-mono-data text-xs text-[var(--ink-muted)]">
                      Field Log · {messages.length} {messages.length === 1 ? 'entry' : 'entries'}
                    </span>
                    <button
                      type="button"
                      onClick={handleClearLog}
                      className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors px-2 py-1 rounded focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)]"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Clear log
                    </button>
                  </div>

                  {messages.map((entry) => {
                    if (entry.role === 'user') {
                      const ctxText = summarizeContext(entry.contextSnapshot);
                      return (
                        <div key={entry.id} className="flex justify-end">
                          <div className="max-w-xl rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-4 py-3 space-y-1">
                            {ctxText && (
                              <div className="font-mono-data text-[11px] text-[var(--ink-muted)]">
                                {ctxText}
                              </div>
                            )}
                            <p className="text-sm text-[var(--ink-primary)] whitespace-pre-wrap leading-relaxed">
                              {entry.text}
                            </p>
                          </div>
                        </div>
                      );
                    }

                    if (!entry.response) return null;
                    return (
                      <SpecimenCard
                        key={entry.id}
                        id={entry.id}
                        response={entry.response}
                        feedback={feedbackMap[entry.id] ?? null}
                        onFeedback={handleFeedback}
                      />
                    );
                  })}

                  {isSending && <SproutTypingIndicator />}
                  <div ref={chatEndRef} />
                </div>
              )}

              {/* Composer Form */}
              <form
                onSubmit={handleFormSubmit}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 sm:p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  <div className="flex-1">
                    <label htmlFor="almanac-input" className="sr-only">
                      Describe crop symptoms or ask a weather risk question
                    </label>
                    <textarea
                      ref={inputRef}
                      id="almanac-input"
                      rows={2}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Describe symptoms (e.g. Brown spots on my tomato leaves) or ask about weather risk…"
                      className="w-full resize-none bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none leading-relaxed"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSending || !input.trim()}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#132A1E] text-[#FCF9F2] dark:bg-[#E89B25] dark:text-[#0A140F] font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-45 whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)]"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{isSending ? 'Checking…' : 'Ask Leafwise'}</span>
                  </button>
                </div>

                {/* Persistent Safety Notice (always visible, unobtrusive) */}
                <div className="pt-2.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)] leading-snug">
                  <span>{PERSISTENT_SAFETY_NOTICE}</span>
                  <span className="font-mono-data shrink-0">
                    Emergency: <a href="tel:112" className="underline hover:text-[var(--ink-primary)]">112</a> · KCC:{' '}
                    <a href="tel:18001801551" className="underline hover:text-[var(--ink-primary)]">1800-180-1551</a>
                  </span>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
