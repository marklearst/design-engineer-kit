---
name: semantic-color-roles
description: Name color tokens by UI role (surface, text, border, accent, status) with verified contrast pairs.
category: tokens-and-systems
tags: [color, oklch, contrast, dark-mode]
---

# Semantic Color Roles

## When to use
Use when defining or auditing color palettes for light mode, dark mode, or high-contrast themes.

## Rules
1. Separate colors into five role groups: `surface`, `text`, `border`, `accent`, and `status` (`danger`, `warning`, `success`).
2. Pair every `surface.*` token with explicit `text.primary` (>= 7:1 preferred, >= 4.5:1 required) and `text.muted` (>= 4.5:1).
3. Use perceptual OKLCH ramps so equal lightness steps look consistent across hues (blue vs. yellow).
4. Keep `border.subtle` translucent (e.g. `oklch(1 0 0 / 0.10)` on dark) so hairlines adapt across tonal surfaces.

## Verification
- Test every `text.*` against `surface.canvas`, `surface.raised`, and `surface.overlay`.
- Verify `accent.solid` + `accent.onSolid` meets >= 4.5:1 for button labels.

## Example OKLCH Dark-Mode Pairs
| Token | Value | Contrast vs Canvas |
| --- | --- | --- |
| `color.surface.canvas` | `oklch(0.14 0.005 260)` | base |
| `color.text.primary` | `oklch(0.95 0.004 260)` | ~16.1:1 |
| `color.text.muted` | `oklch(0.72 0.008 260)` | ~7.4:1 |