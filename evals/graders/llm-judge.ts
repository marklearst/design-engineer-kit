import fs from "node:fs";
import path from "node:path";

export interface JudgeResult {
  executed: boolean;
  provider: "openai" | "anthropic" | "offline";
  model: string | null;
  note: string;
  score?: {
    scores: Record<string, number>;
    overallScore: number;
    passed: boolean;
    summary: string;
  };
}

export function loadJudgeRubric(rootDir: string): Record<string, unknown> {
  const rubricPath = path.join(rootDir, "evals", "rubrics", "judge-rubric.json");
  return JSON.parse(fs.readFileSync(rubricPath, "utf8")) as Record<string, unknown>;
}

/**
 * Optional Tier-2 LLM-as-judge runner.
 * Activates only when EVAL_MODEL and OPENAI_API_KEY or ANTHROPIC_API_KEY are set.
 * Falls back cleanly to deterministic offline mode when no credentials are configured.
 */
export async function runOptionalLlmJudge(
  rootDir: string,
  samplePrompt: string,
  candidateResponse: string
): Promise<JudgeResult> {
  const model = process.env.EVAL_MODEL?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();

  if (!model || (!openaiKey && !anthropicKey)) {
    return {
      executed: false,
      provider: "offline",
      model: model ?? null,
      note: "LLM-as-judge skipped (set EVAL_MODEL + OPENAI_API_KEY or ANTHROPIC_API_KEY to enable live rubric grading)."
    };
  }

  const rubric = loadJudgeRubric(rootDir);
  const instruction = [
    "Grade the candidate Design Engineering response strictly against this JSON rubric.",
    "Return ONLY valid JSON matching rubric.outputSchema.",
    `Rubric: ${JSON.stringify(rubric)}`,
    `Prompt: ${samplePrompt}`,
    `Candidate Response: ${candidateResponse}`
  ].join("\n\n");

  if (openaiKey) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: instruction }]
      })
    });
    if (!res.ok) {
      return {
        executed: false,
        provider: "openai",
        model,
        note: `OpenAI judge request failed with HTTP ${res.status}; fell back to deterministic mode.`
      };
    }
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    const text = data.choices?.[0]?.message?.content ?? "{}";
    return {
      executed: true,
      provider: "openai",
      model,
      note: "Live OpenAI rubric grading completed.",
      score: JSON.parse(text)
    };
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": anthropicKey ?? "",
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model,
      max_tokens: 600,
      temperature: 0,
      messages: [{ role: "user", content: instruction }]
    })
  });
  if (!res.ok) {
    return {
      executed: false,
      provider: "anthropic",
      model,
      note: `Anthropic judge request failed with HTTP ${res.status}; fell back to deterministic mode.`
    };
  }
  const data = (await res.json()) as { content?: Array<{ text?: string }> };
  const text = data.content?.[0]?.text ?? "{}";
  return {
    executed: true,
    provider: "anthropic",
    model,
    note: "Live Anthropic rubric grading completed.",
    score: JSON.parse(text)
  };
}
