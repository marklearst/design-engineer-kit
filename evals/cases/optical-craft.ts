import type { EvalCase } from "../types.ts";

export const OPTICAL_CRAFT_CASES: EvalCase[] = [
  {
    id: "optical-01-mismatched-nested-radius",
    category: "optical-craft",
    title: "Flags non-concentric nested border radii (16px outer, 8px pad, 16px inner)",
    description: "Outer and inner share 16px radius despite 8px padding, causing pinched 45-degree corners.",
    tool: "audit_visual_craft",
    input: {
      code: `.card { border-radius: 16px; padding: 8px; }
.card-media { border-radius: 16px; }`
    },
    expect: {
      passed: false,
      mustContainRules: ["concentric-border-radius"]
    }
  },
  {
    id: "optical-02-clean-concentric-tabular-card",
    category: "optical-craft",
    title: "Passes concentric radius card with tabular numerals and readable measure",
    description: "16px outer - 8px padding = 8px inner; tabular-nums on KPI metric; 62ch prose measure; 44px button.",
    tool: "audit_visual_craft",
    input: {
      code: `<article className="rounded-2xl p-2 border border-white/10 max-w-[62ch]">
  <div className="rounded-lg bg-zinc-900 p-4">
    <span className="tabular-nums text-2xl font-semibold">$14,280.00</span>
    <button className="h-11 px-4 rounded-md focus-visible:outline-2">Export</button>
  </div>
</article>`
    },
    expect: {
      passed: true,
      mustNotContainRules: [
        "concentric-border-radius",
        "tabular-numerals",
        "typography-measure-too-wide",
        "touch-target-wcag-min"
      ],
      minScore: 95
    }
  },
  {
    id: "optical-03-wide-measure-missing-tabular",
    category: "optical-craft",
    title: "Catches 95ch prose measure and missing tabular-nums on revenue table",
    description: "Long prose exceeds 75ch and dynamic currency table cells omit tabular-nums.",
    tool: "audit_visual_craft",
    input: {
      code: `<section className="max-w-[95ch]">
  <table>
    <tbody>
      <tr><td>Revenue</td><td>$48,920</td></tr>
    </tbody>
  </table>
</section>`
    },
    expect: {
      passed: true,
      mustContainRules: ["typography-measure-too-wide", "tabular-numerals"],
      maxScore: 86
    }
  },
  {
    id: "optical-04-tiny-touch-target-offgrid-spacing",
    category: "optical-craft",
    title: "Flags sub-24px WCAG touch target violation and odd off-grid pixel spacing",
    description: "20px icon button violates WCAG 2.2 24px minimum; 13px/17px spacing breaks 4px grid.",
    tool: "audit_visual_craft",
    input: {
      code: `.toolbar { padding: 13px; gap: 17px; }
.icon-button { width: 20px; height: 20px; }`
    },
    expect: {
      passed: false,
      mustContainRules: ["touch-target-wcag-min", "spacing-rhythm-grid"]
    }
  }
];
