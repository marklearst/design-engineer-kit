import type { EvalCase } from "../types.ts";

export const ANTI_SLOP_CASES: EvalCase[] = [
  {
    id: "slop-01-neon-gradients-emoji-nested-cards",
    category: "anti-slop",
    title: "Flags competing gradients, neon glow, emoji bullets, and nested cards-in-cards",
    description: "Classic AI-generated SaaS card stacking neon glows, emojis, and 3 nested card containers.",
    tool: "audit_visual_craft",
    input: {
      code: `<div className="rounded-2xl border shadow-lg bg-gradient-to-r from-purple-500 to-cyan-400 shadow-[0_0_32px_rgba(139,92,246,0.6)] p-6">
  <div className="rounded-xl border shadow-md bg-gradient-to-b from-indigo-900 to-black p-4">
    <div className="rounded-lg border shadow-sm p-3">
      <h3>🚀 Blazing Fast AI ✨</h3>
    </div>
  </div>
</div>`
    },
    expect: {
      passed: false,
      mustContainRules: [
        "anti-slop-competing-gradients-glows",
        "anti-slop-emoji-bullets",
        "anti-slop-nested-cards"
      ],
      maxScore: 55
    }
  },
  {
    id: "slop-02-stripped-focus-and-weak-muted",
    category: "anti-slop",
    title: "Catches stripped focus outline and low-opacity muted text",
    description: "outline-none without focus-visible replacement paired with opacity-40 secondary text.",
    tool: "audit_visual_craft",
    input: {
      code: `<div className="p-4">
  <p className="opacity-40 text-sm">Last synced 2 minutes ago</p>
  <button className="h-11 px-4 outline-none">Refresh</button>
</div>`
    },
    expect: {
      passed: false,
      mustContainRules: ["anti-slop-weak-muted-text", "missing-focus-visible"]
    }
  },
  {
    id: "slop-03-restrained-editorial-surface",
    category: "anti-slop",
    title: "Passes restrained editorial card with focus-visible and single container boundary",
    description: "Zero slop tells: single surface border, clean focus-visible ring, accessible contrast token.",
    tool: "audit_visual_craft",
    input: {
      code: `<section className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 max-w-[64ch]">
  <h2 className="text-lg font-medium text-zinc-100">Release Checklist</h2>
  <p className="mt-2 text-sm text-zinc-400">Verify contrast pairs and reduced-motion parity before merge.</p>
  <button className="mt-4 h-11 px-4 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
    Run Audit
  </button>
</section>`
    },
    expect: {
      passed: true,
      mustNotContainRules: [
        "anti-slop-competing-gradients-glows",
        "anti-slop-emoji-bullets",
        "anti-slop-nested-cards",
        "anti-slop-weak-muted-text",
        "missing-focus-visible"
      ],
      minScore: 95
    }
  },
  {
    id: "slop-04-hover-scale-bounce",
    category: "anti-slop",
    title: "Flags gratuitous hover:scale-105 bounce on static feature card",
    description: "Non-tactile scale expansion on hover reads as template slop.",
    tool: "audit_visual_craft",
    input: {
      code: `<div className="rounded-xl border p-5 hover:scale-105">
  <h3>Analytics</h3>
  <p className="text-gray-300">Track conversion funnels in real time.</p>
</div>`
    },
    expect: {
      passed: false,
      mustContainRules: ["anti-slop-hover-bounce", "anti-slop-weak-muted-text"]
    }
  }
];
