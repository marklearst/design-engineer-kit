---
name: dark-light-surface-elevation
description: Build believable surface depth in light and dark themes using tonal steps, hairlines, and layered shadows.
category: accessibility-and-craft
tags: [elevation, surfaces, dark-mode, shadows]
---

# Dark & Light Surface Elevation

## When to use
Use when designing cards, popovers, dropdowns, sticky headers, and modals across both light and dark modes.

## Rules
1. **Light mode:** Separate planes with crisp borders plus soft multi-layer shadows (one tight contact shadow + one diffused ambient shadow).
2. **Dark mode:** Higher elevation gets slightly *lighter* in surface lightness (e.g. L 0.13 -> 0.17 -> 0.21 in OKLCH), paired with a subtle top-edge inner highlight (`inset 0 1px 0 oklch(1 0 0 / 0.06)`).
3. **Never invert light shadows blindly:** Heavy black shadows disappear on dark backgrounds and muddy nearby text.
4. Limit elevation tiers to 4 levels: `canvas`, `raised`, `overlay`, and `floating`.

## Verification
- Inspect a modal over a raised card over the page canvas in both themes; all three planes must read immediately without harsh outlines.

## Dark-Mode Tonal Ladder (OKLCH)
- `canvas`: L `0.13`
- `raised`: L `0.17` + `inset 0 1px 0 oklch(1 0 0 / 0.06)`
- `overlay`: L `0.21` + `inset 0 0 0 1px oklch(1 0 0 / 0.09)`
- `floating`: L `0.24` + ambient drop shadow