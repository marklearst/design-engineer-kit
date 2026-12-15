---
name: multi-brand-theming
description: Support multiple brands and color modes from one component codebase via semantic token overrides.
category: tokens-and-systems
tags: [theming, brands, css-variables, tokens]
---

# Multi-Brand Theming

## When to use
Use when one component library serves multiple products, white-label tenants, or light/dark/high-contrast modes.

## Rules
1. Components read strictly from semantic CSS custom properties; zero brand conditionals (`if (brand === "b")`) inside component JSX.
2. Scope brand and mode overrides with attributes (`[data-brand="acme"][data-theme="dark"]`) so nested preview sections can render side-by-side on the same page.
3. Keep structural metrics (focus ring width, minimum hit target 24px/44px, contrast floors) invariant across brands.
4. Ship each brand stylesheet as a small standalone CSS file (< 4 KB gzipped) loaded on demand.

## Verification
- Render two brands side-by-side in one page; confirm zero style leakage between subtrees.

## Attribute Scoping Pattern
```css
[data-theme="dark"] { color-scheme: dark; }
[data-theme="light"] { color-scheme: light; }
```
Setting `color-scheme` per subtree ensures native scrollbars and form controls match the scoped theme.