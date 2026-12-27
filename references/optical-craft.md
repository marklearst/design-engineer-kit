---
title: Optical Craft, Geometry & Surface Hierarchy
slug: optical-craft
category: craft
summary: Concentric border-radius math, optical alignment, hairline borders, layered shadows, tabular numerals, dark-mode tonal ladders, and typography measure.
---

# Optical Craft, Geometry & Surface Hierarchy

Mathematical centering and arbitrary token stacking often look subtly broken to the human eye. Optical craft resolves the gap between bounding-box geometry and visual perception.

## 1. Concentric Border Radii

When a rounded element sits inside a rounded container with uniform padding, the inner and outer arcs must share the same center point:

$$R_{\text{outer}} = R_{\text{inner}} + \text{padding}$$
$$R_{\text{inner}} = \max(0, R_{\text{outer}} - \text{padding})$$

- **Example:** A card with `border-radius: 16px` and `padding: 8px` requires an inner image or inset panel with `border-radius: 8px`.
- **Failure mode:** Giving both outer and inner containers `16px` creates a pinched diagonal gap at 45° that immediately reads as amateurish.

## 2. Optical Alignment

- **Directional triangles (play, carets):** Shift right by `1px–2px` inside circular or square buttons; the visual centroid of an equilateral triangle sits closer to its base than its bounding-box center.
- **Icon + label pairing:** Match icon stroke weight (`1.5px` at `16px` for 400–500 weight body text) and nudge icons by `±0.5px–1px` when cap-height differs from em-box center.
- **Button padding ratio:** Horizontal padding should be roughly `1.6x–2.2x` vertical padding (e.g., `8px 16px` or `10px 18px`). Equal padding (`12px 12px`) looks cramped horizontally on text buttons.

## 3. Hairline Borders & Layered Shadows

- **Border + shadow pairing:** Combine a crisp 1px semi-transparent border (`box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08)` in light mode) with a multi-stop shadow stack:
  - Ambient contact: `0 1px 2px rgba(0, 0, 0, 0.05)`
  - Mid elevation: `0 4px 12px rgba(0, 0, 0, 0.06)`
  - High popover/modal: `0 16px 40px -8px rgba(0, 0, 0, 0.14)`
- **Dark mode top-edge highlight:** Shadows disappear on dark backgrounds. Use a subtle `inset 0 1px 0 rgba(255, 255, 255, 0.06)` highlight and a `1px` translucent border (`rgba(255, 255, 255, 0.08)`) to separate elevated surfaces.

## 4. Dark-Mode Surface Elevation Ladder

Avoid pure `#000000` canvas paired with pure `#ffffff` text (causes halation on OLED screens). Step surfaces upward in perceived lightness:
- **Canvas (L0):** `#0b0d10` / `oklch(0.15 0.008 260)`
- **Raised Card (L1):** `#12161c` / `oklch(0.19 0.009 260)`
- **Popover / Floating (L2):** `#1a2028` / `oklch(0.24 0.010 260)`
- **Interactive Hover / Subtle Fill:** `#232a35` / `oklch(0.29 0.011 260)`

## 5. Tabular Numerals & Numeric Stability

Always apply `font-variant-numeric: tabular-nums` (`tabular-nums` in Tailwind) to:
- Data table numeric columns, prices, percentages, and deltas
- Timers, countdowns, progress percentages, and live KPI counters
- Pagination counts and badge counters

Proportional digits jitter horizontally every time `1` swaps with `8`.

## 6. Typography Measure, Tracking & Rhythm

- **Readable prose measure:** Keep long-form copy between `45ch` and `75ch` (sweet spot `60–68ch`). Lines past `75ch` cause eye-tracking fatigue on line return.
- **Display tracking:** Tighten letter-spacing on headings `>= 28px` (`-0.02em` to `-0.035em`) and tighten line-height (`1.05–1.2`).
- **Spacing rhythm:** Stick to a 4px base grid (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`). Arbitrary off-grid values (`13px`, `17px`, `23px`) break vertical and horizontal cadence.
- **Wrapping:** Use `text-wrap: balance` on headings and short callouts; `text-wrap: pretty` on body paragraphs to prevent orphan words.
