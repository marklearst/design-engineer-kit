export type MotionContext = "micro-interaction" | "overlay" | "layout-morph" | "general";

export interface MotionAuditInput {
  code: string;
  context?: MotionContext;
  spring?: {
    stiffness: number;
    damping: number;
    mass?: number;
  };
}

export interface SpringMetrics {
  stiffness: number;
  damping: number;
  mass: number;
  dampingRatio: number; // zeta
  naturalFrequency: number; // omega0 (rad/s)
  estimatedSettlingMs: number;
  classification: "underdamped-bouncy" | "crisp-utility" | "critically-damped" | "overdamped-sluggish";
}

export interface MotionFinding {
  rule: string;
  severity: "error" | "warning" | "info";
  message: string;
  fix: string;
}

export interface MotionAuditResult {
  passed: boolean;
  score: number;
  context: MotionContext;
  metrics: {
    durationsMs: number[];
    maxDurationMs: number | null;
    layoutThrashingProperties: string[];
    usesTransitionAll: boolean;
    hasReducedMotionHandling: boolean;
    spring: SpringMetrics | null;
  };
  findings: MotionFinding[];
}

const LAYOUT_PROPERTIES = [
  "width",
  "height",
  "min-width",
  "max-width",
  "min-height",
  "max-height",
  "top",
  "left",
  "right",
  "bottom",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "border-width",
  "font-size",
  "line-height",
  "gap"
];

export function computeSpringMetrics(stiffness: number, damping: number, mass = 1): SpringMetrics {
  const safeMass = mass > 0 ? mass : 1;
  const safeStiffness = Math.max(1, stiffness);
  const safeDamping = Math.max(0.1, damping);
  const omega0 = Math.sqrt(safeStiffness / safeMass);
  const zeta = safeDamping / (2 * Math.sqrt(safeStiffness * safeMass));

  let settlingSec: number;
  if (zeta < 1) {
    settlingSec = 4 / (zeta * omega0);
  } else if (zeta === 1) {
    settlingSec = 4 / omega0;
  } else {
    const slowPole = omega0 * (zeta - Math.sqrt(zeta * zeta - 1));
    settlingSec = 4 / Math.max(0.001, slowPole);
  }

  let classification: SpringMetrics["classification"];
  if (zeta < 0.7) {
    classification = "underdamped-bouncy";
  } else if (zeta <= 0.98) {
    classification = "crisp-utility";
  } else if (zeta <= 1.15) {
    classification = "critically-damped";
  } else {
    classification = "overdamped-sluggish";
  }

  return {
    stiffness: safeStiffness,
    damping: safeDamping,
    mass: safeMass,
    dampingRatio: Number(zeta.toFixed(3)),
    naturalFrequency: Number(omega0.toFixed(2)),
    estimatedSettlingMs: Math.round(settlingSec * 1000),
    classification
  };
}

function extractDurationsMs(code: string): number[] {
  const found: number[] = [];

  // CSS durations: 150ms, 0.35s, .6s (avoid matching unrelated words like "0s" inside hex or identifiers)
  const cssRe = /(?:transition(?:-duration)?|animation(?:-duration)?|duration)[^;\n{}]*?\b(\d*\.\d+|\d+)(ms|s)\b/gi;
  let m: RegExpExecArray | null;
  while ((m = cssRe.exec(code)) !== null) {
    const val = Number.parseFloat(m[1]);
    const unit = m[2].toLowerCase();
    const ms = unit === "s" ? val * 1000 : val;
    if (!Number.isNaN(ms) && ms > 0) found.push(Math.round(ms));
  }

  // Tailwind duration-500 / duration-[650ms]
  const twRe = /\bduration-(?:\[(\d+)(ms|s)\]|(\d+))\b/g;
  while ((m = twRe.exec(code)) !== null) {
    if (m[1]) {
      const val = Number.parseFloat(m[1]);
      found.push(Math.round(m[2] === "s" ? val * 1000 : val));
    } else if (m[3]) {
      found.push(Number.parseInt(m[3], 10));
    }
  }

  // JS/Framer Motion: duration: 0.65 (seconds when <= 10, ms when > 10)
  const jsRe = /\bduration\s*:\s*(\d*\.\d+|\d+)\b/g;
  while ((m = jsRe.exec(code)) !== null) {
    const val = Number.parseFloat(m[1]);
    if (!Number.isNaN(val) && val > 0) {
      found.push(Math.round(val <= 10 ? val * 1000 : val));
    }
  }

  return Array.from(new Set(found));
}

function extractSpringFromCode(code: string): { stiffness: number; damping: number; mass: number } | null {
  const stiffMatch = /\bstiffness\s*:\s*(\d+(?:\.\d+)?)/.exec(code);
  const dampMatch = /\bdamping\s*:\s*(\d+(?:\.\d+)?)/.exec(code);
  if (!stiffMatch || !dampMatch) return null;
  const massMatch = /\bmass\s*:\s*(\d+(?:\.\d+)?)/.exec(code);
  return {
    stiffness: Number.parseFloat(stiffMatch[1]),
    damping: Number.parseFloat(dampMatch[1]),
    mass: massMatch ? Number.parseFloat(massMatch[1]) : 1
  };
}

function extractLayoutProperties(code: string): string[] {
  const hits = new Set<string>();
  const lower = code.toLowerCase();

  // Check transition / transition-property declarations
  const transitionLines = lower.match(/(?:transition(?:-property)?\s*:[^;\n}]+|@keyframes[\s\S]*?\}\s*\}|animate\s*=\s*\{\{[^}]+\}\})/g) ?? [];
  const scanTarget = transitionLines.length > 0 ? transitionLines.join("\n") : lower;

  for (const prop of LAYOUT_PROPERTIES) {
    const camel = prop.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    const re = new RegExp(`(?:^|[\\s,:{(])(?:${prop}|${camel})(?=[\\s,:;})]|$)`, "m");
    if (re.test(scanTarget)) {
      // Only flag when actually inside a transition, keyframes, or animate block
      if (transitionLines.length > 0) {
        hits.add(prop);
      }
    }
  }

  return Array.from(hits);
}

export function auditMotionPhysics(input: MotionAuditInput): MotionAuditResult {
  const code = input.code ?? "";
  const context: MotionContext = input.context ?? "general";
  const findings: MotionFinding[] = [];

  const durationsMs = extractDurationsMs(code);
  const maxDurationMs = durationsMs.length > 0 ? Math.max(...durationsMs) : null;
  const layoutProps = extractLayoutProperties(code);
  const usesTransitionAll = /\btransition\s*:\s*all\b|\btransition-all\b/i.test(code);
  const hasReducedMotionHandling =
    /prefers-reduced-motion|useReducedMotion|motion-reduce:|reducedMotion/i.test(code);

  const springInput = input.spring ?? extractSpringFromCode(code);
  const spring = springInput
    ? computeSpringMetrics(springInput.stiffness, springInput.damping, springInput.mass ?? 1)
    : null;

  // 1. Duration ceilings
  if (maxDurationMs !== null) {
    if (maxDurationMs > 500) {
      findings.push({
        rule: "duration-ceiling-hard",
        severity: "error",
        message: `Animation duration ${maxDurationMs}ms exceeds the 500ms hard ceiling for responsive UI.`,
        fix: "Keep micro-interactions <= 200ms and overlays/drawers <= 300–350ms with an ease-out curve (cubic-bezier(0.22, 1, 0.36, 1))."
      });
    } else if (context === "micro-interaction" && maxDurationMs > 200) {
      findings.push({
        rule: "duration-ceiling-micro",
        severity: "error",
        message: `Micro-interaction duration ${maxDurationMs}ms exceeds the 200ms ceiling.`,
        fix: "Tighten micro-interaction duration to 120–180ms so repeated presses/hovers feel immediate."
      });
    } else if (context === "overlay" && maxDurationMs > 350) {
      findings.push({
        rule: "duration-ceiling-overlay",
        severity: "error",
        message: `Overlay/drawer duration ${maxDurationMs}ms exceeds the 350ms ceiling.`,
        fix: "Use 220–300ms for overlay enters and 150–200ms (20–30% faster) for exits."
      });
    }
  }

  // 2. Compositor-only properties
  if (layoutProps.length > 0) {
    findings.push({
      rule: "compositor-only-properties",
      severity: "error",
      message: `Animates layout-thrashing properties: ${layoutProps.join(", ")}.`,
      fix: "Replace width/height/top/left/margin animations with compositor-only transform (translate3d/scale), opacity, or clip-path."
    });
  }

  if (usesTransitionAll) {
    findings.push({
      rule: "no-transition-all",
      severity: "warning",
      message: "Uses transition: all / transition-all, which unintentionally animates layout properties and theme switches.",
      fix: "Enumerate exact compositor properties, e.g. transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease-out."
    });
  }

  // 3. Spring physics damping ratio
  if (spring) {
    const idealDamping = Math.round(2 * 0.85 * Math.sqrt(spring.stiffness * spring.mass));
    if (spring.classification === "underdamped-bouncy") {
      findings.push({
        rule: "spring-underdamped-bounce",
        severity: "error",
        message: `Spring damping ratio zeta=${spring.dampingRatio} (< 0.70) is underdamped/bouncy (stiffness=${spring.stiffness}, damping=${spring.damping}, mass=${spring.mass}, settling ~${spring.estimatedSettlingMs}ms).`,
        fix: `Raise damping to ~${idealDamping} (targets crisp utility zeta=0.85) to eliminate distracting bounce.`
      });
    } else if (spring.classification === "overdamped-sluggish") {
      findings.push({
        rule: "spring-overdamped-sluggish",
        severity: "error",
        message: `Spring damping ratio zeta=${spring.dampingRatio} (> 1.15) is overdamped/sluggish (settling ~${spring.estimatedSettlingMs}ms).`,
        fix: `Lower damping to ~${idealDamping} or increase stiffness so zeta sits in 0.75–1.00.`
      });
    }
  }

  // 4. Linear easing on spatial transforms
  const hasSpatialMotion = /transform|translate|scale|rotate|drawer|slide|sheet|popover/i.test(code);
  const usesLinearEasing = /\blinear\b|ease\s*:\s*["']linear["']/i.test(code);
  if (hasSpatialMotion && usesLinearEasing) {
    findings.push({
      rule: "no-linear-spatial-easing",
      severity: "warning",
      message: "Uses linear easing on spatial movement, which looks mechanical and robotic.",
      fix: "Use a strong ease-out curve (cubic-bezier(0.22, 1, 0.36, 1)) or a calibrated spring (zeta 0.80–0.95)."
    });
  }

  // 5. Interruptibility anti-patterns
  if (/setTimeout\s*\([\s\S]{0,120}(?:isAnimating|animating|locked|setOpen)/i.test(code) || /pointer-events\s*:\s*none/i.test(code)) {
    findings.push({
      rule: "interruptible-motion",
      severity: "warning",
      message: "Detected potential animation lockout (setTimeout state lock or pointer-events: none during motion).",
      fix: "Keep transitions interruptible mid-flight; retarget from live position/velocity instead of blocking user input."
    });
  }

  // 6. prefers-reduced-motion handling
  const hasNonTrivialMotion =
    durationsMs.some((d) => d >= 150) || spring !== null || /@keyframes|animate\s*=|transition\s*:/i.test(code);
  if (hasNonTrivialMotion && !hasReducedMotionHandling) {
    findings.push({
      rule: "prefers-reduced-motion",
      severity: "error",
      message: "Missing prefers-reduced-motion / useReducedMotion handling for non-trivial motion.",
      fix: "Add @media (prefers-reduced-motion: reduce) or useReducedMotion() to replace spatial travel with an instant snap or 120ms opacity crossfade."
    });
  }

  const errorCount = findings.filter((f) => f.severity === "error").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  const score = Math.max(0, 100 - errorCount * 22 - warningCount * 10);

  return {
    passed: errorCount === 0,
    score,
    context,
    metrics: {
      durationsMs,
      maxDurationMs,
      layoutThrashingProperties: layoutProps,
      usesTransitionAll,
      hasReducedMotionHandling,
      spring
    },
    findings
  };
}
