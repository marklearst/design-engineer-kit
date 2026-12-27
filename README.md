# Design Engineer Kit

A practical marketplace of specialist agents, focused skills, canonical craft references, a two-tier AI evals suite, and a zero-dependency TypeScript MCP server for Design Engineers and Design Systems teams.

## Scope

Built around production frontend craft:
- **Design Tokens & Systems:** W3C DTCG three-layer architecture, semantic color roles, breaking-change diffs, and multi-brand theming.
- **Components & React 19:** Compound APIs, polymorphic slots, controlled/uncontrolled hooks, dialogs, command palettes, and dense tables.
- **Motion & Interaction:** Calibrated spring physics ($\zeta$ damping math), interruptible gestures, enter/exit asymmetry, reflow-free layout morphs, and reduced-motion parity.
- **Accessibility & Visual Craft:** WCAG 2.2 AA + APCA-W3 (`Lc`) perceptual contrast, concentric radii, roving tabindex, live regions, anti-AI-slop static analysis, optical alignment, and surface elevation.
- **AI Tooling & Evals:** 11-tool stdio MCP server with resources & prompts, plus a 20-case deterministic + optional LLM-as-judge eval harness.

## Layout

```
.claude-plugin/   Plugin and marketplace manifests
agents/           10 specialist review and architecture agents
skills/           30 focused skills (one SKILL.md per directory)
references/       5 canonical Design Engineering reference guides
evals/            20-case deterministic eval suite + structured LLM-judge rubrics
catalog/          Structured registry index and JSON schema
docs/             Authoring guides and architecture notes
mcp-server/       Zero-dependency stdio MCP server, analyzers, prompts, and tests
```

## MCP Server Highlights (v2.0.0)

- **11 Tools:** 6 catalog/registry tools + 5 real-time craft & physics analyzers (`audit_motion_physics`, `audit_color_and_contrast`, `audit_visual_craft`, `recommend_interaction_spec`, `get_reference`).
- **46 Resources:** All `dek://agents/<id>` and `dek://skills/<id>` entries, plus `design-engineer://references/<slug>` and `design-engineer://evals/summary`.
- **4 Prompts:** `critique-ui`, `motion-spec`, `anti-slop-refactor`, and `a11y-audit`.

See [`mcp-server/README.md`](mcp-server/README.md) for full tool, resource, and prompt contracts.

## Canonical References (`references/`)

- [`motion-choreography.md`](references/motion-choreography.md) — Spring physics math ($\zeta$, $\omega_0$), duration ceilings, enter/exit asymmetry, velocity handoff, compositor-only properties, and reduced-motion parity.
- [`optical-craft.md`](references/optical-craft.md) — Concentric radii ($R_{\text{outer}} = R_{\text{inner}} + \text{padding}$), optical alignment, hairline borders & layered shadows, tabular numerals, dark-mode tonal ladders, and 45–75ch prose measure.
- [`anti-slop-heuristics.md`](references/anti-slop-heuristics.md) — Concrete tells of generic AI UI and exact engineering replacements.
- [`a11y-and-contrast.md`](references/a11y-and-contrast.md) — WCAG 2.2 relative luminance, APCA-W3 `Lc` perceptual contrast targets, focus management, roving tabindex, touch targets, and live regions.
- [`mcp-and-evals-architecture.md`](references/mcp-and-evals-architecture.md) — MCP server surface and two-tier evaluation harness architecture.

## Specialist Agents (10)

| Agent | Category | Focus |
| --- | --- | --- |
| `token-architect` | systems | W3C DTCG 3-layer governance and breaking-change review |
| `component-api-reviewer` | components | React 19 compound APIs, refs, and data-attribute state |
| `a11y-auditor` | accessibility | WCAG 2.2 AA, WAI-ARIA APG keyboard contracts, and focus |
| `motion-choreographer` | motion | Spring physics, interruptibility, and reduced motion |
| `ui-craft-critic` | craft | Anti-AI-slop audit, concentric radii, and visual hierarchy |
| `css-architecture-lead` | systems | Cascade layers, container queries, and specificity hygiene |
| `perf-budget-guardian` | performance | Core Web Vitals, INP, CLS, and client bundle budgets |
| `design-to-code-bridge` | systems | Figma Variables and component parity with code |
| `codemod-migration-engineer` | tooling | AST codemods, SemVer deprecations, and migration guides |
| `storybook-docs-editor` | tooling | Stories, play-function interaction tests, and live a11y |

## Skills Catalog (30)

### Tokens & Systems (6)
- `dtcg-token-layering` — Primitive, semantic, and component W3C DTCG boundaries
- `semantic-color-roles` — Role-based OKLCH color naming with verified contrast pairs
- `concentric-border-radii` — Parallel nested container radii math
- `type-scale-rhythm` — Restrained type scales, tracking, and tabular numerals
- `token-breaking-change-diff` — SemVer impact classification for token PRs
- `multi-brand-theming` — Attribute-scoped brand and mode token overrides

### Components & React (6)
- `compound-component-api` — Scoped Context multi-part React 19 primitives
- `polymorphic-slot-pattern` — Clean prop, ref, and event merging via Slot/asChild
- `controlled-uncontrolled-state` — Dual controlled/uncontrolled stateful hooks
- `accessible-dialog-drawer` — Top-layer modals/drawers with focus return and scroll lock
- `command-palette-ergonomics` — Fast Cmd+K palettes with combobox ARIA semantics
- `dense-data-table-ux` — Sticky headers, tabular columns, and keyboard bulk triage

### Motion & Interaction (6)
- `spring-physics-calibration` — Interaction-weighted spring stiffness and damping
- `interruptible-gesture-motion` — 1:1 drag tracking, rubber-banding, and velocity projection
- `scroll-linked-edge-fades` — Overflow-aware mask fades and sticky blur hairlines
- `layout-morph-no-reflow` — Reflow-free container morphs on the compositor thread
- `reduced-motion-parity` — Functional instant/crossfade fallbacks under reduced motion
- `tactile-hit-targets` — WCAG 2.2 target sizing with invisible hit-area expansion

### Accessibility & Craft (6)
- `wcag-contrast-audit` — Text, icon, border, and translucent surface contrast checks
- `roving-tabindex-keyboard` — WAI-ARIA APG composite keyboard navigation
- `live-region-announcements` — Polite/assertive async status without screen-reader spam
- `anti-ai-slop-ui-pass` — Stripping generic template tells and double-stroke rings
- `optical-alignment-check` — Optical centering for icons, buttons, and display type
- `dark-light-surface-elevation` — Tonal step ladders, top highlights, and layered shadows

### Tooling, Perf & AI UI (6)
- `inp-responsiveness-audit` — Diagnosing input delay, processing, and paint stalls
- `ast-token-codemod` — Idempotent PostCSS/Acorn token and prop migrations
- `playwright-visual-a11y-ci` — Deterministic light/dark snapshots and axe-core gates
- `streaming-ai-interface-ux` — Scroll-respecting streams, AbortController, and stability
- `human-in-the-loop-review-ui` — Diff provenance, keyboard triage, and optimistic undo
- `storybook-interaction-tests` — Role-based play functions verifying focus and ARIA

## Quickstart

```bash
# Validate all 10 agents and 30 skills against catalog/registry.json
npm run check

# Run the MCP server, analyzer, and protocol test suites
npm test

# Run the 20-case deterministic Design Engineering AI eval suite
npm run eval

# Search the toolkit from the terminal
node mcp-server/src/cli.ts --search "wcag contrast"
```

## MCP Client Setup

Point Claude Code, Cursor, or any stdio MCP client at `mcp-server/src/cli.ts` (see `examples/mcp-config.json`). Requires Node.js >= 22.6 with zero external runtime dependencies.

## Verification

- `npm run check` validates 10 agents and 30 skills against `catalog/registry.json`.
- `npm test` runs the full `node:test` suite covering catalog indexing, search ranking, JSON-RPC framing, WCAG/APCA math, spring physics, visual craft analysis, interaction specs, MCP tools/resources/prompts, and CLI output.
- `npm run eval` enforces a strict 100% pass gate across all 20 deterministic eval cases in 5 categories (see `evals/README.md`).
- See `CHANGELOG.md` for v2.0.0 release details.
