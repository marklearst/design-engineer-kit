import type { EvalCase } from "../types.ts";

export const INTERACTION_SPEC_CASES: EvalCase[] = [
  {
    id: "spec-01-drawer-gesture-and-focus",
    category: "interaction-specs",
    title: "Drawer spec includes dragging state, Escape contract, and asymmetric faster exit",
    description: "Verifies Emil-grade drawer spec covers drag state, velocity handoff, <= 300ms enter, faster exit.",
    tool: "recommend_interaction_spec",
    input: { pattern: "drawer" },
    expect: {
      passed: true,
      specRequiredStates: ["closed", "open", "dragging", "closing"],
      specRequiredKeys: ["Escape", "Tab"],
      specMaxEnterMs: 300,
      specRequiresFasterExit: true
    }
  },
  {
    id: "spec-02-command-palette-speed-and-combobox",
    category: "interaction-specs",
    title: "Command palette spec enforces <= 160ms enter and combobox keyboard keys",
    description: "Power-user Cmd+K palette opens fast with Cmd+K, ArrowDown/Up, Enter, Escape.",
    tool: "recommend_interaction_spec",
    input: { pattern: "command-palette" },
    expect: {
      passed: true,
      specRequiredStates: ["closed", "filtering", "executing"],
      specRequiredKeys: ["Cmd+K / Ctrl+K", "Enter", "Escape"],
      specMaxEnterMs: 160,
      specRequiresFasterExit: true
    }
  },
  {
    id: "spec-03-optimistic-button-state-machine",
    category: "interaction-specs",
    title: "Optimistic button spec models idle, pressed, pending, success, and error rollback",
    description: "Ensures tactile press, pending lock, and rollback states are explicitly defined.",
    tool: "recommend_interaction_spec",
    input: { pattern: "optimistic-button" },
    expect: {
      passed: true,
      specRequiredStates: ["idle", "pressed", "pending", "success", "error"],
      specRequiredKeys: ["Enter / Space"],
      specMaxEnterMs: 160,
      specRequiresFasterExit: true
    }
  },
  {
    id: "spec-04-drag-reorder-keyboard-parity",
    category: "interaction-specs",
    title: "Drag-reorder spec includes keyboard Space/Enter, Arrow keys, and Escape cancel",
    description: "Ensures sortable lists work completely without a pointer device.",
    tool: "recommend_interaction_spec",
    input: { pattern: "drag-reorder" },
    expect: {
      passed: true,
      specRequiredStates: ["idle", "grabbed", "dragging", "dropping"],
      specRequiredKeys: ["Space / Enter", "ArrowUp / ArrowDown", "Escape"],
      specMaxEnterMs: 200
    }
  }
];
