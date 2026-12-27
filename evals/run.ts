import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalog, resolveRepoRoot } from "../mcp-server/src/catalog.ts";
import { ALL_EVAL_CASES } from "./cases/index.ts";
import { runDeterministicSuite } from "./graders/deterministic.ts";
import { runOptionalLlmJudge } from "./graders/llm-judge.ts";
import type { EvalReport } from "./types.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = resolveRepoRoot(here);
const args = process.argv.slice(2);
const asJson = args.includes("--json");
const noWrite = args.includes("--no-write");

function formatTable(report: EvalReport): string {
  const lines: string[] = [];
  lines.push("Design Engineer Kit — Deterministic Eval Scorecard (v" + report.version + ")");
  lines.push("-------------------------------------------------------------------------");
  lines.push(
    "Category".padEnd(22) +
      "Passed".padStart(8) +
      "Total".padStart(8) +
      "Pass Rate".padStart(12) +
      "Avg Latency".padStart(14)
  );
  lines.push("-------------------------------------------------------------------------");
  for (const cat of report.categories) {
    lines.push(
      cat.category.padEnd(22) +
        String(cat.passed).padStart(8) +
        String(cat.total).padStart(8) +
        (`${cat.passRate.toFixed(1)}%`).padStart(12) +
        (`${cat.avgDurationMs.toFixed(2)}ms`).padStart(14)
    );
  }
  lines.push("-------------------------------------------------------------------------");
  lines.push(
    "TOTAL".padEnd(22) +
      String(report.passedCases).padStart(8) +
      String(report.totalCases).padStart(8) +
      (`${report.passRate.toFixed(1)}%`).padStart(12) +
      (`gate >= ${report.threshold}%`).padStart(14)
  );
  lines.push("");

  const failed = report.results.filter((r) => !r.passed);
  if (failed.length > 0) {
    lines.push("Failures:");
    for (const f of failed) {
      lines.push(`  ✗ [${f.id}] ${f.title}`);
      for (const reason of f.failures) {
        lines.push(`      - ${reason}`);
      }
    }
    lines.push("");
  }

  if (report.llmJudgeNote) {
    lines.push(`Tier-2 Judge: ${report.llmJudgeNote}`);
  }

  return lines.join("\n");
}

async function main() {
  const catalog = loadCatalog(rootDir);
  const report = runDeterministicSuite(catalog, ALL_EVAL_CASES, 100);

  const judge = await runOptionalLlmJudge(
    rootDir,
    "Critique a dark-mode drawer animating height over 650ms without reduced-motion.",
    "Replace height animation with transform: translate3d over 260ms cubic-bezier(0.32, 0.72, 0, 1) and add a 120ms opacity crossfade under prefers-reduced-motion."
  );
  if (judge.executed) {
    report.mode = "deterministic+llm-judge";
  }
  report.llmJudgeNote = judge.note;

  if (!noWrite) {
    const outPath = path.join(rootDir, "evals", "latest-report.json");
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n", "utf8");
  }

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatTable(report));
  }

  process.exit(report.ok ? 0 : 1);
}

main();
