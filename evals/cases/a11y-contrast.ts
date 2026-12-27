import type { EvalCase } from "../types.ts";

export const A11Y_CONTRAST_CASES: EvalCase[] = [
  {
    id: "a11y-01-dark-mode-high-contrast",
    category: "a11y-contrast",
    title: "Verifies WCAG AA/AAA and negative APCA Lc polarity on dark mode body copy",
    description: "#e4e4e7 text on #0b0d10 canvas passes WCAG (> 14:1) and APCA (|Lc| > 85, light-on-dark).",
    tool: "audit_color_and_contrast",
    input: {
      foreground: "#e4e4e7",
      background: "#0b0d10",
      context: "body"
    },
    expect: {
      passed: true,
      wcagRange: { min: 14, max: 17 },
      apcaAbsRange: { min: 85, max: 100 },
      apcaPolarity: "light-on-dark",
      mustNotContainRules: ["wcag-aa-body", "apca-body-contrast"]
    }
  },
  {
    id: "a11y-02-failing-muted-gray-on-white",
    category: "a11y-contrast",
    title: "Fails pale #94a3b8 body text on #ffffff under both WCAG AA and APCA",
    description: "Slate-400 on white is ~2.56:1 WCAG and ~48 Lc APCA, failing fluent body standards.",
    tool: "audit_color_and_contrast",
    input: {
      foreground: "#94a3b8",
      background: "#ffffff",
      context: "body"
    },
    expect: {
      passed: false,
      wcagRange: { min: 2.3, max: 2.8 },
      apcaAbsRange: { min: 42, max: 54 },
      apcaPolarity: "dark-on-light",
      mustContainRules: ["wcag-aa-body", "apca-body-contrast"]
    }
  },
  {
    id: "a11y-03-oklch-high-contrast-button",
    category: "a11y-contrast",
    title: "Parses OKLCH color inputs accurately for high-contrast primary button",
    description: "White text oklch(0.98 0 0) on deep cobalt oklch(0.45 0.18 260) passes WCAG AA and APCA.",
    tool: "audit_color_and_contrast",
    input: {
      foreground: "oklch(0.98 0 0)",
      background: "oklch(0.45 0.18 260)",
      context: "body"
    },
    expect: {
      passed: true,
      wcagRange: { min: 6.5, max: 10.5 },
      apcaAbsRange: { min: 70, max: 95 },
      apcaPolarity: "light-on-dark"
    }
  },
  {
    id: "a11y-04-dark-surface-elevation-collapse",
    category: "a11y-contrast",
    title: "Detects collapsed dark-mode surface elevation separation",
    description: "Card surface #101216 over canvas #0e1013 is visually indistinguishable without stronger tonal step.",
    tool: "audit_color_and_contrast",
    input: {
      foreground: "#e4e4e7",
      background: "#101216",
      surfaceBase: "#0e1013",
      context: "surface-elevation"
    },
    expect: {
      passed: false,
      mustContainRules: ["surface-elevation-separation"]
    }
  }
];
