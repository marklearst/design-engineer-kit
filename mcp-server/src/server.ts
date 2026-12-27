import fs from "node:fs";
import path from "node:path";
import { filterEntries, getEntryById, searchCatalog, validateRegistry, type Catalog, type EntryKind } from "./catalog.ts";
import { auditColorAndContrast, type ContrastContext } from "./analyzers/color.ts";
import { auditMotionPhysics, type MotionContext } from "./analyzers/motion.ts";
import { auditVisualCraft } from "./analyzers/visual-craft.ts";
import { AVAILABLE_PATTERNS, recommendInteractionSpec } from "./analyzers/interaction-specs.ts";
import { getReferenceBySlug, loadReferences } from "./references.ts";
import { buildPromptResult, PROMPT_DEFINITIONS } from "./prompts.ts";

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
  version: "2.0.0"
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
  },
  {
    name: "audit_motion_physics",
    description:
      "Audit CSS/JS/Framer Motion animation snippets for duration ceilings, compositor-only properties, spring damping ratio (zeta), interruptibility, and prefers-reduced-motion.",
    inputSchema: {
      type: "object",
      required: ["code"],
      properties: {
        code: { type: "string", description: "CSS, JS, or Framer Motion animation snippet." },
        context: {
          type: "string",
          enum: ["micro-interaction", "overlay", "layout-morph", "general"],
          description: "Interaction class for duration ceiling enforcement."
        },
        spring: {
          type: "object",
          properties: {
            stiffness: { type: "number" },
            damping: { type: "number" },
            mass: { type: "number" }
          }
        }
      }
    }
  },
  {
    name: "audit_color_and_contrast",
    description:
      "Compute WCAG 2.1/2.2 relative luminance contrast ratio AND APCA-W3 (Lc) perceptual contrast for hex, rgb/rgba, or oklch inputs, including dark-mode surface elevation separation.",
    inputSchema: {
      type: "object",
      required: ["foreground", "background"],
      properties: {
        foreground: { type: "string", description: "Foreground color in hex, rgb/rgba, or oklch format." },
        background: { type: "string", description: "Background color in hex, rgb/rgba, or oklch format." },
        context: {
          type: "string",
          enum: ["body", "large-text", "ui-control", "surface-elevation"],
          description: "Usage context for WCAG and APCA threshold checks."
        },
        surfaceBase: {
          type: "string",
          description: "Optional lower-elevation base surface color to verify dark/light surface separation."
        }
      }
    }
  },
  {
    name: "audit_visual_craft",
    description:
      "Static analyzer for JSX/TSX/CSS/HTML checking concentric border-radius nesting, spacing rhythm, touch-target sizing, typography measure, tabular numerals, and anti-slop UI heuristics.",
    inputSchema: {
      type: "object",
      required: ["code"],
      properties: {
        code: { type: "string", description: "JSX, TSX, CSS, or HTML component snippet." },
        geometry: {
          type: "object",
          description: "Optional explicit nested container geometry for concentric radius math.",
          properties: {
            outerRadiusPx: { type: "number" },
            innerRadiusPx: { type: "number" },
            paddingPx: { type: "number" }
          }
        }
      }
    }
  },
  {
    name: "recommend_interaction_spec",
    description:
      "Return an Emil-grade interaction specification (state machine, spring/easing curves, enter/exit asymmetry, transform-origin, keyboard/focus contract, reduced-motion fallback, and edge cases) for a UI pattern.",
    inputSchema: {
      type: "object",
      required: ["pattern"],
      properties: {
        pattern: {
          type: "string",
          enum: AVAILABLE_PATTERNS,
          description: "Target UI interaction pattern."
        }
      }
    }
  },
  {
    name: "get_reference",
    description: "Read a canonical Design Engineering reference guide from references/ by slug, or omit slug to list available guides.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Reference slug (e.g. motion-choreography, optical-craft, anti-slop-heuristics, a11y-and-contrast, mcp-and-evals-architecture)." }
      }
    }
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

function readEvalSummary(rootDir: string): string {
  const reportPath = path.join(rootDir, "evals", "latest-report.json");
  if (fs.existsSync(reportPath)) {
    return fs.readFileSync(reportPath, "utf8");
  }
  return JSON.stringify(
    {
      status: "not-yet-run",
      hint: "Run 'npm run eval' to execute the deterministic Design Engineering eval suite and generate evals/latest-report.json.",
      categories: [
        "motion-physics",
        "optical-craft",
        "anti-slop",
        "a11y-contrast",
        "interaction-specs"
      ]
    },
    null,
    2
  );
}

export function handleRequest(catalog: Catalog, req: JsonRpcRequest): JsonRpcResponse | null {
  if (req.id === undefined) return null;

  if (req.method === "initialize") {
    return createSuccess(req.id, {
      protocolVersion: "2024-11-05",
      serverInfo: SERVER_INFO,
      capabilities: { tools: {}, resources: {}, prompts: {} }
    });
  }

  if (req.method === "ping") return createSuccess(req.id, {});
  if (req.method === "tools/list") return createSuccess(req.id, { tools: TOOL_DEFINITIONS });
  if (req.method === "prompts/list") return createSuccess(req.id, { prompts: PROMPT_DEFINITIONS });

  if (req.method === "prompts/get") {
    const name = String(req.params?.name ?? "");
    const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
    const prompt = buildPromptResult(name, args);
    if (!prompt) return createError(req.id, -32602, `Unknown prompt: ${name}`);
    return createSuccess(req.id, prompt);
  }

  if (req.method === "resources/list") {
    const refs = loadReferences(catalog.rootDir);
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
      })),
      ...refs.map((r) => ({
        uri: `design-engineer://references/${r.slug}`,
        name: r.title,
        description: r.summary,
        mimeType: "text/markdown"
      })),
      {
        uri: "design-engineer://evals/summary",
        name: "Design Engineering Eval Summary",
        description: "Deterministic eval scorecard across motion physics, optical craft, anti-slop, contrast/a11y, and interaction specs.",
        mimeType: "application/json"
      }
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
    const refMatch = /^design-engineer:\/\/references\/([^/]+)$/.exec(uri);
    if (refMatch) {
      const doc = getReferenceBySlug(catalog.rootDir, refMatch[1]);
      if (!doc) return createError(req.id, -32602, `Unknown reference resource: ${uri}`);
      return createSuccess(req.id, { contents: [{ uri, mimeType: "text/markdown", text: doc.body }] });
    }
    if (uri === "design-engineer://evals/summary") {
      return createSuccess(req.id, {
        contents: [{ uri, mimeType: "application/json", text: readEvalSummary(catalog.rootDir) }]
      });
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

    if (name === "audit_motion_physics") {
      const code = typeof args.code === "string" ? args.code : "";
      if (!code.trim() && !args.spring) {
        return createSuccess(req.id, toolText("Provide either 'code' or 'spring' parameters.", true));
      }
      const context =
        args.context === "micro-interaction" ||
        args.context === "overlay" ||
        args.context === "layout-morph" ||
        args.context === "general"
          ? (args.context as MotionContext)
          : "general";
      const springArg =
        args.spring && typeof args.spring === "object"
          ? (args.spring as { stiffness: number; damping: number; mass?: number })
          : undefined;
      const result = auditMotionPhysics({ code, context, spring: springArg });
      return createSuccess(req.id, toolText(result));
    }

    if (name === "audit_color_and_contrast") {
      const foreground = typeof args.foreground === "string" ? args.foreground : "";
      const background = typeof args.background === "string" ? args.background : "";
      if (!foreground || !background) {
        return createSuccess(req.id, toolText("Missing required 'foreground' and 'background' color strings.", true));
      }
      const context =
        args.context === "body" ||
        args.context === "large-text" ||
        args.context === "ui-control" ||
        args.context === "surface-elevation"
          ? (args.context as ContrastContext)
          : "body";
      const surfaceBase = typeof args.surfaceBase === "string" ? args.surfaceBase : undefined;
      try {
        const result = auditColorAndContrast({ foreground, background, context, surfaceBase });
        return createSuccess(req.id, toolText(result));
      } catch (err) {
        return createSuccess(req.id, toolText(err instanceof Error ? err.message : String(err), true));
      }
    }

    if (name === "audit_visual_craft") {
      const code = typeof args.code === "string" ? args.code : "";
      if (!code.trim() && !args.geometry) {
        return createSuccess(req.id, toolText("Provide 'code' (and/or 'geometry') to audit.", true));
      }
      const geometry =
        args.geometry && typeof args.geometry === "object"
          ? (args.geometry as { outerRadiusPx: number; innerRadiusPx: number; paddingPx: number })
          : undefined;
      const result = auditVisualCraft({ code, geometry });
      return createSuccess(req.id, toolText(result));
    }

    if (name === "recommend_interaction_spec") {
      const pattern = typeof args.pattern === "string" ? args.pattern : "";
      const res = recommendInteractionSpec(pattern);
      return createSuccess(req.id, toolText(res, !res.found));
    }

    if (name === "get_reference") {
      const slug = typeof args.slug === "string" ? args.slug.trim() : "";
      if (!slug) {
        const refs = loadReferences(catalog.rootDir).map(({ slug: s, title, category, summary, path: p }) => ({
          slug: s,
          title,
          category,
          summary,
          uri: `design-engineer://references/${s}`,
          path: p
        }));
        return createSuccess(req.id, toolText({ count: refs.length, references: refs }));
      }
      const doc = getReferenceBySlug(catalog.rootDir, slug);
      if (!doc) {
        const available = loadReferences(catalog.rootDir).map((r) => r.slug);
        return createSuccess(req.id, toolText({ error: `Reference not found: ${slug}`, available }, true));
      }
      return createSuccess(req.id, toolText(doc));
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
