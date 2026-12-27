---
title: Anti-Slop UI Heuristics
slug: anti-slop-heuristics
category: craft
summary: Concrete tells of generic AI-generated interfaces and exact engineering replacements.
---

# Anti-Slop UI Heuristics

Generic AI-generated UI fails in predictable, mechanically detectable ways: decorative noise replaces hierarchy, contrast is sacrificed for "minimalism," and interactive states are skipped.

## 1. Competing Gradients & Gratuitous Neon Glows

- **Tell:** Purple-to-cyan `linear-gradient` headlines stacked over glowing `box-shadow: 0 0 32px rgba(139, 92, 246, 0.5)` cards and radial background blobs.
- **Fix:** Pick one semantic accent token for primary actions and active states. Build hierarchy with typography weight, tonal surface steps, and crisp 1px borders.

## 2. Emoji Bullets in Product Chrome

- **Tell:** Feature lists, headings, or empty states prefixed with `🚀`, `✨`, `🔥`, `💡`, `⚡`, or `🎯`.
- **Fix:** Use a consistent 16px stroke icon set (aligned to text cap-height) or clean typographic markers (`—`, monospaced index numbers `01`, `02`).

## 3. Nested Cards-in-Cards

- **Tell:** A bordered shadowed card containing inner bordered shadowed sub-cards containing bordered pill containers (3+ nested box boundaries).
- **Fix:** Reserve card borders for the primary grouping boundary. Separate internal sections with spacing (`16–24px`), subtle `1px` hairline dividers, or a single tonal inset surface.

## 4. Weak-Contrast Muted Text

- **Tell:** Secondary labels styled with `opacity: 0.4`, `text-gray-300` on white, or `#52525b` on `#09090b`.
- **Fix:** Define explicit semantic text tokens (`--text-primary`, `--text-secondary`, `--text-muted`) verified to at least WCAG AA `4.5:1` and APCA `|Lc| >= 60` for readable secondary copy.

## 5. Stripped Focus Indicators

- **Tell:** `outline: none` or `focus:outline-none` without a visible `:focus-visible` replacement.
- **Fix:** Never remove focus indicators globally. Pair `outline: none` with `:focus-visible { outline: 2px solid var(--accent-ring); outline-offset: 2px; }`.

## 6. Hover Bounce & `transition: all`

- **Tell:** Static info cards that `transform: scale(1.05)` on hover, or `transition: all 0.5s ease`.
- **Fix:** Non-interactive cards should not bounce on hover. Interactive buttons should use subtle surface/border transitions (`150ms`) and a crisp tactile press (`active: scale(0.97)`).

## 7. Equal-Weight 3-Column Icon-Circle Grids

- **Tell:** Three identical cards, each with a centered 48px tinted circle icon, a bold title, and two lines of filler copy.
- **Fix:** Vary visual weight to reflect real product hierarchy: lead with an interactive preview, live metric, or concrete artifact, and support it with concise scannable copy.
