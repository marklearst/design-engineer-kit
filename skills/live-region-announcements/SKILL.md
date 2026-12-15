---
name: live-region-announcements
description: Announce async updates, filter counts, and validation errors cleanly without interrupting users.
category: accessibility-and-craft
tags: [aria-live, screen-readers, toasts, status]
---

# Live Region Announcements

## When to use
Use for toast notifications, search result counts, form save confirmations, and async validation errors.

## Rules
1. Mount the `aria-live` container in the DOM *before* injecting text; screen readers often ignore regions inserted simultaneously with their text.
2. Default to `role="status"` (`aria-live="polite"`) for routine updates and reserve `role="alert"` (`aria-live="assertive"`) strictly for urgent errors or session timeouts.
3. Debounce rapid count updates (250–400ms) while typing in a search filter so screen readers announce the settled total instead of every keystroke.
4. Keep announcements concise (<= 12 words) and avoid repeating icon labels or punctuation noise.

## Verification
- Test with VoiceOver (macOS) or NVDA and confirm each state change announces once, cleanly.

## Queue Rules
- Never put two `aria-live="assertive"` regions active at the same time; the second interrupts and truncates the first.
- Clear transient polite messages after 1500ms so re-triggering the identical string ("Copied") announces again.