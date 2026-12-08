---
name: command-palette-ergonomics
description: Build zero-latency Cmd+K command palettes with fuzzy ranking, keyboard navigation, and accessible combobox roles.
category: components-and-react
tags: [cmd-k, combobox, keyboard, search]
---

# Command Palette Ergonomics

## When to use
Use when building global Cmd+K / Ctrl+K navigation, quick actions, or searchable pickers.

## Rules
1. Bind both `Meta+K` (macOS) and `Control+K` (Windows/Linux), calling `preventDefault()` so the browser search bar does not hijack it. Also render a visible button trigger with the shortcut hint.
2. Keep focus in the text input while moving highlight with Up/Down arrows using `aria-activedescendant` on the input and `role="listbox"` / `role="option"` on results.
3. Rank exact prefix matches above substring and fuzzy matches; reset active index to 0 whenever the query changes.
4. Support instant open (< 50ms) and clear empty-state guidance when zero commands match.

## Verification
- Navigate results with Up/Down/Home/End, execute with Enter, dismiss with Escape, and verify screen reader announces active option and result count.

## ARIA Wiring
- Input: `role="combobox"`, `aria-expanded="true"`, `aria-controls="cmd-list"`, `aria-activedescendant={activeOptionId}`.
- List: `id="cmd-list"`, `role="listbox"`.
- Row: `id={optionId}`, `role="option"`, `aria-selected={isActive}`.