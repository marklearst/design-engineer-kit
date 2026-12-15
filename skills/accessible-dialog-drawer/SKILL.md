---
name: accessible-dialog-drawer
description: Build modal dialogs and drawers with native top-layer semantics, focus return, scroll lock, and Escape handling.
category: components-and-react
tags: [dialog, drawer, focus-trap, a11y, aria]
---

# Accessible Dialog & Drawer

## When to use
Use when implementing modals, confirmation dialogs, command sheets, or mobile drawers.

## Rules
1. Prefer native `<dialog>` with `showModal()` (or inert background siblings) so assistive tech and Tab order stay inside the modal.
2. Label every dialog with `aria-labelledby` pointing to its visible title and optional `aria-describedby` for body copy.
3. Close on `Escape` (unless a nested popover or IME composition is active) and on backdrop click when non-destructive.
4. Restore focus to the exact trigger element that opened the dialog upon close.
5. Prevent background scroll without causing a horizontal layout jump when the scrollbar disappears (`scrollbar-gutter: stable` or measured padding compensation).

## Verification
- Open via keyboard Enter, Tab past the last control to verify wrap, press Escape, confirm focus lands back on the trigger.

## Focus Return Guard
If the original trigger unmounted while the dialog was open (e.g., deleting the row that opened the modal), pass an explicit `finalFocusRef` fallback so focus never drops to `document.body`.