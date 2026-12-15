---
name: storybook-interaction-tests
description: Write deterministic Storybook play functions that verify keyboard, focus, and state contracts in CI.
category: tooling-perf-and-ai-ui
tags: [storybook, testing, play-functions, a11y]
---

# Storybook Interaction Tests

## When to use
Use on every interactive design system primitive so docs double as executable regression tests.

## Rules
1. Query elements by accessible role and name (`getByRole("button", { name: "Close" })`), never brittle CSS class selectors.
2. Exercise real user journeys with `userEvent.tab()`, `userEvent.keyboard("{ArrowDown}{Enter}")`, and `userEvent.click()`.
3. Assert both visual DOM state (`data-state`, `aria-expanded`) and focus placement (`expect(trigger).toHaveFocus()`).
4. Keep stories deterministic: mock system dates, random IDs, and network responses cleanly.

## Verification
- Run the Storybook test runner headless in CI and verify every interactive story executes with zero console warnings.

## Keyboard Assertion Pattern
```ts
await userEvent.tab();
await expect(trigger).toHaveFocus();
await userEvent.keyboard("{Enter}");
await expect(canvas.getByRole("dialog")).toBeVisible();
await userEvent.keyboard("{Escape}");
await expect(trigger).toHaveFocus();
```