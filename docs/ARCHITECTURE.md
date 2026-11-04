# Architecture

Design Engineer Kit ships three layers: authored content, catalog metadata, and a local MCP server that exposes the content to coding agents.

## Content

- `agents/` holds 10 specialist review agents, one markdown file per agent.
- `skills/` holds 30 skills, one `SKILL.md` per directory, across five categories.

Both use the same frontmatter keys: `name`, `description`, `category`, and `tags`.

