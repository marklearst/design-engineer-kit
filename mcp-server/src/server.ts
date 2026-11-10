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

export function createSuccess(id: string | number | null, result: unknown): JsonRpcResponse {
  return { jsonrpc: "2.0", id, result };
}

export function createError(id: string | number | null, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

export function handleRequest(_catalog: Catalog, req: JsonRpcRequest): JsonRpcResponse | null {
  if (req.id === undefined) return null;
  return createError(req.id, -32601, `Method not implemented: ${req.method}`);
}
