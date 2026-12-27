import test from "node:test";
import assert from "node:assert/strict";
import {
  apcaContrast,
  auditColorAndContrast,
  compositeOver,
  parseColor,
  wcagContrastRatio
} from "../src/analyzers/color.ts";
import { auditMotionPhysics, computeSpringMetrics } from "../src/analyzers/motion.ts";
import { auditVisualCraft } from "../src/analyzers/visual-craft.ts";
import { AVAILABLE_PATTERNS, recommendInteractionSpec } from "../src/analyzers/interaction-specs.ts";

test("parseColor handles hex (3/4/6/8), rgb/rgba, and oklch formats", () => {
  assert.deepEqual(parseColor("#fff"), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor("#00000080"), { r: 0, g: 0, b: 0, a: 128 / 255 });
  assert.deepEqual(parseColor("rgb(16, 32, 48)"), { r: 16, g: 32, b: 48, a: 1 });
  assert.deepEqual(parseColor("rgba(16, 32, 48, 0.5)"), { r: 16, g: 32, b: 48, a: 0.5 });
  assert.deepEqual(parseColor("rgb(16 32 48 / 50%)"), { r: 16, g: 32, b: 48, a: 0.5 });

  const whiteOklch = parseColor("oklch(1 0 0)");
  assert.ok(whiteOklch.r >= 254 && whiteOklch.g >= 254 && whiteOklch.b >= 254);

  const blackOklch = parseColor("oklch(0 0 0)");
  assert.deepEqual(blackOklch, { r: 0, g: 0, b: 0, a: 1 });
});

test("WCAG 2.1/2.2 and APCA-W3 canonical polarity vectors match reference bounds", () => {
  const black = parseColor("#000000");
  const white = parseColor("#ffffff");

  assert.equal(wcagContrastRatio(black, white), 21);
  assert.equal(wcagContrastRatio(white, black), 21);

  const bowLc = apcaContrast(black, white);
  assert.ok(bowLc >= 105 && bowLc <= 107, `Expected BoW Lc ~106, got ${bowLc}`);

  const wobLc = apcaContrast(white, black);
  assert.ok(wobLc <= -107 && wobLc >= -109, `Expected WoB Lc ~-108, got ${wobLc}`);

  // Alpha compositing 50% black over white -> mid-gray (~128,128,128)
  const mid = compositeOver({ r: 0, g: 0, b: 0, a: 0.5 }, white);
  assert.ok(mid.r >= 127 && mid.r <= 128);
});

test("auditColorAndContrast reports WCAG, APCA, and dark-mode surface elevation", () => {
  const failing = auditColorAndContrast({
    foreground: "#94a3b8",
    background: "#ffffff",
    context: "body"
  });
  assert.equal(failing.passed, false);
  assert.ok(failing.findings.some((f) => f.rule === "wcag-aa-body"));
  assert.ok(failing.findings.some((f) => f.rule === "apca-body-contrast"));

  const passingDark = auditColorAndContrast({
    foreground: "#e4e4e7",
    background: "#1a2028",
    surfaceBase: "#0b0d10",
    context: "body"
  });
  assert.equal(passingDark.passed, true);
  assert.equal(passingDark.apca.polarity, "light-on-dark");
  assert.equal(passingDark.surfaceElevation?.distinct, true);
});

test("computeSpringMetrics classifies underdamped, crisp, critical, and overdamped springs", () => {
  const bouncy = computeSpringMetrics(400, 12, 1);
  assert.equal(bouncy.classification, "underdamped-bouncy");
  assert.equal(bouncy.dampingRatio, 0.3);

  const crisp = computeSpringMetrics(380, 32, 1);
  assert.equal(crisp.classification, "crisp-utility");
  assert.ok(crisp.dampingRatio > 0.75 && crisp.dampingRatio < 0.9);

  const critical = computeSpringMetrics(400, 40, 1);
  assert.equal(critical.classification, "critically-damped");
  assert.equal(critical.dampingRatio, 1);

  const sluggish = computeSpringMetrics(200, 50, 1);
  assert.equal(sluggish.classification, "overdamped-sluggish");
  assert.ok(sluggish.dampingRatio > 1.15);
});

test("auditMotionPhysics catches duration, layout-thrashing, spring, and reduced-motion issues", () => {
  const bad = auditMotionPhysics({
    context: "overlay",
    code: ".sheet { transition: all 600ms linear; transition-property: height, left; }"
  });
  assert.equal(bad.passed, false);
  const rules = bad.findings.map((f) => f.rule);
  assert.ok(rules.includes("duration-ceiling-hard"));
  assert.ok(rules.includes("compositor-only-properties"));
  assert.ok(rules.includes("no-transition-all"));
  assert.ok(rules.includes("prefers-reduced-motion"));

  const good = auditMotionPhysics({
    context: "micro-interaction",
    code: ".btn { transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 120ms ease-out; } @media (prefers-reduced-motion: reduce) { .btn { transition: none; } }"
  });
  assert.equal(good.passed, true);
  assert.equal(good.score, 100);
});

test("auditVisualCraft catches concentric radii, touch targets, tabular-nums, and anti-slop tells", () => {
  const bad = auditVisualCraft({
    code: `<div className="rounded-2xl border shadow-lg bg-gradient-to-r from-purple-500 to-cyan-500 shadow-[0_0_40px_rgba(139,92,246,0.6)] p-4">
  <div className="rounded-2xl border shadow-md p-4">
    <div className="rounded-xl border shadow-sm p-4">
      <h2>🚀 Revenue ✨</h2>
      <p className="opacity-40">$12,450</p>
      <button className="w-5 h-5 outline-none">x</button>
    </div>
  </div>
</div>`
  });
  assert.equal(bad.passed, false);
  const rules = bad.findings.map((f) => f.rule);
  assert.ok(rules.includes("concentric-border-radius"));
  assert.ok(rules.includes("touch-target-wcag-min"));
  assert.ok(rules.includes("tabular-numerals"));
  assert.ok(rules.includes("anti-slop-competing-gradients-glows"));
  assert.ok(rules.includes("anti-slop-emoji-bullets"));
  assert.ok(rules.includes("anti-slop-nested-cards"));
  assert.ok(rules.includes("anti-slop-weak-muted-text"));
  assert.ok(rules.includes("missing-focus-visible"));
});

test("recommendInteractionSpec covers all 9 patterns and handles unknown patterns cleanly", () => {
  assert.equal(AVAILABLE_PATTERNS.length, 9);
  for (const pattern of AVAILABLE_PATTERNS) {
    const res = recommendInteractionSpec(pattern);
    assert.equal(res.found, true, `Missing spec for ${pattern}`);
    if (res.found) {
      assert.ok(res.spec.states.length >= 2);
      assert.ok(res.spec.transitions.length >= 2);
      assert.ok(res.spec.motion.enter.durationMs <= 350);
      assert.ok(res.spec.edgeCases.length >= 3);
      assert.ok(res.spec.reducedMotion.length >= 15);
    }
  }

  const unknown = recommendInteractionSpec("carousel-3d-cube");
  assert.equal(unknown.found, false);
  if (!unknown.found) {
    assert.equal(unknown.availablePatterns.length, 9);
  }
});
