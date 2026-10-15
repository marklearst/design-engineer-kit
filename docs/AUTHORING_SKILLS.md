# Authoring Skills

Skills live in `skills/<skill-id>/SKILL.md`. Each skill covers one repeatable Design Engineering job and is grouped into one of five categories.

## Categories

| Category | Directory examples |
| --- | --- |
| `tokens-and-systems` | `dtcg-token-layering`, `multi-brand-theming` |
| `components-and-react` | `compound-component-api`, `dense-data-table-ux` |
| `motion-and-interaction` | `spring-physics-calibration`, `reduced-motion-parity` |
| `accessibility-and-craft` | `wcag-contrast-audit`, `anti-ai-slop-ui-pass` |
| `tooling-perf-and-ai-ui` | `inp-responsiveness-audit`, `storybook-interaction-tests` |

Each category has its own test suite (`test/skills-<category>.test.mjs`), and `npm run test:skills` runs all five.

## Frontmatter

```yaml
---
name: dtcg-token-layering
description: Structure W3C DTCG tokens across primitive, semantic, and component layers without leaking raw values.
category: tokens-and-systems
tags: [dtcg, tokens, architecture, aliases]
---
```

- `name` equals the directory slug.
- `description` is 40 to 200 characters and matches the registry `summary`.
- `category` is one of the five categories above.
- `tags` lists at least three unique tags.

## Required sections

1. One H1 title.
2. `## When to use` explaining the trigger for reaching for the skill.
3. `## Rules` with at least three numbered or bulleted rules.
4. `## Verification` with at least one concrete check.

Most skills add a supplemental section after Verification, such as a preset table, a CSS pattern, or a paired agent. Every skill needs at least one concrete example: a fenced code block, a table, or a supplemental reference section.

## Cross-references

When a skill pairs with a specialist agent, link it as `agents/<agent-id>.md` under `## Paired Agent`. The agent tests confirm every referenced file exists.

## Registering a new skill

- Add the skill record to `catalog/registry.json`.
- Add `./skills/<skill-id>` to `skills` in `.claude-plugin/plugin.json`.
- Update `skillCount` in `.claude-plugin/marketplace.json` and the README index if totals change.

Then run `npm run check` and `npm run test:skills`.
