export interface PromptDefinition {
  name: string;
  description: string;
  arguments: Array<{
    name: string;
    description: string;
    required?: boolean;
  }>;
}

export interface PromptMessage {
  role: "user" | "assistant";
  content: {
    type: "text";
    text: string;
  };
}

export const PROMPT_DEFINITIONS: PromptDefinition[] = [
  {
    name: "critique-ui",
    description: "Run a full optical craft, anti-slop, and contrast critique of a UI component snippet.",
    arguments: [
      { name: "snippet", description: "JSX/TSX/CSS/HTML snippet to critique", required: true },
      { name: "context", description: "Optional product or surface context (e.g. dark dashboard card)" }
    ]
  },
  {
    name: "motion-spec",
    description: "Generate an Emil-grade interaction state machine, spring/easing calibration, and reduced-motion spec.",
    arguments: [
      { name: "pattern", description: "UI pattern (drawer, popover, toast, command-palette, dialog, tabs, optimistic-button, inline-edit, drag-reorder)", required: true },
      { name: "context", description: "Optional platform/device or trigger constraints" }
    ]
  },
  {
    name: "anti-slop-refactor",
    description: "Strip generic AI-generated UI tells and refactor a component for restrained optical craft.",
    arguments: [
      { name: "snippet", description: "Component code to refactor", required: true },
      { name: "goal", description: "Optional target aesthetic or design-system constraint" }
    ]
  },
  {
    name: "a11y-audit",
    description: "Audit a UI snippet for WCAG 2.2 AA, APCA Lc perceptual contrast, keyboard navigation, and focus contracts.",
    arguments: [
      { name: "snippet", description: "Component markup/styles to audit", required: true },
      { name: "foreground", description: "Optional foreground color (hex/rgb/oklch)" },
      { name: "background", description: "Optional background color (hex/rgb/oklch)" }
    ]
  }
];

export function buildPromptResult(
  name: string,
  args: Record<string, unknown>
): { description: string; messages: PromptMessage[] } | null {
  const str = (key: string) => (typeof args[key] === "string" ? args[key] : "").trim();

  if (name === "critique-ui") {
    const snippet = str("snippet") || "<paste component snippet here>";
    const context = str("context") || "production web UI";
    return {
      description: "Design-engineering visual craft and anti-slop critique workflow",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Critique the following UI snippet for ${context} using Design Engineer Kit standards.`,
              "Workflow:",
              "1. Call audit_visual_craft on the snippet to verify concentric radii, touch targets, measure, tabular numerals, and anti-slop rules.",
              "2. Call audit_color_and_contrast on any explicit foreground/background pairs found.",
              "3. Cross-check against design-engineer://references/optical-craft and design-engineer://references/anti-slop-heuristics.",
              "4. Return concrete, prioritized findings with exact CSS/JSX fixes—no vague aesthetic filler.",
              "",
              "Snippet:",
              "```tsx",
              snippet,
              "```"
            ].join("\n")
          }
        }
      ]
    };
  }

  if (name === "motion-spec") {
    const pattern = str("pattern") || "drawer";
    const context = str("context") || "desktop + touch web app";
    return {
      description: "Interaction state machine and spring physics specification workflow",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Produce a production interaction specification for the "${pattern}" pattern (${context}).`,
              "Workflow:",
              `1. Call recommend_interaction_spec with pattern="${pattern}".`,
              "2. Cross-check spring damping ratios (zeta), duration ceilings, and velocity handoff against design-engineer://references/motion-choreography.",
              "3. If implementation code is written, run audit_motion_physics to verify compositor-only properties, interruptibility, and prefers-reduced-motion parity.",
              "4. Deliver the state machine, exact enter/exit timings, keyboard/focus contract, and edge-case checklist."
            ].join("\n")
          }
        }
      ]
    };
  }

  if (name === "anti-slop-refactor") {
    const snippet = str("snippet") || "<paste component snippet here>";
    const goal = str("goal") || "restrained, high-craft product UI";
    return {
      description: "Targeted anti-slop refactor workflow",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Refactor this component to remove AI-slop tells while targeting: ${goal}.`,
              "Workflow:",
              "1. Call audit_visual_craft on the input snippet and list every triggered rule.",
              "2. Read design-engineer://references/anti-slop-heuristics and design-engineer://references/optical-craft.",
              "3. Replace competing gradients/glows, emoji chrome, nested cards-in-cards, weak muted text, and missing focus-visible states.",
              "4. Re-run audit_visual_craft on the refactored output to confirm 0 errors.",
              "",
              "Snippet:",
              "```tsx",
              snippet,
              "```"
            ].join("\n")
          }
        }
      ]
    };
  }

  if (name === "a11y-audit") {
    const snippet = str("snippet") || "<paste component snippet here>";
    const fg = str("foreground");
    const bg = str("background");
    const colorStep =
      fg && bg
        ? `1. Call audit_color_and_contrast with foreground="${fg}" and background="${bg}" (check both WCAG 2.2 AA and APCA Lc).`
        : "1. Extract any foreground/background pairs and call audit_color_and_contrast for WCAG 2.2 AA + APCA Lc.";
    return {
      description: "WCAG 2.2 AA, APCA Lc, and focus contract audit workflow",
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              "Perform a strict accessibility and contrast audit on this component.",
              "Workflow:",
              colorStep,
              "2. Call audit_visual_craft to catch touch-target violations and stripped focus outlines.",
              "3. Verify ARIA roles, roving tabindex, focus restoration, and live regions against design-engineer://references/a11y-and-contrast.",
              "4. Provide exact passing color tokens and markup patches.",
              "",
              "Snippet:",
              "```tsx",
              snippet,
              "```"
            ].join("\n")
          }
        }
      ]
    };
  }

  return null;
}
