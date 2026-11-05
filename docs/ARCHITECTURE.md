# Architecture

Design Engineer Kit ships three layers: authored content, catalog metadata, and a local MCP server that exposes the content to coding agents.

## Content

- `agents/` holds 10 specialist review agents, one markdown file per agent.
- `skills/` holds 30 skills, one `SKILL.md` per directory, across five categories.

Both use the same frontmatter keys: `name`, `description`, `category`, and `tags`.

## Catalog and manifests

- `catalog/registry.json` is the structured index. Each record stores `id`, `name`, `category`, `path`, `tags`, and `summary`.
- `catalog/schema.json` describes the registry shape.
- `.claude-plugin/plugin.json` lists agent files, skill directories, and the MCP server command.
- `.claude-plugin/marketplace.json` describes the marketplace entry and records `agentCount` and `skillCount`.

`npm run check` runs `mcp-server/src/cli.ts --check`, which compares the registry with the files on disk and exits non-zero on drift.

