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

## MCP server

`mcp-server/src/` is zero-dependency TypeScript executed directly by Node.js 22.6 or newer.

- `catalog.ts` parses frontmatter, loads agents and skills from disk, filters by category or tag, runs weighted keyword search, and validates the registry.
- `server.ts` implements JSON-RPC 2.0 request handling and stdio framing. It accepts both `Content-Length` headers and newline-delimited JSON, and replies using the framing of the request.
- `cli.ts` starts the stdio server by default and provides `--check`, `--check --json`, `--list`, and `--search`.

### Protocol surface

| Method | Behavior |
| --- | --- |
| `initialize` | Returns protocol version `2024-11-05`, server info, and tool/resource capabilities |
| `ping` | Returns an empty result |
| `tools/list` | Lists the six tools |
| `tools/call` | Runs `list_agents`, `get_agent`, `list_skills`, `get_skill`, `search_toolkit`, or `validate_registry` |
| `resources/list` | Lists 40 `dek://agents/<id>` and `dek://skills/<id>` resources |
| `resources/read` | Returns the markdown body for one resource URI |

Errors follow JSON-RPC conventions: unknown methods return `-32601`, unknown tools or invalid resource URIs return `-32602`, and malformed JSON on stdio returns `-32700`. Missing tool arguments, such as an empty search query or an unknown entry id, return a normal tool result with `isError: true`.


## Error handling

Unknown JSON-RPC methods return -32601. Unknown tools and invalid resource URIs return -32602. Malformed JSON on stdio returns -32700. Tool-level problems, such as an empty search query or an unknown entry id, return a successful JSON-RPC response whose result sets isError to true.
