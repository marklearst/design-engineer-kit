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
