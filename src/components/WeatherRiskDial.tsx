import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { WeatherRiskResult } from '../../api/_lib/types';

function formatFetchedTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

export function WeatherRiskDial({ risk }: { risk: WeatherRiskResult }) {
  const prefersReducedMotion = useReducedMotion();

  if (risk.error) {
    return (
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]/50 p-4 text-sm">
        <div className="font-mono-data text-xs text-[var(--ink-muted)] mb-1">
          Live Weather Risk · {risk.locationLabel}
        </div>
        <p className="text-[var(--ink-secondary)]">{risk.error}</p>
        <p className="font-mono-data text-xs text-[var(--ink-muted)] mt-2">
          Open-Meteo · checked {formatFetchedTime(risk.fetchedAt)}
        </p>
      </div>
    );
  }

  const score = Math.max(0, Math.min(100, risk.riskScore ?? 0));
  const level = risk.riskLevel ?? 'low';
  // Needle sweeps from -90 deg (score 0) to +90 deg (score 100)
  const targetAngle = -90 + (score / 100) * 180;

  const levelStyles =
    level === 'high'
      ? {
          label: 'HIGH FUNGAL RISK',
          colorClass: 'text-[#C23526] dark:text-[#EA5444]',
          needleStroke: '#C23526',
        }
      : level === 'moderate'
      ? {
          label: 'MODERATE RISK',
          colorClass: 'text-[#965504] dark:text-[#F2AA3C]',
          needleStroke: '#C97A08',
        }
      : {
          label: 'LOW FUNGAL RISK',
          colorClass: 'text-[#1D5B3A] dark:text-[#6EE7B7]',
          needleStroke: '#1D5B3A',
        };

  return (
    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)]/45 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <p className="font-mono-data text-xs text-[var(--ink-muted)]">
            3-Day Fungal Risk Barometer · {risk.locationLabel}
          </p>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">{risk.disclaimer}</p>
        </div>
        <span className={`font-mono-data text-xs font-semibold ${levelStyles.colorClass}`}>
          {levelStyles.label} · {score}/100
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-4 items-center">
        {/* Semicircular SVG Barometer */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 200 118" className="w-44 h-28 overflow-visible" role="img" aria-label={`Fungal risk barometer at ${score} out of 100 (${level})`}>
            {/* Background track arc */}
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              className="stroke-[#D6CEBD] dark:stroke-[#253B2E]"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Low zone (0-35%): green */}
            <path
              d="M 20 100 A 80 80 0 0 1 65 28"
              fill="none"
              stroke="#2C6E49"
              strokeWidth="12"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* Moderate zone (36-64%): marigold */}
            <path
              d="M 70 25.5 A 80 80 0 0 1 130 25.5"
              fill="none"
              stroke="#D9820B"
              strokeWidth="12"
              opacity="0.88"
            />
            {/* High zone (65-100%): tomato red */}
            <path
              d="M 135 28 A 80 80 0 0 1 180 100"
              fill="none"
              stroke="#C23526"
              strokeWidth="12"
              strokeLinecap="round"
              opacity="0.9"
            />

            {/* Tick marks */}
            <text x="16" y="114" className="fill-[var(--ink-muted)] text-[9px] font-mono-data">
              0
            </text>
            <text x="93" y="12" className="fill-[var(--ink-muted)] text-[9px] font-mono-data">
              50
            </text>
            <text x="172" y="114" className="fill-[var(--ink-muted)] text-[9px] font-mono-data">
              100
            </text>

            {/* Sweeping Needle */}
            <motion.g
              initial={prefersReducedMotion ? { rotate: targetAngle } : { rotate: -90 }}
              animate={{ rotate: targetAngle }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 70, damping: 14, mass: 0.9 }
              }
              style={{ originX: '100px', originY: '100px' }}
            >
              <line
                x1="100"
                y1="100"
                x2="100"
                y2="30"
                stroke={levelStyles.needleStroke}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle
                cx="100"
                cy="100"
                r="6"
                className="fill-[var(--ink-primary)] stroke-[var(--bg-surface)]"
                strokeWidth="2"
              />
            </motion.g>
          </svg>
        </div>

        {/* 72-Hour Weather Breakdown */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs border-t sm:border-t-0 sm:border-l border-[var(--border-hairline)] pt-3 sm:pt-0 sm:pl-4">
          <div>
            <div className="text-[var(--ink-muted)]">Avg Humidity (72h)</div>
            <div className="font-mono-data text-sm font-semibold text-[var(--ink-primary)]">
              {risk.avgHumidityPct ?? '—'}%
            </div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)]">Avg Temperature</div>
            <div className="font-mono-data text-sm font-semibold text-[var(--ink-primary)]">
              {risk.avgTempC ?? '—'} °C
            </div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)]">3-Day Rainfall</div>
            <div className="font-mono-data text-sm font-semibold text-[var(--ink-primary)]">
              {risk.totalPrecipMm ?? 0} mm
            </div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)]">Moist 15–28 °C Window</div>
            <div className="font-mono-data text-sm font-semibold text-[var(--ink-primary)]">
              {risk.hoursFavorableTemp ?? 0} / 72 hrs
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono-data text-[var(--ink-muted)]">
        <span>Open-Meteo | fetched {formatFetchedTime(risk.fetchedAt)}</span>
        <span>Indicative only, not a forecast of disease</span>
      </div>
    </div>
  );
}
