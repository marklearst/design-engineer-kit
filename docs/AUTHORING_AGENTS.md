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

