export type InteractionPattern =
  | "drawer"
  | "popover"
  | "toast"
  | "command-palette"
  | "dialog"
  | "tabs"
  | "optimistic-button"
  | "inline-edit"
  | "drag-reorder";

export interface InteractionSpec {
  pattern: InteractionPattern;
  summary: string;
  states: string[];
  transitions: Array<{ from: string; event: string; to: string; guard?: string }>;
  motion: {
    enter: { durationMs: number; easing: string; spring: { stiffness: number; damping: number; mass: number; zeta: number } };
    exit: { durationMs: number; easing: string; note: string };
    transformOrigin: string;
    compositorProperties: string[];
    velocityHandoff: string;
  };
  keyboardAndFocus: {
    ariaContract: string[];
    keys: Record<string, string>;
    focusManagement: string;
  };
  reducedMotion: string;
  edgeCases: string[];
}

export const INTERACTION_SPECS: Record<InteractionPattern, InteractionSpec> = {
  drawer: {
    pattern: "drawer",
    summary: "Edge-anchored sheet with 1:1 pointer drag tracking, release-velocity dismissal, and background scale/inert isolation.",
    states: ["closed", "opening", "open", "dragging", "closing"],
    transitions: [
      { from: "closed", event: "OPEN_TRIGGER", to: "opening" },
      { from: "opening", event: "ANIMATION_END", to: "open" },
      { from: "opening", event: "DISMISS_OR_DRAG", to: "closing", guard: "Interruptible mid-flight from current transform" },
      { from: "open", event: "POINTER_DOWN_HANDLE", to: "dragging" },
      { from: "dragging", event: "POINTER_UP", to: "closing", guard: "offset > 40% OR releaseVelocity > 500px/s" },
      { from: "dragging", event: "POINTER_UP", to: "open", guard: "below threshold — snap back with velocity handoff" },
      { from: "open", event: "ESCAPE_OR_BACKDROP", to: "closing" },
      { from: "closing", event: "ANIMATION_END", to: "closed" }
    ],
    motion: {
      enter: {
        durationMs: 280,
        easing: "cubic-bezier(0.32, 0.72, 0, 1)",
        spring: { stiffness: 360, damping: 34, mass: 1, zeta: 0.896 }
      },
      exit: {
        durationMs: 210,
        easing: "cubic-bezier(0.32, 0.72, 0, 1)",
        note: "25% faster exit; inherit pointer release velocity when dismissed by flick."
      },
      transformOrigin: "bottom center (bottom sheet) or anchored viewport edge",
      compositorProperties: ["transform", "opacity"],
      velocityHandoff: "Project pointer release velocity (px/s) directly into closing/snap-back spring; apply rubber-band resistance (d^0.6) when dragging past rest."
    },
    keyboardAndFocus: {
      ariaContract: ["role='dialog'", "aria-modal='true'", "aria-labelledby", "inert on background siblings"],
      keys: {
        Escape: "Close drawer immediately and restore focus to trigger",
        Tab: "Cycle focus within drawer trap",
        "Shift+Tab": "Reverse cycle within drawer trap"
      },
      focusManagement: "Move initial focus to primary interactive element or close button; restore focus to invoking trigger on close."
    },
    reducedMotion: "Replace slide travel with 120ms opacity crossfade; disable background scale effect.",
    edgeCases: [
      "Nested scrollable content: only begin drag-to-dismiss when inner scrollTop === 0 and pointer moves toward dismiss edge.",
      "iOS virtual keyboard: anchor to visualViewport height so input stays visible above software keyboard.",
      "Scroll lock without layout shift: compensate scrollbar width or use overflow: clip on root.",
      "Rapid double-tap on trigger during close animation must reverse cleanly without unmounting prematurely."
    ]
  },

  popover: {
    pattern: "popover",
    summary: "Trigger-anchored floating surface that scales subtly from the trigger edge without trapping page scroll.",
    states: ["closed", "open"],
    transitions: [
      { from: "closed", event: "TRIGGER_CLICK_OR_KEY", to: "open" },
      { from: "open", event: "ESCAPE", to: "closed" },
      { from: "open", event: "OUTSIDE_POINTER_DOWN", to: "closed" },
      { from: "open", event: "TRIGGER_CLICK", to: "closed" }
    ],
    motion: {
      enter: {
        durationMs: 160,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        spring: { stiffness: 480, damping: 36, mass: 1, zeta: 0.822 }
      },
      exit: {
        durationMs: 120,
        easing: "cubic-bezier(0.4, 0, 1, 1)",
        note: "Quick 120ms exit; scale from 1 -> 0.96 with opacity fade."
      },
      transformOrigin: "Trigger collision edge (e.g., var(--radix-popper-transform-origin) / top left)",
      compositorProperties: ["transform", "opacity"],
      velocityHandoff: "Non-gesture; instant retarget if toggled rapidly."
    },
    keyboardAndFocus: {
      ariaContract: ["aria-expanded on trigger", "aria-controls pointing to popover id", "aria-haspopup='dialog' or 'menu'"],
      keys: {
        Escape: "Close popover and return focus to trigger",
        Tab: "Move through popover controls; closing on blur outside popover",
        "Enter / Space": "Toggle from trigger"
      },
      focusManagement: "Restore focus to trigger on Escape; allow outside pointer clicks to focus the clicked element naturally."
    },
    reducedMotion: "Skip scale/translate; use 100ms opacity fade.",
    edgeCases: [
      "Viewport edge collision: flip placement (bottom -> top) and update transform-origin before first painted frame.",
      "Clicking the trigger while open must not immediately re-open after outside-click dismissal.",
      "Scrollable ancestors: reposition smoothly via Floating UI / CSS Anchor Positioning without clipping inside overflow: hidden."
    ]
  },

  toast: {
    pattern: "toast",
    summary: "Non-blocking stacked notification with hover-pause timer, swipe-to-dismiss, and polite live-region announcements.",
    states: ["entering", "visible", "paused", "swiping", "dismissing", "removed"],
    transitions: [
      { from: "entering", event: "ANIMATION_END", to: "visible" },
      { from: "visible", event: "POINTER_ENTER_OR_FOCUS", to: "paused" },
      { from: "paused", event: "POINTER_LEAVE_AND_BLUR", to: "visible" },
      { from: "visible", event: "SWIPE_START", to: "swiping" },
      { from: "swiping", event: "SWIPE_RELEASE", to: "dismissing", guard: "delta > 45px OR velocity > 400px/s" },
      { from: "visible", event: "AUTO_DISMISS_TIMEOUT", to: "dismissing" },
      { from: "dismissing", event: "ANIMATION_END", to: "removed" }
    ],
    motion: {
      enter: {
        durationMs: 240,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        spring: { stiffness: 400, damping: 32, mass: 1, zeta: 0.8 }
      },
      exit: {
        durationMs: 180,
        easing: "cubic-bezier(0.32, 0.72, 0, 1)",
        note: "Smoothly collapse stack offsets using transform: translateY, never height reflow."
      },
      transformOrigin: "bottom center (or top right depending on viewport region)",
      compositorProperties: ["transform", "opacity"],
      velocityHandoff: "Swipe dismissal carries release velocity off-screen."
    },
    keyboardAndFocus: {
      ariaContract: ["role='status' + aria-live='polite' for standard toasts", "role='alert' only for urgent errors", "aria-atomic='true'"],
      keys: {
        "F8 / Alt+T": "Jump focus to toast region",
        Escape: "Dismiss focused toast"
      },
      focusManagement: "Never steal focus on toast arrival; pause timers whenever any toast in the stack has focus or hover."
    },
    reducedMotion: "Fade in/out over 120ms without vertical slide or stacked scale depth.",
    edgeCases: [
      "Toasts with an Undo action must stay open >= 6000ms (or persistent until dismissed).",
      "Deduplicate identical rapid-fire toasts (e.g., 'Copied to clipboard') by resetting timer instead of flooding stack.",
      "Pause auto-dismiss when document.visibilityState === 'hidden'."
    ]
  },

  "command-palette": {
    pattern: "command-palette",
    summary: "Keyboard-first Cmd+K modal combobox with instant fuzzy filtering, active-descendant navigation, and zero-lag open.",
    states: ["closed", "open-empty", "filtering", "executing", "closed"],
    transitions: [
      { from: "closed", event: "META_K_OR_CTRL_K", to: "open-empty" },
      { from: "open-empty", event: "INPUT_CHANGE", to: "filtering" },
      { from: "filtering", event: "ARROW_UP_DOWN", to: "filtering", guard: "Wrap active descendant across visible non-disabled items" },
      { from: "filtering", event: "ENTER", to: "executing" },
      { from: "filtering", event: "ESCAPE", to: "closed" }
    ],
    motion: {
      enter: {
        durationMs: 150,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        spring: { stiffness: 520, damping: 38, mass: 1, zeta: 0.833 }
      },
      exit: {
        durationMs: 110,
        easing: "ease-out",
        note: "Command palettes are power-user tools — prioritize speed (< 150ms) over flourish."
      },
      transformOrigin: "top center (slightly above viewport vertical center, ~18vh)",
      compositorProperties: ["transform", "opacity"],
      velocityHandoff: "None; instant keyboard response is paramount."
    },
    keyboardAndFocus: {
      ariaContract: [
        "role='dialog' aria-modal='true'",
        "input role='combobox' aria-expanded='true' aria-controls='listbox-id' aria-activedescendant='active-item-id'",
        "list role='listbox' with role='option' items"
      ],
      keys: {
        "Cmd+K / Ctrl+K": "Toggle palette",
        "ArrowDown / ArrowUp": "Move active option (with scrollIntoView({ block: 'nearest' }))",
        Enter: "Execute active command",
        Escape: "Clear nested page or close palette",
        Backspace: "Pop nested command page when query is empty"
      },
      focusManagement: "Keep DOM focus permanently on the combobox input while updating aria-activedescendant; restore focus to prior element on close."
    },
    reducedMotion: "Instant open/close with 80ms opacity fade.",
    edgeCases: [
      "Prevent mouse-hover from hijacking active item during keyboard scrolling until real pointer movement occurs.",
      "Debounce screen-reader result-count live region announcements (~250ms).",
      "Clear query or preserve last-used recents deterministically on reopen."
    ]
  },

  dialog: {
    pattern: "dialog",
    summary: "Centered top-layer modal with focus trap, backdrop dim, and subtle scale-from-96% entrance.",
    states: ["closed", "opening", "open", "closing"],
    transitions: [
      { from: "closed", event: "OPEN", to: "opening" },
      { from: "opening", event: "ANIMATION_END", to: "open" },
      { from: "open", event: "ESCAPE_OR_CLOSE", to: "closing" },
      { from: "closing", event: "ANIMATION_END", to: "closed" }
    ],
    motion: {
      enter: {
        durationMs: 220,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        spring: { stiffness: 420, damping: 35, mass: 1, zeta: 0.854 }
      },
      exit: {
        durationMs: 160,
        easing: "cubic-bezier(0.4, 0, 1, 1)",
        note: "Exit 25–30% faster than enter; scale 0.96 -> 1 on enter, 1 -> 0.97 on exit."
      },
      transformOrigin: "center center",
      compositorProperties: ["transform", "opacity"],
      velocityHandoff: "Interruptible if closed mid-enter."
    },
    keyboardAndFocus: {
      ariaContract: ["role='dialog'", "aria-modal='true'", "aria-labelledby", "aria-describedby"],
      keys: {
        Escape: "Dismiss modal (unless blocked by unsaved destructive confirmation)",
        Tab: "Trap focus within dialog"
      },
      focusManagement: "Focus first interactive element (or cancel button for destructive dialogs); restore focus to invoking button on close."
    },
    reducedMotion: "100ms opacity crossfade only; no scale or vertical translate.",
    edgeCases: [
      "Destructive confirmation dialogs should focus the safe/Cancel action by default, not Delete.",
      "Do not dismiss on pointerup outside if pointerdown started inside (text selection drag).",
      "Support native top-layer (<dialog> / Popover API) to avoid z-index wars."
    ]
  },

  tabs: {
    pattern: "tabs",
    summary: "Segmented or underlined tablist with compositor-driven shared active indicator and roving tabindex.",
    states: ["idle", "switching"],
    transitions: [
      { from: "idle", event: "SELECT_TAB", to: "switching" },
      { from: "switching", event: "INDICATOR_SETTLED", to: "idle" }
    ],
    motion: {
      enter: {
        durationMs: 180,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        spring: { stiffness: 500, damping: 38, mass: 1, zeta: 0.85 }
      },
      exit: {
        durationMs: 140,
        easing: "ease-out",
        note: "Animate active pill via FLIP / transform translateX + scaleX — never animate left/width."
      },
      transformOrigin: "left center",
      compositorProperties: ["transform", "opacity"],
      velocityHandoff: "Interruptible when rapidly pressing ArrowRight across multiple tabs."
    },
    keyboardAndFocus: {
      ariaContract: ["role='tablist'", "role='tab' with aria-selected + aria-controls", "role='tabpanel' with aria-labelledby"],
      keys: {
        "ArrowRight / ArrowLeft": "Move focus (and active tab in automatic activation mode) skipping disabled tabs",
        "Home / End": "Jump to first / last enabled tab",
        "Tab": "Exit tablist into active tabpanel"
      },
      focusManagement: "Roving tabindex: active tab has tabindex='0', all other tabs have tabindex='-1'."
    },
    reducedMotion: "Snap indicator immediately without horizontal glide.",
    edgeCases: [
      "Handle dynamic label width changes and window resize by observing ResizeObserver on active tab.",
      "Avoid layout shift when active tab becomes bold: reserve bold width via hidden pseudo-element or use font-variation-settings.",
      "Horizontal overflow on narrow screens: scroll active tab into view with scroll-linked edge fade masks."
    ]
  },

  "optimistic-button": {
    pattern: "optimistic-button",
    summary: "Tactile action button with immediate press feedback, delayed spinner threshold, idempotent pending lock, and graceful rollback.",
    states: ["idle", "pressed", "pending", "success", "error"],
    transitions: [
      { from: "idle", event: "POINTER_DOWN", to: "pressed" },
      { from: "pressed", event: "CLICK", to: "pending" },
      { from: "pending", event: "RESOLVE_OK", to: "success" },
      { from: "pending", event: "RESOLVE_ERR", to: "error" },
      { from: "success", event: "RESET_TIMEOUT", to: "idle" },
      { from: "error", event: "RETRY_OR_RESET", to: "idle" }
    ],
    motion: {
      enter: {
        durationMs: 140,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        spring: { stiffness: 550, damping: 36, mass: 1, zeta: 0.768 }
      },
      exit: {
        durationMs: 120,
        easing: "ease-out",
        note: "Tactile press uses active: scale(0.97) for 100ms; crossfade label -> spinner -> checkmark inside fixed min-width."
      },
      transformOrigin: "center center",
      compositorProperties: ["transform", "opacity"],
      velocityHandoff: "Immediate tactile rebound on pointerup."
    },
    keyboardAndFocus: {
      ariaContract: ["aria-busy='true' while pending", "aria-disabled='true' instead of disabled to preserve focus", "aria-live='polite' status announcement"],
      keys: {
        "Enter / Space": "Trigger action once; ignore duplicate triggers while pending"
      },
      focusManagement: "Never disable the button via native disabled attribute while focused (drops focus to body); use aria-disabled + click guard."
    },
    reducedMotion: "Crossfade state icon/label over 100ms without scale press or checkmark draw.",
    edgeCases: [
      "Spinner delay threshold: wait 150ms before showing spinner so fast (< 150ms) actions do not flash.",
      "Preserve button width across idle/pending/success states so surrounding layout never shifts.",
      "On rollback, restore previous optimistic value and announce clear error reason."
    ]
  },

  "inline-edit": {
    pattern: "inline-edit",
    summary: "Seamless text-to-input editing with identical typographic metrics, Enter/blur commit, Escape revert, and optimistic save.",
    states: ["reading", "editing", "saving", "error"],
    transitions: [
      { from: "reading", event: "CLICK_OR_ENTER", to: "editing" },
      { from: "editing", event: "ENTER_OR_BLUR", to: "saving", guard: "value !== initialValue" },
      { from: "editing", event: "ESCAPE", to: "reading", guard: "Revert value cleanly" },
      { from: "saving", event: "SAVE_OK", to: "reading" },
      { from: "saving", event: "SAVE_ERR", to: "error" }
    ],
    motion: {
      enter: {
        durationMs: 120,
        easing: "ease-out",
        spring: { stiffness: 500, damping: 40, mass: 1, zeta: 0.894 }
      },
      exit: {
        durationMs: 100,
        easing: "ease-out",
        note: "Zero layout jump between reading and editing states; animate border/ring opacity only."
      },
      transformOrigin: "left center",
      compositorProperties: ["opacity"],
      velocityHandoff: "None."
    },
    keyboardAndFocus: {
      ariaContract: ["role='button' or edit trigger with aria-label", "input with aria-invalid + aria-describedby on error"],
      keys: {
        "Enter / F2": "Enter edit mode or commit changes",
        Escape: "Cancel edit, discard draft, return focus to display trigger"
      },
      focusManagement: "Focus and select input text on enter; return focus to display trigger on commit or cancel."
    },
    reducedMotion: "Instant state swap with focus ring.",
    edgeCases: [
      "Match exact font-size, line-height, letter-spacing, and padding between reading and editing states so baseline never shifts by 1px.",
      "IME composition: ignore Enter keydown when event.isComposing is true.",
      "Prevent double-submit when Enter triggers blur immediately after."
    ]
  },

  "drag-reorder": {
    pattern: "drag-reorder",
    summary: "Pointer + keyboard sortable list with lifted shadow elevation, reflow-free sibling displacement, and screen-reader announcements.",
    states: ["idle", "grabbed", "dragging", "dropping"],
    transitions: [
      { from: "idle", event: "POINTER_DRAG_THRESHOLD_OR_SPACE", to: "grabbed" },
      { from: "grabbed", event: "MOVE_POINTER_OR_ARROW", to: "dragging" },
      { from: "dragging", event: "DROP_OR_SPACE", to: "dropping" },
      { from: "dragging", event: "ESCAPE", to: "idle", guard: "Cancel and restore original index" },
      { from: "dropping", event: "SETTLE_ANIMATION_END", to: "idle" }
    ],
    motion: {
      enter: {
        durationMs: 180,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        spring: { stiffness: 440, damping: 34, mass: 1, zeta: 0.81 }
      },
      exit: {
        durationMs: 200,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        note: "Dragged item tracks pointer 1:1 with zero lag; siblings displace via transform: translate3d."
      },
      transformOrigin: "center center",
      compositorProperties: ["transform", "opacity", "box-shadow"],
      velocityHandoff: "Settle dropped item into target slot carrying release velocity."
    },
    keyboardAndFocus: {
      ariaContract: [
        "aria-roledescription='sortable'",
        "aria-describedby pointing to keyboard instructions",
        "aria-live='assertive' / 'polite' region announcing 'Moved item X to position 2 of 6'"
      ],
      keys: {
        "Space / Enter": "Pick up or drop active item",
        "ArrowUp / ArrowDown": "Move grabbed item by one slot",
        Escape: "Cancel reorder and restore original position"
      },
      focusManagement: "Maintain focus on the moved item's drag handle after DOM reorder."
    },
    reducedMotion: "Snap sibling slots immediately without glide; keep subtle border/elevation cue on active item.",
    edgeCases: [
      "Require 5px pointer movement threshold before initiating drag so clicks inside items still fire.",
      "Auto-scroll scrollable containers when dragging within 48px of top/bottom edge.",
      "Touch devices: prevent page scroll (touch-action: none) on drag handle only, not entire list row."
    ]
  }
};

export const AVAILABLE_PATTERNS = Object.keys(INTERACTION_SPECS) as InteractionPattern[];

export function recommendInteractionSpec(pattern: string): { found: true; spec: InteractionSpec } | { found: false; availablePatterns: InteractionPattern[]; message: string } {
  const normalized = pattern.trim().toLowerCase() as InteractionPattern;
  if (normalized in INTERACTION_SPECS) {
    return { found: true, spec: INTERACTION_SPECS[normalized] };
  }
  return {
    found: false,
    availablePatterns: AVAILABLE_PATTERNS,
    message: `Unknown interaction pattern "${pattern}". Available patterns: ${AVAILABLE_PATTERNS.join(", ")}.`
  };
}
