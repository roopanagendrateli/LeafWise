import React from 'react';
import { ExternalLink, Phone } from 'lucide-react';
import { ESCALATION_CONTACTS } from '../../api/_lib/contacts';

interface HelpFaqViewProps {
  onBackToDesk: () => void;
}

const FAQS = [
  {
    q: 'Does Leafwise give a confirmed diagnosis or pesticide dose?',
    a: 'No. Leafwise provides general integrated pest management (IPM) guidance using likely symptom matches. It never recommends specific chemical brand names or spray dosages. Always confirm with your nearest Krishi Vigyan Kendra (KVK) or district agriculture officer before applying any product.',
  },
  {
    q: 'How is the 3-day fungal risk barometer calculated?',
    a: 'When you ask about weather risk for a location, Leafwise fetches the next 72 hours of hourly temperature, relative humidity, and precipitation from Open-Meteo and calculates an indicative 0–100 score based on moisture and the 15–28 °C fungal window. It is indicative only, not a forecast of disease.',
  },
  {
    q: 'What should I do if someone swallows pesticide or has chemical exposure?',
    a: 'Call 112 immediately. Move the person to fresh air, remove contaminated clothing, rinse skin or eyes with clean water, and carry the pesticide container or label for the attending doctor.',
  },
  {
    q: 'How do I submit a crop sample to a plant clinic?',
    a: 'Collect 3–5 fresh shoots or leaves showing early-to-moderate symptoms along with one healthy plant for comparison. Wrap roots in slightly damp newspaper—never seal wet leaves tightly in airtight plastic—and take them the same day to your nearest Krishi Vigyan Kendra or call Kisan Call Centre at 1800-180-1551.',
  },
  {
    q: 'Where is my chat history stored?',
    a: 'Leafwise stores your Field Card settings, chat log, and feedback locally in your own browser (localStorage). No account or database is used, and you can clear your log at any time.',
  },
];

export function HelpFaqView({ onBackToDesk }: HelpFaqViewProps) {
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <p className="font-mono-data text-xs text-[var(--ink-muted)]">
            Almanac Guide & Safety Notes
          </p>
          <h1 className="font-serif-display text-3xl font-semibold text-[var(--ink-primary)] mt-1">
            Help & Frequently Asked Questions
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToDesk}
          className="px-4 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-alt)] transition-colors whitespace-nowrap shrink-0"
        >
          Back to Field Desk
        </button>
      </div>

      {/* FAQ Items */}
      <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {FAQS.map((item, idx) => (
          <div key={idx} className="py-5 space-y-1.5">
            <h2 className="font-serif-display text-lg font-semibold text-[var(--ink-primary)]">
              {String(idx + 1).padStart(2, '0')}. {item.q}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-prose">
              {item.a}
            </p>
          </div>
        ))}
      </div>

      {/* Verified Contacts Directory */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-serif-display text-xl font-semibold text-[var(--ink-primary)]">
            Official Support & Emergency Directory (India)
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-1">
            Public agricultural helplines and emergency services
          </p>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {ESCALATION_CONTACTS.map((c) => (
            <div
              key={c.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <div className="font-medium text-sm text-[var(--ink-primary)]">
                  {c.name}
                </div>
                <div className="text-xs text-[var(--ink-secondary)]">{c.note}</div>
              </div>
              <div className="text-xs font-mono-data shrink-0">
                {c.phone ? (
                  <a
                    href={`tel:${c.phone.replace(/[^0-9+]/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--border-hairline)] text-[var(--accent-marigold-ink)] hover:bg-[var(--bg-surface-alt)]"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    {c.phone}
                  </a>
                ) : c.url ? (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--border-hairline)] text-[var(--accent-marigold-ink)] hover:bg-[var(--bg-surface-alt)]"
                  >
                    {c.url.replace(/^https?:\/\//, '')}
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-[var(--ink-muted)]">{c.hours}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
