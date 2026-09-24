# Authoring Specialist Agents

This guide covers how to add or revise a specialist agent in `agents/`. It complements the short checklist in `CONTRIBUTING.md` with the exact structure the agent tests enforce.

## File layout

Each agent is a single markdown file: `agents/<agent-id>.md`. The file name (without `.md`) is the agent id used by the registry, the plugin manifest, and the MCP `get_agent` tool.

