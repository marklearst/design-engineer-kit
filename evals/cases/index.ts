import type { EvalCase } from "../types.ts";
import { MOTION_PHYSICS_CASES } from "./motion-physics.ts";
import { OPTICAL_CRAFT_CASES } from "./optical-craft.ts";
import { ANTI_SLOP_CASES } from "./anti-slop.ts";
import { A11Y_CONTRAST_CASES } from "./a11y-contrast.ts";
import { INTERACTION_SPEC_CASES } from "./interaction-specs.ts";

export const ALL_EVAL_CASES: EvalCase[] = [
  ...MOTION_PHYSICS_CASES,
  ...OPTICAL_CRAFT_CASES,
  ...ANTI_SLOP_CASES,
  ...A11Y_CONTRAST_CASES,
  ...INTERACTION_SPEC_CASES
];
