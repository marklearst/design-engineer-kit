export interface VisualCraftInput {
  code: string;
  geometry?: {
    outerRadiusPx: number;
    innerRadiusPx: number;
    paddingPx: number;
  };
}

export interface CraftFinding {
  rule: string;
  category: "geometry" | "typography" | "touch-target" | "anti-slop" | "a11y";
  severity: "error" | "warning" | "info";
  message: string;
  fix: string;
}

export interface VisualCraftAuditResult {
  passed: boolean;
  score: number;
  checks: {
    concentricRadiiChecked: boolean;
    touchTargetsChecked: boolean;
    typographyMeasureChecked: boolean;
    tabularNumsChecked: boolean;
    antiSlopChecked: boolean;
  };
  findings: CraftFinding[];
}

const TW_RADIUS_PX: Record<string, number> = {
  "rounded-none": 0,
  "rounded-sm": 2,
  "rounded": 4,
  "rounded-md": 6,
  "rounded-lg": 8,
  "rounded-xl": 12,
  "rounded-2xl": 16,
  "rounded-3xl": 24
};

const TW_SPACING_SCALE: Record<string, number> = {
  "0": 0,
  "0.5": 2,
  "1": 4,
  "1.5": 6,
  "2": 8,
  "2.5": 10,
  "3": 12,
  "3.5": 14,
  "4": 16,
  "5": 20,
  "6": 24,
  "7": 28,
  "8": 32,
  "9": 36,
  "10": 40,
  "11": 44,
  "12": 48
};

function parseTailwindRadius(token: string): number | null {
  if (token in TW_RADIUS_PX) return TW_RADIUS_PX[token];
  const arb = /^rounded-\[(\d+(?:\.\d+)?)px\]$/.exec(token);
  return arb ? Number.parseFloat(arb[1]) : null;
}

function parseTailwindSizePx(token: string): number | null {
  const arb = /^(?:w|h|size|p|px|py)-\[(\d+(?:\.\d+)?)px\]$/.exec(token);
  if (arb) return Number.parseFloat(arb[1]);
  const std = /^(?:w|h|size|p|px|py)-(\d+(?:\.\d+)?)$/.exec(token);
  if (std && std[1] in TW_SPACING_SCALE) return TW_SPACING_SCALE[std[1]];
  return null;
}

function extractNestedRadiusGeometry(code: string): { outerRadiusPx: number; innerRadiusPx: number; paddingPx: number } | null {
  // Pattern 1: CSS outer/inner classes with border-radius and padding
  const cssBlocks = Array.from(code.matchAll(/([.#][a-zA-Z0-9_-]+)[^{]*\{([^}]+)\}/g));
  if (cssBlocks.length >= 2) {
    let outerR: number | null = null;
    let outerPad: number | null = null;
    let innerR: number | null = null;
    for (const [, sel, body] of cssBlocks) {
      const rMatch = /border-radius\s*:\s*(\d+(?:\.\d+)?)px/i.exec(body);
      const pMatch = /padding\s*:\s*(\d+(?:\.\d+)?)px/i.exec(body);
      if (rMatch && pMatch && outerR === null) {
        outerR = Number.parseFloat(rMatch[1]);
        outerPad = Number.parseFloat(pMatch[1]);
      } else if (rMatch && outerR !== null && innerR === null && /inner|child|media|image|inset|content|panel|thumb/i.test(sel)) {
        innerR = Number.parseFloat(rMatch[1]);
      } else if (rMatch && outerR !== null && innerR === null) {
        innerR = Number.parseFloat(rMatch[1]);
      }
    }
    if (outerR !== null && outerPad !== null && innerR !== null) {
      return { outerRadiusPx: outerR, innerRadiusPx: innerR, paddingPx: outerPad };
    }
  }

  // Pattern 2: JSX/HTML Tailwind nested container/media className with rounded-* and p-*
  const classMatches = Array.from(
    code.matchAll(/<(div|section|article|aside|figure|img|video)[^>]*class(?:Name)?\s*=\s*["'`]([^"'`]+)["'`]/gi)
  );
  if (classMatches.length >= 2) {
    let outerR: number | null = null;
    let outerPad: number | null = null;
    let innerR: number | null = null;
    for (const [, , cls] of classMatches) {
      const tokens = cls.split(/\s+/);
      let r: number | null = null;
      let p: number | null = null;
      for (const tok of tokens) {
        if (r === null) r = parseTailwindRadius(tok);
        if (p === null && /^p-/.test(tok)) p = parseTailwindSizePx(tok);
      }
      if (outerR === null && r !== null && p !== null && p > 0) {
        outerR = r;
        outerPad = p;
      } else if (outerR !== null && innerR === null && r !== null) {
        innerR = r;
      }
    }
    if (outerR !== null && outerPad !== null && innerR !== null) {
      return { outerRadiusPx: outerR, innerRadiusPx: innerR, paddingPx: outerPad };
    }
  }

  return null;
}

export function auditVisualCraft(input: VisualCraftInput): VisualCraftAuditResult {
  const code = input.code ?? "";
  const findings: CraftFinding[] = [];

  // 1. Concentric border-radius nesting
  const geo = input.geometry ?? extractNestedRadiusGeometry(code);
  if (geo) {
    const expectedInner = Math.max(0, geo.outerRadiusPx - geo.paddingPx);
    const delta = Math.abs(geo.innerRadiusPx - expectedInner);
    if (delta > 2) {
      findings.push({
        rule: "concentric-border-radius",
        category: "geometry",
        severity: geo.innerRadiusPx >= geo.outerRadiusPx ? "error" : "warning",
        message: `Nested radii are not concentric: outer=${geo.outerRadiusPx}px, padding=${geo.paddingPx}px, inner=${geo.innerRadiusPx}px (expected inner=${expectedInner}px from R_inner = R_outer - padding).`,
        fix: `Set inner border-radius to ${expectedInner}px (or outer to ${geo.innerRadiusPx + geo.paddingPx}px) so corners share a single arc center.`
      });
    }
  }

  // 2. Off-grid spacing rhythm (arbitrary odd pixel values on padding/margin/gap)
  const offGridMatches = Array.from(
    code.matchAll(/(?:padding|margin|gap|top|left|right|bottom)\s*:\s*(\d+)px/gi)
  )
    .map((m) => Number.parseInt(m[1], 10))
    .filter((px) => px > 4 && px % 2 !== 0);
  if (offGridMatches.length > 0) {
    const uniq = Array.from(new Set(offGridMatches));
    findings.push({
      rule: "spacing-rhythm-grid",
      category: "geometry",
      severity: "warning",
      message: `Detected off-grid odd pixel spacing values: ${uniq.map((v) => `${v}px`).join(", ")}.`,
      fix: "Snap spacing tokens to a 4px/8px base rhythm (4, 8, 12, 16, 20, 24, 32px) for consistent visual cadence."
    });
  }

  // 3. Touch-target sizing on interactive controls
  const hasHitAreaExpansion = /::after|after:-inset|hit-area|pointer:\s*coarse/i.test(code);
  const interactiveTags = Array.from(
    code.matchAll(/<(?:button|a|input)[^>]*class(?:Name)?\s*=\s*["'`]([^"'`]+)["'`][^>]*>/gi)
  );
  for (const [, cls] of interactiveTags) {
    const tokens = cls.split(/\s+/);
    const sizes = tokens
      .filter((t) => /^(?:w|h|size)-/.test(t))
      .map(parseTailwindSizePx)
      .filter((v): v is number => v !== null);
    if (sizes.length > 0 && !hasHitAreaExpansion) {
      const minDim = Math.min(...sizes);
      if (minDim < 24) {
        findings.push({
          rule: "touch-target-wcag-min",
          category: "touch-target",
          severity: "error",
          message: `Interactive control dimension ${minDim}px is below the WCAG 2.2 AA 24px minimum target size.`,
          fix: "Increase control size to >= 44px on coarse pointers (or expand hit area via an invisible ::after pseudo-element)."
        });
      } else if (minDim < 44) {
        findings.push({
          rule: "touch-target-coarse-ergonomics",
          category: "touch-target",
          severity: "warning",
          message: `Interactive control dimension ${minDim}px is under the 44px coarse-pointer touch target recommendation.`,
          fix: "Use at least 44×44px (h-11 w-11) for touch targets or add an invisible hit-area expansion (after:-inset-2)."
        });
      }
    }
  }

  // CSS button/icon-button explicit small width/height
  const cssBtnRe = /(?:button|\.btn|\.icon-button)[^{]*\{([^}]+)\}/gi;
  let bm: RegExpExecArray | null;
  while ((bm = cssBtnRe.exec(code)) !== null) {
    if (hasHitAreaExpansion) continue;
    const body = bm[1];
    const dims = Array.from(body.matchAll(/(?:^|[;\s])(?:width|height)\s*:\s*(\d+)px/gi)).map((m) =>
      Number.parseInt(m[1], 10)
    );
    if (dims.length > 0) {
      const minDim = Math.min(...dims);
      if (minDim < 24) {
        findings.push({
          rule: "touch-target-wcag-min",
          category: "touch-target",
          severity: "error",
          message: `Button CSS dimension ${minDim}px violates WCAG 2.2 AA 24px minimum target size.`,
          fix: "Expand target to >= 44px on touch devices or add ::after { content: ''; position: absolute; inset: -10px; }."
        });
      } else if (minDim < 44) {
        findings.push({
          rule: "touch-target-coarse-ergonomics",
          category: "touch-target",
          severity: "warning",
          message: `Button CSS dimension ${minDim}px is under the 44px coarse-pointer target guideline.`,
          fix: "Provide >= 44×44px interactive hit area on coarse pointers."
        });
      }
    }
  }

  // 4. Typography measure (45–75ch)
  const chMatches = Array.from(code.matchAll(/max-w(?:idth)?(?:\s*:\s*|-)\[?(\d+)ch\]?/gi));
  for (const [, chStr] of chMatches) {
    const ch = Number.parseInt(chStr, 10);
    if (ch > 75) {
      findings.push({
        rule: "typography-measure-too-wide",
        category: "typography",
        severity: "warning",
        message: `Prose measure ${ch}ch exceeds the 75ch readability ceiling.`,
        fix: "Constrain long-form text containers to 55–68ch (max-w-prose / max-width: 65ch)."
      });
    } else if (ch < 45) {
      findings.push({
        rule: "typography-measure-too-narrow",
        category: "typography",
        severity: "warning",
        message: `Prose measure ${ch}ch is narrower than the 45ch minimum, causing excessive line breaks.`,
        fix: "Widen prose container to 55–68ch."
      });
    }
  }
  const wideProsePx = /<(?:article|p)[^>]*max-w-(?:4xl|5xl|6xl|7xl|full)/i.test(code);
  if (wideProsePx) {
    findings.push({
      rule: "typography-measure-too-wide",
      category: "typography",
      severity: "warning",
      message: "Prose/paragraph element uses an overly wide container (max-w-4xl+ / max-w-full).",
      fix: "Cap readable copy at max-w-[65ch] (45–75ch)."
    });
  }

  // 5. Tabular numerals for dynamic numbers
  const hasDynamicNumericUi =
    /(?:price|amount|total|balance|revenue|kpi|metric|timer|countdown|elapsed|percent|delta|score|latency|ms<|\$\d|<td[^>]*>\s*[\d$€£%+-])/i.test(
      code
    );
  const hasTabularNums = /tabular-nums|font-variant-numeric\s*:\s*[^;]*tabular-nums/i.test(code);
  if (hasDynamicNumericUi && !hasTabularNums) {
    findings.push({
      rule: "tabular-numerals",
      category: "typography",
      severity: "warning",
      message: "Dynamic numeric UI (metrics, prices, timers, or table numbers) is missing tabular numerals.",
      fix: "Add font-variant-numeric: tabular-nums (or Tailwind tabular-nums) so changing digits do not jitter horizontally."
    });
  }

  // 6. Anti-slop heuristics
  // 6a. Competing gradients & neon glows
  const gradientCount = (code.match(/linear-gradient|radial-gradient|conic-gradient|bg-gradient-to-|bg-linear-to-/gi) ?? []).length;
  const hasNeonGlow = /shadow-\[0_0_(?:[2-9]\d|\d{3})px|box-shadow\s*:[^;]*0\s+0\s+(?:[2-9]\d|\d{3})px[^;]*(?:rgba?|#|hsl)/i.test(code);
  if (gradientCount >= 2 || (gradientCount >= 1 && hasNeonGlow)) {
    findings.push({
      rule: "anti-slop-competing-gradients-glows",
      category: "anti-slop",
      severity: "error",
      message: `Detected competing decorative gradients (${gradientCount}) and/or gratuitous outer neon glow.`,
      fix: "Replace competing gradients and neon glows with one semantic accent token, a tonal surface ladder, and crisp 1px borders."
    });
  }

  // 6b. Generic emoji bullets in UI chrome
  const emojiMatches = code.match(/[🚀✨🔥💡⚡🎯🎉🌟💎🤖]/gu);
  if (emojiMatches && emojiMatches.length > 0) {
    findings.push({
      rule: "anti-slop-emoji-bullets",
      category: "anti-slop",
      severity: "warning",
      message: `Detected generic AI-slop emoji chrome (${Array.from(new Set(emojiMatches)).join(" ")}).`,
      fix: "Replace decorative emoji bullets with consistent 16px stroke icons or clean typographic markers."
    });
  }

  // 6c. Nested cards-in-cards (3+ card/bordered-rounded-shadowed containers)
  const cardContainers = (
    code.match(/<(?:div|section|article)[^>]*class(?:Name)?\s*=\s*["'`][^"'`]*(?:rounded-[^"'`]*border[^"'`]*shadow|border[^"'`]*rounded-[^"'`]*shadow|card)[^"'`]*["'`]/gi) ?? []
  ).length;
  if (cardContainers >= 3) {
    findings.push({
      rule: "anti-slop-nested-cards",
      category: "anti-slop",
      severity: "error",
      message: `Detected ${cardContainers} bordered/shadowed card containers, indicating nested cards-in-cards.`,
      fix: "Keep one primary container boundary and separate internal sections with spacing rhythm or 1px hairline dividers."
    });
  }

  // 6d. Weak-contrast muted text
  const hasWeakMutedText =
    /\bopacity-(?:20|25|30|35|40|45)\b|opacity\s*:\s*0\.(?:2\d?|3\d?|4[0-5]?)|text-(?:gray|slate|zinc|neutral)-(?:200|300)\b|color\s*:\s*#(?:999|aaa|bbb|ccc|999999|aaaaaa|bbbbbb)\b/i.test(
      code
    );
  if (hasWeakMutedText) {
    findings.push({
      rule: "anti-slop-weak-muted-text",
      category: "anti-slop",
      severity: "error",
      message: "Detected weak-contrast muted text (low opacity or pale gray) likely failing WCAG AA and APCA Lc >= 60.",
      fix: "Use a verified semantic secondary text token that passes WCAG AA >= 4.5:1 and APCA |Lc| >= 60."
    });
  }

  // 6e. Stripped focus outline without focus-visible replacement
  const stripsOutline = /outline\s*:\s*(?:none|0)\b|\b(?:focus:)?outline-none\b/i.test(code);
  const hasFocusVisible = /:focus-visible|\bfocus-visible:/i.test(code);
  if (stripsOutline && !hasFocusVisible) {
    findings.push({
      rule: "missing-focus-visible",
      category: "a11y",
      severity: "error",
      message: "Removes default focus outline without providing a :focus-visible replacement.",
      fix: "Pair outline: none with :focus-visible { outline: 2px solid var(--accent-ring); outline-offset: 2px; } (or Tailwind focus-visible:ring-2)."
    });
  }

  // 6f. Gratuitous hover scale bounce on cards
  if (/hover:scale-(?:105|110|115|125)|:hover[^{]*\{[^}]*scale\(1\.0[5-9]|scale\(1\.[1-9]/i.test(code)) {
    findings.push({
      rule: "anti-slop-hover-bounce",
      category: "anti-slop",
      severity: "warning",
      message: "Detected gratuitous hover scale expansion (scale >= 1.05).",
      fix: "Prefer crisp surface/border contrast changes on hover (150ms) and a subtle active:scale-[0.97] press on interactive buttons."
    });
  }

  const errors = findings.filter((f) => f.severity === "error").length;
  const warnings = findings.filter((f) => f.severity === "warning").length;
  const score = Math.max(0, 100 - errors * 20 - warnings * 8);

  return {
    passed: errors === 0,
    score,
    checks: {
      concentricRadiiChecked: true,
      touchTargetsChecked: true,
      typographyMeasureChecked: true,
      tabularNumsChecked: true,
      antiSlopChecked: true
    },
    findings
  };
}
