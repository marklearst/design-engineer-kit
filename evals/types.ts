export type EvalCategory =
  | "motion-physics"
  | "optical-craft"
  | "anti-slop"
  | "a11y-contrast"
  | "interaction-specs";

export type EvalToolName =
  | "audit_motion_physics"
  | "audit_color_and_contrast"
  | "audit_visual_craft"
  | "recommend_interaction_spec";

export interface EvalCase {
  id: string;
  category: EvalCategory;
  title: string;
  description: string;
  tool: EvalToolName;
  input: Record<string, unknown>;
  expect: {
    passed?: boolean;
    mustContainRules?: string[];
    mustNotContainRules?: string[];
    minScore?: number;
    maxScore?: number;
    springClassification?: string;
    wcagRange?: { min: number; max: number };
    apcaAbsRange?: { min: number; max: number };
    apcaPolarity?: "dark-on-light" | "light-on-dark" | "neutral";
    specRequiredStates?: string[];
    specRequiredKeys?: string[];
    specMaxEnterMs?: number;
    specRequiresFasterExit?: boolean;
  };
}

export interface EvalCaseResult {
  id: string;
  category: EvalCategory;
  title: string;
  passed: boolean;
  durationMs: number;
  failures: string[];
}

export interface CategoryScorecard {
  category: EvalCategory;
  passed: number;
  total: number;
  passRate: number;
  avgDurationMs: number;
}

export interface EvalReport {
  suite: string;
  version: string;
  mode: "deterministic" | "deterministic+llm-judge";
  totalCases: number;
  passedCases: number;
  failedCases: number;
  passRate: number;
  threshold: number;
  ok: boolean;
  categories: CategoryScorecard[];
  results: EvalCaseResult[];
  llmJudgeNote?: string;
}
