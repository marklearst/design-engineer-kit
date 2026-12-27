# Design Engineer Kit MCP Server (v2.0.0)

Zero-dependency TypeScript Model Context Protocol (MCP) server exposing all 10 specialist agents, 30 skills, 5 canonical craft references, 4 workflow prompts, and 5 real-time Design Engineering analyzer/spec tools over stdio JSON-RPC 2.0.

## Requirements
- Node.js >= 22.6.0 (native TypeScript execution, no build step or runtime dependencies required).

## Tools (11)

### Catalog & Registry (6)
- `list_agents` — List specialist agents (optional `category`, `tag`).
- `get_agent` — Return full markdown prompt and metadata for an agent by `id`.
- `list_skills` — List skills (optional `category`, `tag`).
- `get_skill` — Return full `SKILL.md` content for a skill by `id`.
- `search_toolkit` — Weighted keyword search across all agents and skills.
- `validate_registry` — Verify `catalog/registry.json` matches `agents/` and `skills/` on disk.

### Design Engineering Analyzers & Specs (5)
- `audit_motion_physics` — Checks duration ceilings (<= 200ms micro, <= 350ms overlay, <= 500ms hard cap), compositor-only properties, spring damping ratio math ($\zeta$, $\omega_0$, settling time), linear spatial easing, interruptibility, and `prefers-reduced-motion`.
- `audit_color_and_contrast` — Computes WCAG 2.1/2.2 relative luminance contrast ratio AND APCA-W3 (`Lc`) perceptual contrast for hex, `rgb()`, `rgba()`, and `oklch()` inputs, including alpha compositing and dark-mode surface elevation separation.
- `audit_visual_craft` — Static analyzer for JSX/TSX/CSS/HTML checking concentric border-radius nesting ($R_{\text{outer}} = R_{\text{inner}} + \text{padding}$), 4px/8px spacing rhythm, WCAG 2.2 + 44px touch targets, 45–75ch prose measure, `tabular-nums`, and anti-slop UI heuristics.
- `recommend_interaction_spec` — Returns state machines, exact spring/easing curves (enter/exit asymmetry, `transform-origin`), keyboard/focus contracts, reduced-motion fallbacks, and edge cases for 9 patterns (`drawer`, `popover`, `toast`, `command-palette`, `dialog`, `tabs`, `optimistic-button`, `inline-edit`, `drag-reorder`).
- `get_reference` — Reads any canonical reference guide from `references/` by `slug` or lists all available guides.

## Resources (46)
- `dek://agents/<id>` — 10 specialist agent markdown prompts.
- `dek://skills/<id>` — 30 focused skill guides.
- `design-engineer://references/<slug>` — 5 canonical craft & architecture reference guides.
- `design-engineer://evals/summary` — Deterministic eval scorecard JSON.

`resources/list` returns all 46 resources above, and `resources/read` returns the raw markdown body (or JSON scorecard) for any resource URI.

## Prompts (4)
- `critique-ui` — Visual craft, optical geometry, anti-slop, and contrast review workflow.
- `motion-spec` — Interaction state machine and spring calibration workflow.
- `anti-slop-refactor` — Targeted component refactor stripping AI-slop tells.
- `a11y-audit` — WCAG 2.2 AA, APCA `Lc`, touch-target, and focus-contract audit workflow.

## CLI Modes
```bash
node mcp-server/src/cli.ts --check
node mcp-server/src/cli.ts --check --json
node mcp-server/src/cli.ts --list
node mcp-server/src/cli.ts --search "spring physics"
```
