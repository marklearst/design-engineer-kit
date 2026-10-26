---
name: anti-ai-slop-ui-pass
description: Strip generic AI-generated UI tells and tighten borders, surfaces, typography, and focus states.
category: accessibility-and-craft
tags: [craft, anti-ai-slop, visual-polish, ui]
---

# Anti-AI-Slop UI Pass

## When to use
Use before merging any new page, card layout, dashboard, or component demo.

## Rules
1. **Remove unprompted status dots:** Drop tiny glowing green dots next to "Available" or "Active" labels; use crisp typography or a purposeful icon from the product set.
2. **Remove thin left-accent-stripe callout boxes:** Use tonal surface contrast, clear heading weight, and spacing instead of 3px colored left borders.
3. **Remove redundant outlines:** On dark or tinted tonal surfaces, prefer subtle translucent shadow-ring hairlines over flat 1px opaque gray borders on every card.
4. **Cut gratuitous eyebrow pills:** Don't stamp uppercase pill badges above every section heading.
5. **Kill purple-blue SaaS gradients:** Stick to the product's actual semantic palette.

## Verification
- Audit the rendered screenshot at 100% and 50% zoom; every visual element must earn its pixels.

## Shadow-Ring & Focus Rules
- **Hairline ring:** `box-shadow: inset 0 0 0 1px oklch(1 0 0 / 0.08)` sits cleanly on dark surfaces without shifting layout box dimensions.
- **Single-stroke focus:** Use `outline: 2px solid var(--color-focus); outline-offset: 2px;` and remove competing `box-shadow` focus rings so keyboard focus never renders a double halo.
