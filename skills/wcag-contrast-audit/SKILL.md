---
name: wcag-contrast-audit
description: Audit text, icon, border, and focus-ring contrast pairs across light, dark, and hover/disabled states.
category: accessibility-and-craft
tags: [wcag-2.2, contrast, oklch, a11y]
---

# WCAG Contrast Audit

## When to use
Use before shipping color token updates, new themes, or muted/placeholder text styles.

## Rules
1. **Normal text (< 18pt / < 14pt bold):** >= 4.5:1 against its actual rendered background (including translucent glass or tinted callouts).
2. **Large text and UI components (inputs, icons, focus rings, toggles):** >= 3:1 against adjacent surface.
3. **Placeholder text is not exempt:** Keep input placeholders >= 4.5:1 or move essential hints into visible helper text outside the input.
4. Check composite translucent surfaces by alpha-blending foreground over the worst-case underlying surface before computing contrast.

## Verification
- Run automated contrast checks across all semantic token pairs in both light and dark modes.

## Paired Agent
Run alongside `agents/a11y-auditor.md` for full WCAG 2.2 AA compliance reviews.
