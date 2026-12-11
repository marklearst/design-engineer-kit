---
name: optical-alignment-check
description: Fix geometric centering illusions on icons, buttons, play triangles, and display typography.
category: accessibility-and-craft
tags: [optical-alignment, icons, typography, craft]
---

# Optical Alignment Check

## When to use
Use during final visual polish of buttons, badges, navbars, and hero headings.

## Rules
1. **Asymmetric shapes inside circles:** Play triangles and chevrons look left-heavy when mathematically centered; nudge right by ~1–2px (or ~5% of container width).
2. **Icon + label buttons:** Give the icon side slightly tighter horizontal padding (e.g. `padding-inline-start: 12px; padding-inline-end: 16px`) so visual weight balances.
3. **Display headings beside body text:** Large glyphs carry built-in left side-bearing; apply a subtle negative `margin-inline-start: -0.04em` on 48px+ display titles so the stem aligns with the body column.
4. **Numeric badges:** Center digits vertically against cap-height, not full ascender/descender box height.

## Verification
- Draw a vertical guide down the left margin at 200% zoom and check glyph stems, not just CSS box edges.

## Quick Offset Reference
| Element | Typical Optical Adjustment |
| --- | --- |
| Play triangle inside circle | `translateX(+1.5px)` |
| 16px icon beside 14px uppercase label | `translateY(-0.5px)` |
| 56px+ display heading left edge | `margin-inline-start: -0.04em` |