---
name: scroll-linked-edge-fades
description: Add scroll-ramped edge fades and sticky header blurs that appear only when content actually overflows.
category: motion-and-interaction
tags: [scroll, mask-image, sticky, css]
---

# Scroll-Linked Edge Fades

## When to use
Use on horizontal tab strips, scrollable code blocks, sticky top headers, and floating inspector panels.

## Rules
1. Never show a top or leading fade when scroll offset is 0; ramp opacity or mask stop smoothly over the first 16–32px of scroll.
2. Prefer CSS `mask-image: linear-gradient(...)` over opaque gradient overlay divs so fades work on any background color or pattern.
3. Use CSS scroll-driven animations (`animation-timeline: scroll()`) where supported, with a lightweight passive scroll/ResizeObserver fallback.
4. Keep sticky header backdrop-blur subtle (8–12px) and pair with a 1px translucent hairline that fades in once scrolled.

## Verification
- Verify zero fade appears when content fits without scrolling, and both fades behave properly on resize.

## Mask Pattern
```css
.scroll-strip {
  mask-image: linear-gradient(
    to right,
    transparent,
    black var(--fade-start, 0px),
    black calc(100% - var(--fade-end, 24px)),
    transparent
  );
}
```