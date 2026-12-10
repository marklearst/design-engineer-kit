---
name: tactile-hit-targets
description: Size and pad interactive controls so small visual icons remain effortless to tap and click.
category: motion-and-interaction
tags: [hit-targets, wcag-2.2, touch, micro-interactions]
---

# Tactile Hit Targets

## When to use
Use for icon buttons, close buttons, slider thumbs, checkboxes, and compact toolbar controls.

## Rules
1. Meet WCAG 2.2 SC 2.5.8 minimum 24x24 CSS px on desktop and 44x44 CSS px on coarse pointers (`@media (pointer: coarse)`).
2. When an icon looks best at 16–20px visually, expand its clickable area with an invisible `::after` pseudo-element rather than inflating visual padding.
3. Add subtle active press feedback (`transform: scale(0.97)` on buttons, 80ms) while keeping hit-box geometry unchanged so pointerup never misses.
4. Prevent adjacent destructive and safe buttons from sharing overlapping expanded hit boxes.

## Verification
- Inspect computed hit boxes in DevTools on both desktop and mobile emulation; confirm zero overlap between neighboring controls.

## Invisible Hit-Area Expansion
```css
.icon-btn {
  position: relative;
}
.icon-btn::after {
  content: "";
  position: absolute;
  inset: -8px;
}
```