---
name: reduced-motion-parity
description: Preserve spatial clarity and instant feedback when prefers-reduced-motion: reduce is active.
category: motion-and-interaction
tags: [reduced-motion, a11y, css, motion]
---

# Reduced-Motion Parity

## When to use
Use on every animated component, page transition, scroll effect, and canvas micro-artifact.

## Rules
1. Never leave users with broken state or hidden elements when disabling animations—ensure final `opacity: 1` and target transforms apply immediately.
2. Replace large translations, parallax, zooms, and spring bounces with instant switches or gentle <= 120ms opacity crossfades.
3. Disable auto-playing decorative loops (oscillating compare sliders, marquee tickers) under reduced motion.
4. Check `window.matchMedia("(prefers-reduced-motion: reduce)")` in JS spring engines and jump directly to target values.

## Verification
- Toggle macOS Reduce Motion or Chrome DevTools Emulate CSS media feature `prefers-reduced-motion: reduce` and walk every flow.

## CSS Guard
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```