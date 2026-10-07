---
name: concentric-border-radii
description: Compute nested container radii mathematically so inner and outer curves stay visually parallel.
category: tokens-and-systems
tags: [border-radius, geometry, tokens, css]
---

# Concentric Border Radii

## When to use
Use whenever a rounded card, modal, pill, or toolbar wraps another rounded child (buttons, inputs, thumbnails, callouts).

## Formula
`outerRadius = innerRadius + padding` (or `innerRadius = max(0px, outerRadius - padding)`).

## Rules
1. Never assign the same fixed radius token to both a card and its inset button or image; mismatched curves pinch at the diagonal.
2. Clamp computed inner radii to `0px` when padding exceeds outer radius.
3. For full pills (`9999px`), inner pills also use `9999px` while respecting symmetric inset padding.

## Verification
- Zoom to 200% on card corners and check that the gap between outer and inner arcs stays uniform around the 45-degree diagonal.

## CSS Custom Property Pattern
```css
.card {
  --card-pad: var(--space-3);
  --card-radius: var(--radius-lg);
  padding: var(--card-pad);
  border-radius: var(--card-radius);
}

.card-media {
  border-radius: max(0px, calc(var(--card-radius) - var(--card-pad)));
}
```
