# Authoring Specialist Agents

This guide covers how to add or revise a specialist agent in `agents/`. It complements the short checklist in `CONTRIBUTING.md` with the exact structure the agent tests enforce.

## File layout

Each agent is a single markdown file: `agents/<agent-id>.md`. The file name (without `.md`) is the agent id used by the registry, the plugin manifest, and the MCP `get_agent` tool.

## Frontmatter

Every agent starts with a YAML frontmatter block containing exactly these keys:

```yaml
---
name: token-architect
description: Reviews W3C DTCG token schemas, three-layer naming, alias chains, and breaking-change risk.
category: systems
tags: [dtcg, tokens, theming, semver, design-systems]
---
```

- `name` must equal the file slug and use kebab-case.
- `description` is one specific sentence, 40 to 200 characters. It becomes the registry `summary` and the MCP resource description.
- `category` is one of `systems`, `components`, `accessibility`, `motion`, `craft`, `performance`, or `tooling`.
- `tags` is a single-line list with at least three unique tags.

## Body structure

1. One H1 title with the human-readable agent name, for example `# Token Architect`.
2. A short role paragraph that states scope and what the agent refuses to do.
3. `## Core Rules` with at least three concrete rules. Include thresholds, units, or API names rather than general advice.
4. `## Review Checklist` with at least three numbered or bulleted checks a reviewer can run in order.
5. A closing specialist section, such as `## Output Format`, `## Spring Guardrails`, or `## Hard Budget Thresholds`. This section holds the agent's severity rubric, tables, or domain-specific limits.

## Registering a new agent

After the file is written, add it in three places:

- `catalog/registry.json`: add a record with `id`, `name`, `category`, `path`, `tags`, and `summary`. Keep `tags` and `summary` identical to the frontmatter.
- `.claude-plugin/plugin.json`: add `./agents/<agent-id>.md` to `agents`.
- `.claude-plugin/marketplace.json`: update `agentCount` if the total changes.

Then run:

```bash
npm run check
npm run test:agents
```

## Review bar

- Rules cite exact values (contrast ratios, milliseconds, pixel targets, spring constants).
- Checklists are ordered the way a reviewer would actually inspect a PR.
- No marketing language, filler introductions, or motivational closings.

## Specialist sections

Each agent ends with a specialist section, such as the output format, spring guardrails, or hard budget thresholds. The agent suite checks that every agent keeps its specialist section and that the section is not empty.
