---
name: inp-responsiveness-audit
description: Diagnose and eliminate slow Interaction to Next Paint (INP) handlers across clicks, typing, and filters.
category: tooling-perf-and-ai-ui
tags: [inp, performance, cwv, react-19]
---

# INP Responsiveness Audit

## When to use
Use when clicks, search inputs, or filter toggles feel sluggish (> 100ms) or fail Core Web Vitals INP (< 200ms).

## Rules
1. Break INP into three phases: **Input Delay**, **Processing Duration**, and **Presentation Delay**. Measure which phase dominates before optimizing.
2. Keep urgent visual feedback (updating the input value, toggling pressed state) synchronous; wrap heavy list filtering or chart recalculation in `React.startTransition`.
3. Yield to the main thread before non-urgent work using `scheduler.yield()` (with `setTimeout(0)` fallback) on large batch operations.
4. Eliminate forced synchronous layouts (reading `offsetHeight` right after mutating classes) inside click handlers.

## Verification
- Throttle CPU 4x in Chrome DevTools Performance panel and verify key interactions paint within 100ms.

## Long Animation Frames (LoAF)
Inspect `performance.getEntriesByType("long-animation-frame")` in staging to attribute > 50ms frames directly to script URLs, function names, and style/layout duration.