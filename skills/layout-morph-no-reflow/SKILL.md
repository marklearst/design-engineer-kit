---
name: layout-morph-no-reflow
description: Morph expandable cards, tabs, and popovers smoothly without text re-wrapping or layout thrash.
category: motion-and-interaction
tags: [layout-animation, flip, clip-path, performance]
---

# Layout Morph Without Reflow

## When to use
Use for expandable cards, inline disclosures, segmented control pills, and dynamic tooltips.

## Rules
1. Never animate `width` or `height` directly on containers holding wrapping text; text reflows on every frame and causes jitter.
2. Measure start and end rects once, then animate `transform` (`translate` / `scale`) or `clip-path: inset(...)` on the compositor thread.
3. For accordions, animate a CSS grid row (`grid-template-rows: 0fr -> 1fr`) or clipped inner wrapper whose width stays fixed.
4. Crossfade inner content opacity slightly faster than the container morph so swapping copy never looks stretched.

## Verification
- Record a Chrome Performance trace; verify zero purple Layout events during the transition frames.

## FLIP Checklist
1. **First:** read `getBoundingClientRect()` before state update.
2. **Last:** commit state and read final rect in `useLayoutEffect`.
3. **Invert:** apply inverse `translate` / `scale` with `transform-origin: top left`.
4. **Play:** release to identity transform on the next frame.