import { performance } from "node:perf_hooks";
import type { Catalog } from "../../mcp-server/src/catalog.ts";
import { handleRequest } from "../../mcp-server/src/server.ts";
import type { CategoryScorecard, EvalCase, EvalCaseResult, EvalCategory, EvalReport } from "../types.ts";

const CATEGORY_ORDER: EvalCategory[] = [
  "motion-physics",
  "optical-craft",
  "anti-slop",
  "a11y-contrast",
  "interaction-specs"
];

interface ToolPayload {
  passed?: boolean;
  score?: number;
  found?: boolean;
  findings?: Array<{ rule: string }>;
  metrics?: { spring?: { classification?: string } | null };
  wcag?: { contrastRatio?: number };
  apca?: { absLc?: number; polarity?: string };
  spec?: {
    states?: string[];
    motion?: { enter?: { durationMs?: number }; exit?: { durationMs?: number } };
    keyboardAndFocus?: { keys?: Record<string, string> };
  };
}

export function gradeCase(catalog: Catalog, evalCase: EvalCase, requestId: number): EvalCaseResult {
  const start = performance.now();
  const failures: string[] = [];

  const rpcRes = handleRequest(catalog, {
    jsonrpc: "2.0",
    id: requestId,
    method: "tools/call",
    params: {
      name: evalCase.tool,
      arguments: evalCase.input
    }
  });

  if (!rpcRes || rpcRes.error) {
    return {
      id: evalCase.id,
      category: evalCase.category,
      title: evalCase.title,
      passed: false,
      durationMs: Number((performance.now() - start).toFixed(2)),
      failures: [`MCP RPC error: ${rpcRes?.error?.message ?? "null response"}`]
    };
  }

  const resultObj = rpcRes.result as { content?: Array<{ text?: string }>; isError?: boolean };
  const rawText = resultObj?.content?.[0]?.text ?? "";
  let payload: ToolPayload;
  try {
    payload = JSON.parse(rawText) as ToolPayload;
  } catch {
    return {
      id: evalCase.id,
      category: evalCase.category,
      title: evalCase.title,
      passed: false,
      durationMs: Number((performance.now() - start).toFixed(2)),
      failures: [`Tool returned non-JSON payload: ${rawText.slice(0, 120)}`]
    };
  }

  const exp = evalCase.expect;
  const rules = new Set((payload.findings ?? []).map((f) => f.rule));

  if (exp.passed !== undefined) {
    const actualPassed = evalCase.tool === "recommend_interaction_spec" ? Boolean(payload.found) : Boolean(payload.passed);
    if (actualPassed !== exp.passed) {
      failures.push(`Expected passed=${exp.passed}, got ${actualPassed}`);
    }
  }

  if (exp.mustContainRules) {
    for (const r of exp.mustContainRules) {
      if (!rules.has(r)) {
        failures.push(`Expected finding rule "${r}", got [${Array.from(rules).join(", ")}]`);
      }
    }
  }

  if (exp.mustNotContainRules) {
    for (const r of exp.mustNotContainRules) {
      if (rules.has(r)) {
        failures.push(`Did not expect finding rule "${r}", but it was reported`);
      }
    }
  }

  if (exp.minScore !== undefined && typeof payload.score === "number" && payload.score < exp.minScore) {
    failures.push(`Expected score >= ${exp.minScore}, got ${payload.score}`);
  }

  if (exp.maxScore !== undefined && typeof payload.score === "number" && payload.score > exp.maxScore) {
    failures.push(`Expected score <= ${exp.maxScore}, got ${payload.score}`);
  }

  if (exp.springClassification !== undefined) {
    const actual = payload.metrics?.spring?.classification;
    if (actual !== exp.springClassification) {
      failures.push(`Expected spring classification "${exp.springClassification}", got "${actual ?? "null"}"`);
    }
  }

  if (exp.wcagRange) {
    const cr = payload.wcag?.contrastRatio;
    if (typeof cr !== "number" || cr < exp.wcagRange.min || cr > exp.wcagRange.max) {
      failures.push(`Expected WCAG CR in [${exp.wcagRange.min}, ${exp.wcagRange.max}], got ${cr}`);
    }
  }

  if (exp.apcaAbsRange) {
    const absLc = payload.apca?.absLc;
    if (typeof absLc !== "number" || absLc < exp.apcaAbsRange.min || absLc > exp.apcaAbsRange.max) {
      failures.push(`Expected APCA |Lc| in [${exp.apcaAbsRange.min}, ${exp.apcaAbsRange.max}], got ${absLc}`);
    }
  }

  if (exp.apcaPolarity) {
    const pol = payload.apca?.polarity;
    if (pol !== exp.apcaPolarity) {
      failures.push(`Expected APCA polarity "${exp.apcaPolarity}", got "${pol}"`);
    }
  }

  if (exp.specRequiredStates) {
    const states = new Set(payload.spec?.states ?? []);
    for (const s of exp.specRequiredStates) {
      if (!states.has(s)) failures.push(`Spec missing required state "${s}"`);
    }
  }

  if (exp.specRequiredKeys) {
    const keys = Object.keys(payload.spec?.keyboardAndFocus?.keys ?? {});
    for (const k of exp.specRequiredKeys) {
      if (!keys.includes(k)) failures.push(`Spec missing required keyboard contract key "${k}"`);
    }
  }

  if (exp.specMaxEnterMs !== undefined) {
    const enterMs = payload.spec?.motion?.enter?.durationMs;
    if (typeof enterMs !== "number" || enterMs > exp.specMaxEnterMs) {
      failures.push(`Expected spec enter duration <= ${exp.specMaxEnterMs}ms, got ${enterMs}`);
    }
  }

  if (exp.specRequiresFasterExit) {
    const enterMs = payload.spec?.motion?.enter?.durationMs ?? 0;
    const exitMs = payload.spec?.motion?.exit?.durationMs ?? 0;
    if (!(exitMs > 0 && exitMs < enterMs)) {
      failures.push(`Expected spec exit (${exitMs}ms) to be faster than enter (${enterMs}ms)`);
    }
  }

  return {
    id: evalCase.id,
    category: evalCase.category,
    title: evalCase.title,
    passed: failures.length === 0,
    durationMs: Number((performance.now() - start).toFixed(2)),
    failures
  };
}

export function runDeterministicSuite(catalog: Catalog, cases: EvalCase[], threshold = 100): EvalReport {
  const results = cases.map((c, idx) => gradeCase(catalog, c, idx + 1));

  const categories: CategoryScorecard[] = CATEGORY_ORDER.map((cat) => {
    const catResults = results.filter((r) => r.category === cat);
    const passed = catResults.filter((r) => r.passed).length;
    const total = catResults.length;
    const avgDurationMs =
      total > 0
        ? Number((catResults.reduce((acc, r) => acc + r.durationMs, 0) / total).toFixed(2))
        : 0;
    return {
      category: cat,
      passed,
      total,
      passRate: total > 0 ? Number(((passed / total) * 100).toFixed(1)) : 100,
      avgDurationMs
    };
  });

  const totalCases = results.length;
  const passedCases = results.filter((r) => r.passed).length;
  const failedCases = totalCases - passedCases;
  const passRate = totalCases > 0 ? Number(((passedCases / totalCases) * 100).toFixed(1)) : 100;

  return {
    suite: "design-engineer-kit-evals",
    version: "2.0.0",
    mode: "deterministic",
    totalCases,
    passedCases,
    failedCases,
    passRate,
    threshold,
    ok: passRate >= threshold,
    categories,
    results
  };
}
