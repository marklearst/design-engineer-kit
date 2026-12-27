# Design Engineering AI Evals Suite

A two-tier evaluation harness that tests Design Engineer Kit's MCP analyzers, mathematical invariants, and interaction specifications against realistic production UI regressions.

## Categories (20 Deterministic Cases)

1. **`motion-physics` (4 cases):** Duration ceilings (<= 200ms micro, <= 350ms overlay, <= 500ms hard cap), compositor-only properties, spring damping ratio classification ($\zeta$), linear spatial easing, interruptibility, and `prefers-reduced-motion`.
2. **`optical-craft` (4 cases):** Concentric border-radius math ($R_{\text{inner}} = R_{\text{outer}} - \text{padding}$), 4px/8px spacing rhythm, WCAG 2.2 touch targets, typography measure (45–75ch), and `tabular-nums`.
3. **`anti-slop` (4 cases):** Competing gradients/neon glows, emoji bullets, nested cards-in-cards, weak muted text, stripped `:focus-visible` outlines, and hover scale bounce.
4. **`a11y-contrast` (4 cases):** WCAG 2.1/2.2 relative luminance ratios, APCA-W3 `Lc` polarity-aware scores, OKLCH parsing, and dark-mode surface elevation separation.
5. **`interaction-specs` (4 cases):** State-machine completeness, enter/exit asymmetry, and keyboard/ARIA contracts across drawers, command palettes, optimistic buttons, and drag-reorder lists.

## Two-Tier Architecture

- **Tier 1 — Deterministic Graders (`evals/graders/deterministic.ts`):** Dispatches every case through the live MCP `handleRequest` JSON-RPC handler, verifying exact rule precision/recall and mathematical bounds. Runs completely offline in < 100ms with a strict **100% pass gate**.
- **Tier 2 — Structured LLM-as-Judge (`evals/rubrics/judge-rubric.json`, `evals/graders/llm-judge.ts`):** Scores open-ended UI critiques and refactors `0–3` across 5 weighted dimensions (`craft_precision`, `motion_and_physics`, `accessibility_rigor`, `anti_slop_restraint`, `actionability`). Automatically activates when `EVAL_MODEL` plus `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` are set, and falls back cleanly to offline deterministic mode otherwise.

## Running

```bash
# Run full deterministic eval suite, print scorecard, and write evals/latest-report.json
npm run eval

# Machine-readable JSON output (ideal for CI)
node evals/run.ts --json

# Run without rewriting evals/latest-report.json
node evals/run.ts --no-write

# Optional Tier-2 live LLM judge
EVAL_MODEL=gpt-4.1-mini OPENAI_API_KEY=... npm run eval
```

## Adding Cases

Add a new `EvalCase` entry to the relevant category file in `evals/cases/` and run `npm run eval`. Every new analyzer rule should ship with at least one failing regression case and one clean passing case to protect both recall and precision.
