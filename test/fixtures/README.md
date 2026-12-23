# Test fixtures

These markdown files exercise the frontmatter reader used by the agent suite and the MCP catalog parser.

| File | Purpose |
| --- | --- |
| `valid-agent.md` | Complete frontmatter with a quoted tag and a dotted tag such as `wcag-2.2`. |
| `missing-closing-fence.md` | Opens frontmatter but never closes it, so readers must not treat the body as metadata. |
| `no-frontmatter.md` | Plain markdown with no frontmatter block. |
| `empty-tags.md` | Frontmatter whose `tags` list is empty, which should parse as an empty array. |

The fixtures are intentionally small so a failing parser test points at one behavior.
