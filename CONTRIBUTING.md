# Authoring Guidelines

## Writing style
- Write like a senior engineer leaving a direct PR comment.
- State exact thresholds (milliseconds, contrast ratios, pixel targets, CSS rules) instead of vague advice.
- Show a short before/after snippet when a rule is easy to misread.
- Skip filler intros, buzzwords, and motivational wrap-ups.

## Agents (`agents/<id>.md`)
Every agent file starts with YAML frontmatter containing `name`, `description`, `category`, and `tags`.
Include:
1. Role and scope boundaries.
2. Concrete review checklist.
3. Severity rubric (Blocker, High, Polish).
4. Expected output format.

## Skills (`skills/<slug>/SKILL.md`)
Every skill file starts with YAML frontmatter containing `name`, `description`, `category`, and `tags`.
Keep each skill focused on one repeatable engineering job with rules, examples, and a verification checklist.

## Validation
Run `npm run check` and `npm test` before committing any catalog or manifest change.

## Detailed guides

- [Authoring specialist agents](docs/AUTHORING_AGENTS.md)
- [Authoring skills](docs/AUTHORING_SKILLS.md)
- [Architecture](docs/ARCHITECTURE.md)
