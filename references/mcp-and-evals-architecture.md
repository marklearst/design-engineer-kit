---
title: MCP Server & Two-Tier Evals Architecture
slug: mcp-and-evals-architecture
category: tooling
summary: Architecture of the zero-dependency TypeScript MCP server, tool/resource/prompt contracts, and deterministic + LLM-judge eval harness.
---

# MCP Server & Two-Tier Evals Architecture

Design Engineer Kit ships as a zero-dependency Node 22+ TypeScript MCP server paired with a two-tier evaluation suite so design-engineering craft is enforceable by machines, not just vibes.

## 1. MCP Server Surface

The server speaks JSON-RPC 2.0 over stdio supporting both `Content-Length` framing and newline-delimited JSON (`ndjson`).

### Tools (11)
- **Catalog (6):** `list_agents`, `get_agent`, `list_skills`, `get_skill`, `search_toolkit`, `validate_registry`
- **Design Engineering Analyzers & Specs (5):**
  - `audit_motion_physics` — duration ceilings, compositor-only checks, spring damping ratio math ($\zeta$, $\omega_0$, settling time), `prefers-reduced-motion`, interruptibility.
  - `audit_color_and_contrast` — sRGB hex/rgb/OKLCH parser, alpha compositing, WCAG 2.1/2.2 contrast ratio, APCA-W3 `Lc` perceptual contrast, dark-mode surface elevation checks.
  - `audit_visual_craft` — concentric border-radius nesting, touch-target sizing, prose measure, tabular numerals, and anti-slop heuristics.
  - `recommend_interaction_spec` — state machines, spring/easing curves, keyboard/focus contracts, reduced-motion fallbacks, and edge cases for 9 core UI patterns.
  - `get_reference` — retrieves canonical guides from `references/` by slug or lists available guides.

### Resources
- `dek://agents/<id>` — all 10 specialist agent markdown prompts
- `dek://skills/<id>` — all 30 focused skill guides
- `design-engineer://references/<slug>` — canonical reference library
- `design-engineer://evals/summary` — live deterministic eval scorecard summary

### Prompts (4)
- `critique-ui` — end-to-end visual craft + contrast review workflow
- `motion-spec` — interaction state machine + spring calibration workflow
- `anti-slop-refactor` — targeted refactor stripping AI-slop tells
- `a11y-audit` — WCAG 2.2 + APCA + keyboard/focus verification workflow

## 2. Two-Tier Eval Harness

1. **Tier 1 — Deterministic Graders (`evals/graders/deterministic.ts`):**
   - Runs 20 realistic design-engineering cases across 5 categories directly against the analyzer engines and MCP protocol handlers.
   - Verifies precision and recall on planted craft bugs, APCA/WCAG math accuracy, spring damping classification, anti-slop detection, and interaction spec completeness.
   - Runs completely offline in < 100ms with a strict 100% pass gate in CI (`npm run eval`).

2. **Tier 2 — Structured LLM-as-Judge Rubrics (`evals/rubrics/judge-rubric.json`, `evals/graders/llm-judge.ts`):**
   - Scores open-ended UI critiques and component refactors from `0–3` across 5 dimensions: `craft_precision`, `motion_and_physics`, `accessibility_rigor`, `anti_slop_restraint`, and `actionability`.
   - Activates automatically when `EVAL_MODEL` and `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` are provided, and falls back cleanly to deterministic offline mode otherwise.
