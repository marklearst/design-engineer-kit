import type { Catalog } from "./catalog.ts";

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
}

export const SERVER_INFO = {
  name: "design-engineer-kit",
  version: "0.4.0"
};

export const TOOL_DEFINITIONS = [
  {
    name: "list_agents",
    description: "List Design Engineer specialist agents, optionally filtered by category or tag.",
    inputSchema: { type: "object", properties: { category: { type: "string" }, tag: { type: "string" } } }
  },
  {
    name: "get_agent",
    description: "Return full prompt instructions and metadata for a specialist agent by id.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string" } } }
  },
  {
    name: "list_skills",
    description: "List Design Engineer skills, optionally filtered by category or tag.",
    inputSchema: { type: "object", properties: { category: { type: "string" }, tag: { type: "string" } } }
  },
  {
    name: "get_skill",
    description: "Return full SKILL.md rules, examples, and checklist for a skill by id.",
    inputSchema: { type: "object", required: ["id"], properties: { id: { type: "string" } } }
  },
  {
    name: "search_toolkit",
    description: "Search across all agents and skills by keyword.",
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        query: { type: "string" },
        kind: { type: "string", enum: ["agent", "skill"] },
        limit: { type: "number" }
      }
    }
  },
  {
    name: "validate_registry",
    description: "Validate catalog/registry.json against agents/ and skills/ files on disk.",
    inputSchema: { type: "object", properties: {} }
  }
];

export function createSuccess(id: string | number | null, result: unknown): JsonRpcResponse {
  return { jsonrpc: "2.0", id, result };
}

export function createError(id: string | number | null, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

export function handleRequest(_catalog: Catalog, req: JsonRpcRequest): JsonRpcResponse | null {
  if (req.id === undefined) return null;
  if (req.method === "initialize") {
    return createSuccess(req.id, {
      protocolVersion: "2024-11-05",
      serverInfo: SERVER_INFO,
      capabilities: { tools: {} }
    });
  }
  if (req.method === "ping") return createSuccess(req.id, {});
  if (req.method === "tools/list") return createSuccess(req.id, { tools: TOOL_DEFINITIONS });
  return createError(req.id, -32601, `Unknown method: ${req.method}`);
}
