import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { KB_ARTICLES } from '../../api/_lib/kb';

interface DiseaseIndexViewProps {
  onAskAboutTopic: (prompt: string, crop?: string) => void;
}

export function DiseaseIndexView({ onAskAboutTopic }: DiseaseIndexViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(KB_ARTICLES.map((a) => a.category)));
    return ['All', ...unique];
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KB_ARTICLES.filter((art) => {
      const catMatch = selectedCategory === 'All' || art.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.crops.some((c) => c.toLowerCase().includes(q)) ||
        art.symptoms.some((s) => s.toLowerCase().includes(q)) ||
        art.text.toLowerCase().includes(q)
      );
    });
  }, [search, selectedCategory]);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <p className="font-mono-data text-xs text-[var(--ink-muted)]">
          Field Almanac Reference · 15 Sample Advisory Notes
        </p>
        <h1 className="font-serif-display text-3xl font-semibold text-[var(--ink-primary)] mt-1">
          Crop Disease & Field Safety Index
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-2 max-w-2xl leading-relaxed">
          Browse general integrated pest management notes covering key crops in India. For chemical product selection and exact dosages, consult your nearest Krishi Vigyan Kendra.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by crop, symptom, or disease…"
            aria-label="Search disease index"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-marigold)] min-h-[40px]"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by disease category"
          className="px-3 py-2 text-sm rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-marigold)] min-h-[40px]"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Article List */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-secondary)]">
          No advisory entries match "{search}". Try another crop or symptom keyword.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((art) => {
            const primaryCrop =
              art.crops[0] && art.crops[0] !== 'all crops' ? art.crops[0] : '';
            return (
              <article
                key={art.id}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-mono-data text-[var(--ink-muted)]">
                    {art.category} · Crops: {art.crops.join(', ')}
                  </div>
                  <h2 className="font-serif-display text-lg font-semibold text-[var(--ink-primary)]">
                    {art.title}
                  </h2>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed line-clamp-4 whitespace-pre-line">
                    {art.text}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-data text-[var(--ink-muted)]">
                    {art.sourceLabel} · {art.updated}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onAskAboutTopic(
                        `Tell me practical steps and prevention for ${art.title}`,
                        primaryCrop
                      )
                    }
                    className="text-xs font-medium text-[var(--accent-marigold-ink)] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)]"
                  >
                    Ask in Field Desk →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
