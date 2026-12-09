import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Ban,
  ExternalLink,
  HelpCircle,
  Phone,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import type { ChatApiResponse, ContactEntry } from '../../api/_lib/types';
import { WeatherRiskDial } from './WeatherRiskDial';

export type FeedbackVote = 'up' | 'down' | null;

function formatSourceDate(dateStr: string): string {
  if (!dateStr) return 'Recent';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  try {
    const d = new Date(dateStr);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleString([], {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  } catch {
    // ignore
  }
  return dateStr;
}

function ContactsFooterList({ contacts }: { contacts: ContactEntry[] }) {
  return (
    <div className="pt-3 border-t border-[var(--border-hairline)]">
      <div className="font-mono-data text-xs text-[var(--ink-muted)] mb-2">
        Verified Escalation Contacts
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
        {contacts.map((c) => (
          <li key={c.id} className="flex flex-col">
            <span className="font-medium text-[var(--ink-primary)]">{c.name}</span>
            <span className="text-[var(--ink-muted)]">
              {c.phone ? (
                <a
                  href={`tel:${c.phone.replace(/[^0-9+]/g, '')}`}
                  className="inline-flex items-center gap-1 font-mono-data font-medium text-[var(--accent-marigold-ink)] hover:underline"
                >
                  <Phone className="w-3 h-3" aria-hidden="true" />
                  {c.phone}
                </a>
              ) : c.url ? (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono-data font-medium text-[var(--accent-marigold-ink)] hover:underline"
                >
                  {c.url.replace(/^https?:\/\//, '')}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              ) : (
                <span>{c.role}</span>
              )}
              <span aria-hidden="true"> · </span>
              <span>{c.hours}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface SpecimenCardProps {
  id: string;
  response: ChatApiResponse;
  feedback: FeedbackVote;
  onFeedback: (id: string, vote: 'up' | 'down') => void;
}

export function SpecimenCard({
  id,
  response,
  feedback,
  onFeedback,
}: SpecimenCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const stampMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8, scale: 0.99 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] as const },
      };

  // 1. EMERGENCY CARD
  if (response.kind === 'emergency') {
    return (
      <motion.article
        {...stampMotion}
        role="alert"
        className="rounded-lg border-2 border-[#C23526] bg-[#FDF2F0] dark:bg-[#2A1210] p-5 space-y-4 text-[#2B0C08] dark:text-[#FDE8E5]"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-6 h-6 text-[#C23526] dark:text-[#EA5444] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-mono-data text-xs font-semibold text-[#C23526] dark:text-[#EA5444]">
                URGENT SAFETY ESCALATION
              </p>
              <h3 className="font-serif-display text-xl font-semibold mt-0.5">
                {response.title}
              </h3>
            </div>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C23526] text-white font-semibold text-sm hover:bg-[#A62A1D] transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            Call 112 Now
          </a>
        </div>

        <p className="text-sm leading-relaxed">{response.message}</p>

        <ol className="space-y-2 text-sm">
          {response.instructions.map((step, idx) => (
            <li key={idx} className="flex items-baseline gap-2.5">
              <span className="font-mono-data text-xs font-semibold text-[#C23526] dark:text-[#EA5444] shrink-0">
                0{idx + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>

        <ContactsFooterList contacts={response.contacts} />
      </motion.article>
    );
  }

  // 2. BLOCKED CARD
  if (response.kind === 'blocked') {
    return (
      <motion.article
        {...stampMotion}
        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]/60 p-5 space-y-3"
      >
        <div className="flex items-center gap-2.5 text-[var(--ink-primary)]">
          <Ban className="w-5 h-5 text-[#C23526] dark:text-[#EA5444] shrink-0" aria-hidden="true" />
          <h3 className="font-serif-display text-lg font-semibold">{response.title}</h3>
        </div>
        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-prose">
          {response.message}
        </p>
        <ContactsFooterList contacts={response.contacts} />
      </motion.article>
    );
  }

  // 3. CLARIFICATION CARD
  if (response.kind === 'clarification') {
    return (
      <motion.article
        {...stampMotion}
        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2"
      >
        <div className="flex items-center gap-2 text-xs font-mono-data text-[var(--ink-muted)]">
          <HelpCircle className="w-4 h-4 text-[var(--accent-marigold-ink)] shrink-0" aria-hidden="true" />
          <span>One quick detail needed</span>
        </div>
        <p className="text-base font-medium text-[var(--ink-primary)] leading-relaxed">
          {response.question}
        </p>
        <p className="text-xs text-[var(--ink-muted)]">
          You can reply below or pick your crop and symptom area in the Field Card.
        </p>
      </motion.article>
    );
  }

  // 4. NOT COVERED CARD
  if (response.kind === 'not_covered') {
    return (
      <motion.article
        {...stampMotion}
        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4"
      >
        <div>
          <p className="font-mono-data text-xs text-[var(--ink-muted)]">
            Outside Advisory Library
          </p>
          <p className="text-sm text-[var(--ink-primary)] leading-relaxed mt-1.5 max-w-prose">
            {response.message}
          </p>
        </div>
        <ContactsFooterList contacts={response.contacts} />
      </motion.article>
    );
  }

  // 5. ERROR CARD
  if (response.kind === 'error') {
    return (
      <motion.article
        {...stampMotion}
        role="status"
        className="rounded-lg border border-[#C23526]/40 bg-[#FDF2F0]/60 dark:bg-[#2A1210]/50 p-4 text-sm text-[var(--ink-primary)]"
      >
        <div className="font-mono-data text-xs text-[#C23526] dark:text-[#EA5444] mb-1">
          Service Notice · {response.code}
        </div>
        <p className="leading-relaxed">{response.message}</p>
      </motion.article>
    );
  }

  // 6. FULL SPECIMEN ADVISORY CARD
  const { advisory, weatherRisk, serviceStatus, contacts } = response;

  return (
    <motion.article
      {...stampMotion}
      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
    >
      {/* Specimen Card Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2 text-xs font-mono-data text-[var(--ink-muted)]">
          <span>Field Specimen Note</span>
          <span aria-hidden="true">·</span>
          <span>IPM Advisory</span>
        </div>
        <div className="flex items-center gap-1" aria-label="Rate this answer">
          <button
            type="button"
            onClick={() => onFeedback(id, 'up')}
            aria-pressed={feedback === 'up'}
            aria-label="Helpful answer"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors min-h-[32px] focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] ${
              feedback === 'up'
                ? 'bg-[#132A1E] text-[#FCF9F2] dark:bg-[#E89B25] dark:text-[#0A140F]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-alt)]'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Helpful</span>
          </button>
          <button
            type="button"
            onClick={() => onFeedback(id, 'down')}
            aria-pressed={feedback === 'down'}
            aria-label="Needs improvement"
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors min-h-[32px] focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] ${
              feedback === 'down'
                ? 'bg-[#C23526] text-white'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-alt)]'
            }`}
          >
            <ThumbsDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Summary */}
      <p className="text-[15px] leading-relaxed text-[var(--ink-primary)] max-w-prose">
        {advisory.summary}
      </p>

      {/* Live Weather Risk Barometer (if invoked) */}
      {weatherRisk && <WeatherRiskDial risk={weatherRisk} />}

      {/* Live Service Status Strip (if invoked) */}
      {serviceStatus && (
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]/50 p-3.5 text-xs space-y-1">
          <div className="font-mono-data text-[var(--ink-muted)]">Live Service Status</div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[var(--ink-primary)]">
            <span>
              Weather feed:{' '}
              <strong className="font-medium">
                {serviceStatus.weatherFeed === 'operational' ? 'Operational' : 'Degraded'}
              </strong>
              {typeof serviceStatus.weatherLatencyMs === 'number' &&
                ` (${serviceStatus.weatherLatencyMs} ms)`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{serviceStatus.kccHours}</span>
          </div>
        </div>
      )}

      {/* Likely Issues */}
      {advisory.likely_issues.length > 0 && (
        <div>
          <h4 className="font-serif-display text-base font-semibold text-[var(--ink-primary)] mb-2.5">
            Likely Possibilities (Verify in Field)
          </h4>
          <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {advisory.likely_issues.map((issue, idx) => (
              <div key={idx} className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
                <div>
                  <span className="font-medium text-sm text-[var(--ink-primary)]">
                    {issue.name}
                  </span>
                  {issue.why && (
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                      {issue.why}
                    </p>
                  )}
                </div>
                <span className="font-mono-data text-xs text-[var(--accent-marigold)] shrink-0">
                  {issue.confidence_label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Steps & Prevention */}
      {(advisory.steps.length > 0 || advisory.prevention.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {advisory.steps.length > 0 && (
            <div>
              <h4 className="font-serif-display text-base font-semibold text-[var(--ink-primary)] mb-2.5">
                Practical Field Steps
              </h4>
              <ol className="space-y-2 text-sm text-[var(--ink-secondary)]">
                {advisory.steps.map((step, i) => (
                  <li key={i} className="flex items-baseline gap-2.5 leading-relaxed">
                    <span className="font-mono-data text-xs font-medium text-[var(--accent-marigold)] shrink-0">
                      {String(i + 1).padStart(2, '0')}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {advisory.prevention.length > 0 && (
            <div>
              <h4 className="font-serif-display text-base font-semibold text-[var(--ink-primary)] mb-2.5">
                Prevention & Sanitation
              </h4>
              <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
                {advisory.prevention.map((item, i) => (
                  <li key={i} className="flex items-baseline gap-2.5 leading-relaxed">
                    <span className="font-mono-data text-xs text-[var(--ink-muted)] shrink-0">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* When to Escalate */}
      {advisory.when_to_escalate && (
        <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]/55 p-3.5 text-sm">
          <div className="font-mono-data text-xs font-medium text-[var(--ink-primary)] mb-1">
            When to Escalate
          </div>
          <p className="text-[var(--ink-secondary)] leading-relaxed text-xs sm:text-sm">
            {advisory.when_to_escalate}
          </p>
        </div>
      )}

      {/* Sources & Provenance */}
      <div className="pt-2 text-xs font-mono-data text-[var(--ink-muted)] space-y-1">
        {advisory.sources.map((src, i) => (
          <div key={i}>
            Source: {src.title} | Updated {formatSourceDate(src.date)}
            {src.sourceLabel ? ` (${src.sourceLabel})` : ''}
          </div>
        ))}
        {weatherRisk && !weatherRisk.error && (
          <div>Open-Meteo | fetched {formatSourceDate(weatherRisk.fetchedAt)}</div>
        )}
      </div>

      {/* Contacts */}
      <ContactsFooterList contacts={contacts} />
    </motion.article>
  );
}
