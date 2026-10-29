---
name: streaming-ai-interface-ux
description: Design calm, readable streaming AI interfaces with auto-scroll respect, stop controls, and zero layout jitter.
category: tooling-perf-and-ai-ui
tags: [ai-ui, streaming, ux, layout-stability]
---

# Streaming AI Interface UX

## When to use
Use when building chat interfaces, live JD matchers, streaming code explainers, or tool-calling agent UIs.

## Rules
1. **Respect user scroll:** Auto-scroll only while the user is pinned near the bottom (<= 48px threshold). The moment they scroll up to read, pause auto-scroll and offer a subtle "Jump to latest" button.
2. **Always expose Stop/Cancel:** Wire an `AbortController` to a visible Stop button and `Escape` shortcut while streaming.
3. **Structured status over vague spinners:** Show concrete tool/step progress (e.g., "Checking 6 token rules") rather than generic "Thinking..." dots.
4. **Accessible completion:** Announce completion once via a polite live region instead of reading every streamed token aloud.

## Verification
- Stream a 600-word markdown response with code blocks and tables while scrolling up mid-stream; confirm zero scroll hijacking.

## Token-Stream Layout Stability
- Buffer partial markdown tokens cleanly so unclosed code fences or tables do not flash raw backticks and jump container height.
- Reserve min-height on streaming action bars so copy/regenerate controls do not shift adjacent content when a turn finishes.
