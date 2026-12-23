import { filterEntries, getEntryById, searchCatalog, validateRegistry, type Catalog, type EntryKind } from "./catalog.ts";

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
  version: "1.0.0"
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

function toolText(payload: unknown, isError = false) {
  return {
    content: [{ type: "text", text: typeof payload === "string" ? payload : JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : {})
  };
}

export function createSuccess(id: string | number | null, result: unknown): JsonRpcResponse {
  return { jsonrpc: "2.0", id, result };
}

export function createError(id: string | number | null, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

export function handleRequest(catalog: Catalog, req: JsonRpcRequest): JsonRpcResponse | null {
  if (req.id === undefined) return null;
  if (req.method === "initialize") {
    return createSuccess(req.id, {
      protocolVersion: "2024-11-05",
      serverInfo: SERVER_INFO,
      capabilities: { tools: {}, resources: {} }
    });
  }
  if (req.method === "ping") return createSuccess(req.id, {});
  if (req.method === "tools/list") return createSuccess(req.id, { tools: TOOL_DEFINITIONS });

  if (req.method === "resources/list") {
    const resources = [
      ...catalog.agents.map((a) => ({
        uri: `dek://agents/${a.id}`,
        name: a.name,
        description: a.description,
        mimeType: "text/markdown"
      })),
      ...catalog.skills.map((s) => ({
        uri: `dek://skills/${s.id}`,
        name: s.name,
        description: s.description,
        mimeType: "text/markdown"
      }))
    ];
    return createSuccess(req.id, { resources });
  }

  if (req.method === "resources/read") {
    const uri = String(req.params?.uri ?? "");
    const agentMatch = /^dek:\/\/agents\/([^/]+)$/.exec(uri);
    if (agentMatch) {
      const entry = getEntryById(catalog.agents, agentMatch[1]);
      if (!entry) return createError(req.id, -32602, `Unknown agent resource: ${uri}`);
      return createSuccess(req.id, { contents: [{ uri, mimeType: "text/markdown", text: entry.body }] });
    }
    const skillMatch = /^dek:\/\/skills\/([^/]+)$/.exec(uri);
    if (skillMatch) {
      const entry = getEntryById(catalog.skills, skillMatch[1]);
      if (!entry) return createError(req.id, -32602, `Unknown skill resource: ${uri}`);
      return createSuccess(req.id, { contents: [{ uri, mimeType: "text/markdown", text: entry.body }] });
    }
    return createError(req.id, -32602, `Invalid resource URI: ${uri}`);
  }

  if (req.method === "tools/call") {
    const name = String(req.params?.name ?? "");
    const args = (req.params?.arguments ?? {}) as Record<string, unknown>;

    if (name === "list_agents") {
      const rows = filterEntries(catalog.agents, {
        category: typeof args.category === "string" ? args.category : undefined,
        tag: typeof args.tag === "string" ? args.tag : undefined
      }).map(({ id, name: n, category, tags, description, path: p }) => ({ id, name: n, category, tags, description, path: p }));
      return createSuccess(req.id, toolText({ count: rows.length, agents: rows }));
    }

    if (name === "get_agent") {
      const entry = getEntryById(catalog.agents, String(args.id ?? ""));
      if (!entry) return createSuccess(req.id, toolText(`Agent not found: ${String(args.id ?? "")}`, true));
      return createSuccess(req.id, toolText(entry));
    }

    if (name === "list_skills") {
      const rows = filterEntries(catalog.skills, {
        category: typeof args.category === "string" ? args.category : undefined,
        tag: typeof args.tag === "string" ? args.tag : undefined
      }).map(({ id, name: n, category, tags, description, path: p }) => ({ id, name: n, category, tags, description, path: p }));
      return createSuccess(req.id, toolText({ count: rows.length, skills: rows }));
    }

    if (name === "get_skill") {
      const entry = getEntryById(catalog.skills, String(args.id ?? ""));
      if (!entry) return createSuccess(req.id, toolText(`Skill not found: ${String(args.id ?? "")}`, true));
      return createSuccess(req.id, toolText(entry));
    }

    if (name === "search_toolkit") {
      const query = String(args.query ?? "").trim();
      if (!query) return createSuccess(req.id, toolText("Missing required query parameter.", true));
      const kind = args.kind === "agent" || args.kind === "skill" ? (args.kind as EntryKind) : undefined;
      const limit = typeof args.limit === "number" ? args.limit : 10;
      const hits = searchCatalog(catalog, query, { kind, limit }).map(({ entry, score }) => ({
        id: entry.id,
        kind: entry.kind,
        category: entry.category,
        description: entry.description,
        path: entry.path,
        score
      }));
      return createSuccess(req.id, toolText({ query, count: hits.length, hits }));
    }

    if (name === "validate_registry") {
      const report = validateRegistry(catalog.rootDir);
      return createSuccess(req.id, toolText(report, !report.ok));
    }

    return createError(req.id, -32602, `Unknown tool: ${name}`);
  }

  return createError(req.id, -32601, `Unknown method: ${req.method}`);
}

export interface FramedMessage {
  payload: string;
  framing: "content-length" | "ndjson";
}

export function extractFrames(input: string): { frames: FramedMessage[]; rest: string } {
  const frames: FramedMessage[] = [];
  let rest = input;

  while (rest.length > 0) {
    if (rest.startsWith("Content-Length:")) {
      const headerEnd = rest.indexOf("\r\n\r\n");
      if (headerEnd === -1) break;
      const header = rest.slice(0, headerEnd);
      const match = /Content-Length:\s*(\d+)/i.exec(header);
      if (!match) {
        rest = rest.slice(headerEnd + 4);
        continue;
      }
      const len = Number(match[1]);
      const bodyStart = headerEnd + 4;
      const remainingBuf = Buffer.from(rest.slice(bodyStart), "utf8");
      if (remainingBuf.length < len) break;
      const payload = remainingBuf.subarray(0, len).toString("utf8");
      rest = remainingBuf.subarray(len).toString("utf8");
      frames.push({ payload, framing: "content-length" });
    } else {
      const nl = rest.indexOf("\n");
      if (nl === -1) break;
      const line = rest.slice(0, nl).trim();
      rest = rest.slice(nl + 1);
      if (line) frames.push({ payload: line, framing: "ndjson" });
    }
  }

  return { frames, rest };
}

export function encodeFrame(response: JsonRpcResponse, framing: "content-length" | "ndjson"): string {
  const json = JSON.stringify(response);
  if (framing === "content-length") {
    return `Content-Length: ${Buffer.byteLength(json, "utf8")}\r\n\r\n${json}`;
  }
  return json + "\n";
}
