# Design Engineer Kit MCP Server

Zero-dependency TypeScript Model Context Protocol (MCP) server exposing all 10 specialist agents and 30 skills over stdio JSON-RPC 2.0.

## Requirements
- Node.js >= 22.6.0 (native TypeScript execution, no build step required).

## Tools
- `list_agents` — List specialist agents (optional `category`, `tag`).
- `get_agent` — Return full markdown prompt and metadata for an agent by `id`.
- `list_skills` — List skills (optional `category`, `tag`).
- `get_skill` — Return full `SKILL.md` content for a skill by `id`.
- `search_toolkit` — Weighted keyword search across all agents and skills.
- `validate_registry` — Verify `catalog/registry.json` matches `agents/` and `skills/` on disk.

## Resources
- `resources/list` returns all 40 `dek://agents/<id>` and `dek://skills/<id>` markdown resources.
- `resources/read` returns the raw markdown body for any resource URI.

## CLI Modes
```bash
node mcp-server/src/cli.ts --check
node mcp-server/src/cli.ts --check --json
node mcp-server/src/cli.ts --list
node mcp-server/src/cli.ts --search "spring physics"
```
