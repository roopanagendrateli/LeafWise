# Leafwise — Design Notes & Critique Passes

## Aesthetic Direction: Field Almanac
Leafwise draws from botanical herbaria and agricultural field notebooks rather than generic chat interfaces:
- **Canvas & Texture**: Warm archival paper (`#F6F2E9`) in Day Field mode with an inline SVG topographic contour texture, paired with a deep green-black (`#0A140F`) Night Field mode for low-glare dusk or early-morning scouting.
- **Typography**: `Fraunces` for specimen headings and editorial hierarchy, `Plus Jakarta Sans` for readable advisory prose (`max-w-prose`), and `IBM Plex Mono` (`tabular-nums`) for weather metrics, timestamps, and specimen catalog labels.
- **Color Restraint**: Ink-green (`#132A1E`) and warm bone (`#ECE7DA`) carry structural authority; marigold (`#C97A08` / `#965504` ink) marks active affordances; tomato-red (`#C23526`) is strictly reserved for high fungal risk and poisoning/emergency escalations.
- **Hand-Made Inline SVG Assets**: Custom botanical leaf crest, 10 crop icons, 5 symptom-area icons, herbarium specimen plate, semicircular barometer risk dial, and a CSS-animated sprout typing indicator (all respecting `prefers-reduced-motion`).

## Self-Critique & Refinement Passes

### Pass 1 — Contrast, Restraint & Anti-Slop Audit
- **Critique**: Light-mode marigold `#C97A08` on `#FCF9F2` surface measured ~3.3:1 contrast—acceptable for large borders/fills, but below WCAG AA 4.5:1 for small links (`12px` phone numbers, `Use my location`, `Ask in Field Desk`).
- **Fix**: Introduced `--accent-marigold-ink` (`#965504` in Day Field, `#F2AA3C` in Night Field) across `src/index.css`, `FieldCard.tsx`, `SpecimenCard.tsx`, `WeatherRiskDial.tsx`, `DiseaseIndexView.tsx`, and `HelpFaqView.tsx` so every small text link exceeds 4.5:1 contrast.
- **Critique**: Checked cards for pill-badge clutter, thick left accent stripes, and decorative pulsing status dots.
- **Fix**: Metadata (categories, crops, dates, source labels, status strip) renders as clean unboxed typography separated by `·` and `|`, with 1px all-around hairline borders.

### Pass 2 — Layout Hierarchy & Clarification Ergonomics
- **Critique**: On narrow desktop/tablet screens, keeping the Field Card visible alongside chat risked crowding the specimen cards, while on mobile a fixed bottom bar could violate sticky height budgets.
- **Fix**: Configured a `336px–356px` sticky desktop sidebar (`lg:block`) and a non-sticky inline mobile summary strip that expands into a full-featured Bottom Sheet (`FieldCard.tsx`). Added automatic composer focus when the backend asks a single clarifying question (`App.tsx`).

### Pass 3 — Mobile Header Fit & Provenance Clarity
- **Critique**: At `375px` viewport width, `gap-8` across the 3-zone header could compress nav labels (`Field Desk`, `Disease Index`, `Help & FAQ`).
- **Fix**: Tuned responsive header gaps (`gap-3 sm:gap-8` and `gap-3.5 sm:gap-7`) and single-line `whitespace-nowrap shrink-0` buttons so all 3 zones remain crisp without wrapping. Verified exact provenance formatting (`Source: <title> | Updated <date>` and `Open-Meteo | fetched <time>`).
