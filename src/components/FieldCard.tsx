import React, { useState } from 'react';
import { LocateFixed, RotateCcw, X } from 'lucide-react';
import type { FieldContext, ReportingFrom, UrgencyLevel } from '../../api/_lib/types';
import { CropSvgIcon, SymptomAreaSvgIcon } from './BotanicalIcons';

const CROP_OPTIONS = [
  { id: 'tomato', label: 'Tomato' },
  { id: 'potato', label: 'Potato' },
  { id: 'rice', label: 'Rice' },
  { id: 'wheat', label: 'Wheat' },
  { id: 'cotton', label: 'Cotton' },
  { id: 'grape', label: 'Grape' },
  { id: 'maize', label: 'Maize' },
  { id: 'sugarcane', label: 'Sugarcane' },
  { id: 'citrus', label: 'Citrus' },
  { id: 'chilli', label: 'Chilli' },
];

const GROWTH_STAGES = [
  { id: '', label: 'Select growth stage (optional)' },
  { id: 'Seedling / Nursery', label: 'Seedling / Nursery' },
  { id: 'Vegetative', label: 'Vegetative growth' },
  { id: 'Flowering', label: 'Flowering / Panicle' },
  { id: 'Fruiting / Grain fill', label: 'Fruiting / Grain fill' },
  { id: 'Near harvest', label: 'Near harvest' },
];

const SYMPTOM_AREAS = [
  { id: 'leaf', label: 'Leaf' },
  { id: 'stem', label: 'Stem' },
  { id: 'fruit', label: 'Fruit / Cob' },
  { id: 'root', label: 'Root' },
  { id: 'whole plant', label: 'Whole plant' },
];

const URGENCY_OPTIONS: { id: UrgencyLevel; label: string }[] = [
  { id: 'watching', label: 'Watching' },
  { id: 'spreading', label: 'Spreading' },
  { id: 'emergency', label: 'Emergency' },
];

interface FieldCardProps {
  context: FieldContext;
  onChange: (next: FieldContext) => void;
  onReset: () => void;
  isMobileSheetOpen: boolean;
  onCloseMobileSheet: () => void;
  onNotifyError: (msg: string) => void;
}

function FieldCardForm({
  context,
  onChange,
  onReset,
  onNotifyError,
}: {
  context: FieldContext;
  onChange: (next: FieldContext) => void;
  onReset: () => void;
  onNotifyError: (msg: string) => void;
}) {
  const [locating, setLocating] = useState(false);

  const handleUseMyLocation = () => {
    if (!('geolocation' in navigator)) {
      onNotifyError('Location access is unavailable in this browser. Type your town or district instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lon = pos.coords.longitude.toFixed(4);
        onChange({ ...context, location: `${lat}, ${lon}` });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          onNotifyError('Location permission was declined. Enter your town or district manually.');
        } else {
          onNotifyError('Could not read GPS coordinates right now. Type your town or district manually.');
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div>
          <h2 className="font-serif-display text-lg font-semibold text-[var(--ink-primary)]">
            Field Card
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Optional plot details sent with your question
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors px-2 py-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] whitespace-nowrap shrink-0"
          title="Clear field card selections"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Crop Picker */}
      <div>
        <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-2">
          Crop
        </label>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Select crop">
          {CROP_OPTIONS.map((crop) => {
            const active = context.crop === crop.id;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() =>
                  onChange({ ...context, crop: active ? '' : crop.id })
                }
                aria-pressed={active}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-xs font-medium transition-colors text-left focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] whitespace-nowrap min-h-[38px] ${
                  active
                    ? 'bg-[#132A1E] text-[#FCF9F2] border-[#132A1E] dark:bg-[#E89B25] dark:text-[#0A140F] dark:border-[#E89B25]'
                    : 'bg-[var(--bg-paper)]/70 text-[var(--ink-primary)] border-[var(--border-hairline)] hover:border-[var(--ink-secondary)]'
                }`}
              >
                <CropSvgIcon crop={crop.id} className="w-4 h-4 shrink-0" />
                <span className="truncate">{crop.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Location Input */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="field-location-input"
            className="text-xs font-medium text-[var(--ink-secondary)]"
          >
            District / Town
          </label>
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-marigold-ink)] hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
            {locating ? 'Locating…' : 'Use my location'}
          </button>
        </div>
        <input
          id="field-location-input"
          type="text"
          value={context.location}
          onChange={(e) => onChange({ ...context, location: e.target.value })}
          placeholder="e.g. Nashik, Ludhiana, Mandya"
          className="w-full px-3 py-2 text-sm rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-marigold)] min-h-[40px]"
        />
      </div>

      {/* Symptom Area Tiles */}
      <div>
        <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-2">
          Symptom Area
        </label>
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Select symptom area">
          {SYMPTOM_AREAS.map((area) => {
            const active = context.symptomArea === area.id;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() =>
                  onChange({ ...context, symptomArea: active ? '' : area.id })
                }
                aria-pressed={active}
                className={`flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-md border text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] min-h-[52px] ${
                  active
                    ? 'bg-[#132A1E] text-[#FCF9F2] border-[#132A1E] dark:bg-[#E89B25] dark:text-[#0A140F] dark:border-[#E89B25]'
                    : 'bg-[var(--bg-paper)]/70 text-[var(--ink-primary)] border-[var(--border-hairline)] hover:border-[var(--ink-secondary)]'
                }`}
              >
                <SymptomAreaSvgIcon area={area.id} className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{area.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Growth Stage */}
      <div>
        <label
          htmlFor="field-growth-stage"
          className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
        >
          Growth Stage
        </label>
        <select
          id="field-growth-stage"
          value={context.growthStage}
          onChange={(e) => onChange({ ...context, growthStage: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-marigold)] min-h-[40px]"
        >
          {GROWTH_STAGES.map((st) => (
            <option key={st.id} value={st.id}>
              {st.label}
            </option>
          ))}
        </select>
      </div>

      {/* Urgency Toggle */}
      <div>
        <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-2">
          Urgency
        </label>
        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)]"
          role="group"
          aria-label="Urgency level"
        >
          {URGENCY_OPTIONS.map((opt) => {
            const active = context.urgency === opt.id;
            const isEmergency = opt.id === 'emergency';
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ ...context, urgency: opt.id })}
                aria-pressed={active}
                className={`px-2 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--accent-marigold)] min-h-[34px] ${
                  active
                    ? isEmergency
                      ? 'bg-[#C23526] text-white'
                      : 'bg-[#132A1E] text-[#FCF9F2] dark:bg-[#E89B25] dark:text-[#0A140F]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        {context.urgency === 'emergency' && (
          <p className="mt-2 text-xs text-[#C23526] dark:text-[#EA5444] leading-snug">
            For pesticide poisoning, chemical spills, or fire, call{' '}
            <a href="tel:112" className="underline font-semibold">
              112
            </a>{' '}
            immediately.
          </p>
        )}
      </div>

      {/* Reporting From (Optional) */}
      <div>
        <label
          htmlFor="field-reporting-from"
          className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
        >
          Reporting From (Optional)
        </label>
        <select
          id="field-reporting-from"
          value={context.reportingFrom}
          onChange={(e) =>
            onChange({ ...context, reportingFrom: e.target.value as ReportingFrom })
          }
          className="w-full px-3 py-2 text-sm rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-marigold)] min-h-[40px]"
        >
          <option value="">Not specified</option>
          <option value="phone">Phone in field</option>
          <option value="farm_sensor">Farm weather sensor</option>
          <option value="extension_office">Extension office / KVK</option>
        </select>
      </div>
    </div>
  );
}

export function FieldCard({
  context,
  onChange,
  onReset,
  isMobileSheetOpen,
  onCloseMobileSheet,
  onNotifyError,
}: FieldCardProps) {
  return (
    <>
      {/* Desktop Sidebar Panel */}
      <aside
        aria-label="Field Card parameters"
        className="hidden lg:block w-[336px] xl:w-[356px] shrink-0"
      >
        <div className="sticky top-6 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <FieldCardForm
            context={context}
            onChange={onChange}
            onReset={onReset}
            onNotifyError={onNotifyError}
          />
        </div>
      </aside>

      {/* Mobile Bottom Sheet */}
      {isMobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Field Card"
        >
          <div
            className="flex-1"
            onClick={onCloseMobileSheet}
            aria-hidden="true"
          />
          <div className="max-h-[85vh] overflow-y-auto rounded-t-xl border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-xl">
            <div className="flex items-center justify-end mb-2">
              <button
                type="button"
                onClick={onCloseMobileSheet}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface-alt)] min-h-[36px]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Done
              </button>
            </div>
            <FieldCardForm
              context={context}
              onChange={onChange}
              onReset={onReset}
              onNotifyError={onNotifyError}
            />
          </div>
        </div>
      )}
    </>
  );
}
