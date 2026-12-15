---
name: roving-tabindex-keyboard
description: Implement WAI-ARIA APG roving tabindex for toolbars, tabs, radio groups, and segmented controls.
category: accessibility-and-craft
tags: [keyboard, roving-tabindex, aria, apg]
---

# Roving Tabindex Keyboard

## When to use
Use for composite widgets where Tab should enter once and Arrow keys move inside (Tabs, Toolbar, RadioGroup, Menu, SegmentedControl).

## Rules
1. Exactly one item in the group has `tabIndex={0}`; all other items have `tabIndex={-1}`.
2. Arrow keys (Left/Right for horizontal, Up/Down for vertical) move focus, wrap cleanly at ends, and skip disabled items.
3. Support `Home` and `End` to jump to the first and last enabled items.
4. Preserve the last active item's `tabIndex={0}` when the user Tabs out and back in.

## Verification
- Tab into the group, verify a single Tab stop exits the group, and test Arrow/Home/End with disabled middle items.

## State Transition
- Initial mount: active item `tabIndex=0`, all siblings `tabIndex=-1`.
- `ArrowRight`: find next non-disabled index (wrapping modulo length), update `tabIndex=0`, call `.focus()`.
- `Tab`: browser leaves the composite widget cleanly in one stop.