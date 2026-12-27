import type { EvalCase } from "../types.ts";

export const MOTION_PHYSICS_CASES: EvalCase[] = [
  {
    id: "motion-01-sluggish-layout-drawer",
    category: "motion-physics",
    title: "Flags sluggish layout-thrashing drawer without reduced-motion",
    description: "Drawer animates height/top over 650ms using transition: all with no prefers-reduced-motion fallback.",
    tool: "audit_motion_physics",
    input: {
      context: "overlay",
      code: `.drawer {
  transition: all 650ms ease;
  transition-property: height, top;
}`
    },
    expect: {
      passed: false,
      mustContainRules: [
        "duration-ceiling-hard",
        "compositor-only-properties",
        "no-transition-all",
        "prefers-reduced-motion"
      ],
      maxScore: 40
    }
  },
  {
    id: "motion-02-underdamped-bouncy-spring",
    category: "motion-physics",
    title: "Catches underdamped bouncy spring on utility popover",
    description: "stiffness: 400, damping: 12, mass: 1 yields zeta = 0.30 (excessive wobble).",
    tool: "audit_motion_physics",
    input: {
      context: "overlay",
      code: `const popoverSpring = { type: "spring", stiffness: 400, damping: 12, mass: 1 };
const reduced = useReducedMotion();`,
      spring: { stiffness: 400, damping: 12, mass: 1 }
    },
    expect: {
      passed: false,
      springClassification: "underdamped-bouncy",
      mustContainRules: ["spring-underdamped-bounce"],
      mustNotContainRules: ["prefers-reduced-motion"]
    }
  },
  {
    id: "motion-03-crisp-interruptible-spring",
    category: "motion-physics",
    title: "Passes crisp compositor-only spring with reduced-motion parity",
    description: "stiffness: 380, damping: 32, mass: 1 (zeta ~ 0.82), compositor transform/opacity, useReducedMotion.",
    tool: "audit_motion_physics",
    input: {
      context: "overlay",
      code: `const reduced = useReducedMotion();
const transition = reduced
  ? { duration: 0.12 }
  : { type: "spring", stiffness: 380, damping: 32, mass: 1 };
// Animates transform and opacity only`,
      spring: { stiffness: 380, damping: 32, mass: 1 }
    },
    expect: {
      passed: true,
      springClassification: "crisp-utility",
      mustNotContainRules: [
        "spring-underdamped-bounce",
        "spring-overdamped-sluggish",
        "compositor-only-properties",
        "prefers-reduced-motion"
      ],
      minScore: 95
    }
  },
  {
    id: "motion-04-micro-interaction-linear-lockout",
    category: "motion-physics",
    title: "Flags >200ms micro-interaction with linear spatial easing and input lockout",
    description: "Button hover transform takes 280ms linear and blocks input with pointer-events: none.",
    tool: "audit_motion_physics",
    input: {
      context: "micro-interaction",
      code: `.chip-button {
  transition: transform 280ms linear;
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  .chip-button { transition: opacity 100ms ease-out; }
}`
    },
    expect: {
      passed: false,
      mustContainRules: [
        "duration-ceiling-micro",
        "no-linear-spatial-easing",
        "interruptible-motion"
      ],
      mustNotContainRules: ["prefers-reduced-motion"]
    }
  }
];
