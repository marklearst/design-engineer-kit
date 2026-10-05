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

