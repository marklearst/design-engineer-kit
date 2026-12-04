---
name: type-scale-rhythm
description: Define restrained typographic scales with paired line-height, tracking, and tabular numerals.
category: tokens-and-systems
tags: [typography, fluid-type, line-height, tokens]
---

# Type Scale Rhythm

## When to use
Use when building or cleaning up a typography token scale across marketing pages and dense product UI.

## Rules
1. Cap active type roles to 7–8 named steps (`display`, `h1`, `h2`, `h3`, `body`, `body-sm`, `caption`, `mono`).
2. Pair every font-size token with its own `line-height` and `letter-spacing`: tighten tracking (-0.02em to -0.03em) on display headings, keep body at 0em and 1.5–1.6 line-height.
3. Apply `font-variant-numeric: tabular-nums` to metrics, timestamps, tables, and live counters so digits do not jitter horizontally.
4. Use `text-wrap: balance` on headings and `text-wrap: pretty` on body paragraphs.

## Verification
- Resize browser font-size preference to 200%; ensure zero clipped lines or overlapping labels.

## Fluid Scale Reference
- `display`: `clamp(2.25rem, 1.8rem + 2vw, 3.5rem)`, line-height `1.06`, tracking `-0.03em`
- `h1`: `clamp(1.75rem, 1.45rem + 1.2vw, 2.5rem)`, line-height `1.14`, tracking `-0.02em`
- `body`: `1rem`, line-height `1.55`, tracking `0em`