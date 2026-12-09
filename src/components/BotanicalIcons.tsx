import React from 'react';

export function LeafwiseMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="6"
        className="fill-[#132A1E] dark:fill-[#1D3B2B] stroke-[#C97A08] dark:stroke-[#E89B25]"
        strokeWidth="1.25"
      />
      <path
        d="M9.5 22.5C9.5 14.5 15 9.5 22.5 9.5C22.5 17 17.5 22.5 9.5 22.5Z"
        className="fill-[#E89B25]"
      />
      <path
        d="M9.5 22.5C13.5 18.5 17.5 14.5 20.5 11.5"
        stroke="#132A1E"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14 18V14.5M14 18H17.5"
        stroke="#132A1E"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CropSvgIcon({
  crop,
  className = 'w-4 h-4',
}: {
  crop: string;
  className?: string;
}) {
  switch (crop) {
    case 'tomato':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="13.5" r="6.5" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M12 7V4.5M12 7C10 6.5 8.5 7.5 8 8.5M12 7C14 6.5 15.5 7.5 16 8.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'potato':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M6 13.5C5.5 9.8 8.5 7 12.5 7.2C16.5 7.4 19 10 18.5 13.6C18 17.2 14.5 18.5 11 18C7.8 17.5 6.4 16 6 13.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="10" cy="11.5" r="0.8" fill="currentColor" />
          <circle cx="14.5" cy="13.5" r="0.8" fill="currentColor" />
          <circle cx="11.5" cy="15" r="0.7" fill="currentColor" />
        </svg>
      );
    case 'rice':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M12 8C10 6.5 8 7 7.5 8.5C9.5 9.5 11 9.5 12 8ZM12 11.5C14 10 16 10.5 16.5 12C14.5 13 13 13 12 11.5ZM12 15C10 13.5 8 14 7.5 15.5C9.5 16.5 11 16.5 12 15Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'wheat':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 21V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M12 7L9 5M12 7L15 5M12 11L8.5 9M12 11L15.5 9M12 15L8.5 13M12 15L15.5 13"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'cotton':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="9.5" cy="11" r="3" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="14.5" cy="11" r="3" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="12" cy="8" r="2.8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 14.5C9.5 17 14.5 17 16 14.5M12 17V20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'grape':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4V7.5M12 6C14 5.5 15.5 6 16 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="9.5" cy="10.5" r="2" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="14.5" cy="10.5" r="2" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="12" cy="14" r="2" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="12" cy="18" r="1.8" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'maize':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="11" rx="3.2" ry="6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 13C8 17 10 19.5 12 20C14 19.5 16 17 16 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'sugarcane':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M10 20V4M14 20V6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9.5 9.5H14.5M9.5 14.5H14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'citrus':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="13" r="6" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 7C13 5 15 4.5 16.5 5.5C15.5 7 14 7.5 12 7Z" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'chilli':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M14 6C16.5 8 16.5 14.5 10 19C8.5 19.8 7.5 18.8 8.2 17.5C10.5 13.5 11.5 9.5 11.5 7C11.5 6 12.8 5.2 14 6Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M12.5 5.5L13.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M6.5 17.5C6.5 10.5 11.5 6.5 17.5 6.5C17.5 12.5 13.5 17.5 6.5 17.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M6.5 17.5L13.5 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
  }
}

export function SymptomAreaSvgIcon({
  area,
  className = 'w-4 h-4',
}: {
  area: string;
  className?: string;
}) {
  switch (area) {
    case 'leaf':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5.5 18.5C5.5 11 11 5.5 18.5 5.5C18.5 13 13 18.5 5.5 18.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M5.5 18.5L14 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'stem':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 13L17 9M12 10L7.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'fruit':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="13.5" r="5.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12 8V5.5C12 4.5 13.5 4 14.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'root':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 9H20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M12 4V14M12 11L8 16.5M12 12L16.5 17M12 14L11 19.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12 12C9 12 7 9.5 7 7C10 7 12 9 12 12Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 10C15 10 17 7.5 17 5C14 5 12 7 12 10Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 20H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export function HerbariumSpecimenIllustration({ className = 'w-28 h-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 140" fill="none" className={className} aria-hidden="true">
      <rect
        x="10"
        y="10"
        width="120"
        height="120"
        rx="4"
        className="stroke-[#132A1E]/20 dark:stroke-[#ECE7DA]/20"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <path
        d="M70 116V34"
        className="stroke-[#132A1E] dark:stroke-[#ECE7DA]"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M70 86C48 86 36 72 36 56C54 56 70 68 70 86Z"
        className="fill-[#C97A08]/20 stroke-[#132A1E] dark:stroke-[#ECE7DA]"
        strokeWidth="1.5"
      />
      <path
        d="M70 74C92 74 104 60 104 44C86 44 70 56 70 74Z"
        className="fill-[#132A1E]/10 dark:fill-[#ECE7DA]/10 stroke-[#132A1E] dark:stroke-[#ECE7DA]"
        strokeWidth="1.5"
      />
      <path
        d="M70 50C55 46 47 35 49 23C61 25 70 36 70 50Z"
        className="fill-[#C97A08]/35 stroke-[#132A1E] dark:stroke-[#ECE7DA]"
        strokeWidth="1.5"
      />
      <path
        d="M70 86L47 65M70 74L93 53"
        className="stroke-[#132A1E]/60 dark:stroke-[#ECE7DA]/60"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="70" cy="24" r="3.5" className="fill-[#C97A08] dark:fill-[#E89B25]" />
      <path
        d="M52 116H88"
        className="stroke-[#132A1E]/40 dark:stroke-[#ECE7DA]/40"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SproutTypingIndicator() {
  return (
    <div className="flex items-center gap-3 py-2 px-1" role="status" aria-live="polite">
      <svg viewBox="0 0 36 36" fill="none" className="w-8 h-8 shrink-0" aria-hidden="true">
        <path
          d="M8 29H28"
          className="stroke-[#5A6D61] dark:stroke-[#8FA194]"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <g className="sprout-animate">
          <path
            d="M18 29V15"
            className="stroke-[#132A1E] dark:stroke-[#ECE7DA]"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M18 19C12.5 19 9.5 15.5 9.5 11C14 11 18 14 18 19Z"
            className="fill-[#C97A08]/30 stroke-[#132A1E] dark:stroke-[#ECE7DA]"
            strokeWidth="1.4"
          />
          <path
            d="M18 16C23.5 16 26.5 12.5 26.5 8C22 8 18 11 18 16Z"
            className="fill-[#132A1E]/15 dark:fill-[#ECE7DA]/15 stroke-[#132A1E] dark:stroke-[#ECE7DA]"
            strokeWidth="1.4"
          />
        </g>
      </svg>
      <div className="text-sm text-[var(--ink-secondary)]">
        Checking field guide and weather data…
      </div>
    </div>
  );
}
