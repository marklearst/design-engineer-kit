---
name: playwright-visual-a11y-ci
description: Automate WCAG 2.2 axe-core scans and deterministic light/dark visual snapshots in CI.
category: tooling-perf-and-ai-ui
tags: [playwright, axe-core, visual-regression, ci]
---

# Playwright Visual & A11y CI

## When to use
Use to guard component libraries and portfolios against silent accessibility regressions and CSS layout drift.

## Rules
1. Run `@axe-core/playwright` on every key route and interactive state (closed, open dialog, error state) in both light and dark themes.
2. Freeze animations (`animations: "disabled"`), wait for `document.fonts.ready`, and use fixed viewport sizes before taking visual snapshots to prevent flakes.
3. Fail CI on any serious or critical axe violation; require explicit tracked waivers with expiry dates for third-party exceptions.
4. Upload HTML diff artifacts on failure so reviewers inspect visual regressions in one click.

## Verification
- Introduce an intentional contrast or missing-label bug locally and confirm the CI test catches it cleanly.

## Axe Tag Preset
```ts
new AxeBuilder({ page })
  .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
  .analyze();
```