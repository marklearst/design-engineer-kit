# Design Engineer Kit

A practical marketplace of specialist agents, focused skills, and a zero-dependency TypeScript MCP server for Design Engineers and Design Systems teams.

## Scope

Built around production frontend craft:
- **Design Tokens & Systems:** W3C DTCG three-layer architecture, semantic color roles, breaking-change diffs, and multi-brand theming.
- **Components & React 19:** Compound APIs, polymorphic slots, controlled/uncontrolled hooks, dialogs, command palettes, and dense tables.
- **Motion & Interaction:** Calibrated spring physics, interruptible gestures, scroll-linked edge fades, reflow-free layout morphs, and reduced-motion parity.
- **Accessibility & Visual Craft:** WCAG 2.2 AA audits, roving tabindex, live regions, anti-AI-slop reviews, optical alignment, and surface elevation.
- **Tooling, Perf & AI UI:** INP responsiveness, AST token codemods, Playwright visual/a11y CI, streaming AI UX, and Storybook interaction tests.

## Layout

```
.claude-plugin/   Plugin and marketplace manifests
agents/           10 specialist review and architecture agents
skills/           30 focused skills (one SKILL.md per directory)
catalog/          Structured registry index and JSON schema
docs/             Authoring guides and architecture notes
mcp-server/       Stdio MCP server and registry validator CLI
```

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

# Run the MCP server & catalog test suite
npm test

# Search the toolkit from the terminal
node mcp-server/src/cli.ts --search "wcag contrast"
```

## MCP Client Setup

Point Claude Code, Cursor, or any stdio MCP client at `mcp-server/src/cli.ts` (see `examples/mcp-config.json`). Requires Node.js >= 22.6 with zero external runtime dependencies.

## Verification

- `npm run check` validates 10 agents and 30 skills against `catalog/registry.json`.
- `npm test` runs the full `node:test` suite covering catalog indexing, search ranking, JSON-RPC framing, MCP tools/resources, and CLI output.
- See `CHANGELOG.md` for v1.0.0 release details.