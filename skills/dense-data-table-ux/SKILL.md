---
name: dense-data-table-ux
description: Design high-density product tables with sticky headers, tabular numerals, bulk triage, and predictable sorting.
category: components-and-react
tags: [tables, data-grid, keyboard, bulk-actions]
---

# Dense Data Table UX

## When to use
Use for review queues, audit logs, feature flag lists, billing tables, and analytics views.

## Rules
1. Right-align numeric columns and enforce `font-variant-numeric: tabular-nums`; left-align text and badges.
2. Keep headers sticky (`position: sticky; top: 0`) with a solid or backdrop-blurred surface and hairline bottom border so scrolling rows never bleed through.
3. Use a single floating bulk-action bar when >= 1 row is selected, showing exact selection count, primary batch actions, and a one-click Clear button.
4. Preserve sort and filter state in URL query params so views are shareable and survive refresh.

## Verification
- Test with 500+ rows, long 80-char cell strings, and narrow 1024px viewports; verify zero horizontal page overflow.

## Keyboard Triage Matrix
| Key | Action |
| --- | --- |
| `J` / `ArrowDown` | Move active row down |
| `K` / `ArrowUp` | Move active row up |
| `X` / `Space` | Toggle row selection |
| `Shift+Click` | Select contiguous range |
| `Enter` | Open active row detail drawer |
| `Escape` | Clear selection or close detail drawer |
