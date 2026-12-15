---
name: human-in-the-loop-review-ui
description: Design approval queues and AI diff reviewers that keep humans fast, confident, and reversible.
category: tooling-perf-and-ai-ui
tags: [ai-ui, review-queue, diffs, trust]
---

# Human-in-the-Loop Review UI

## When to use
Use for AI-suggested edits, automated triage queues, agent tool approvals, and moderation workflows.

## Rules
1. **Show exact diff and provenance:** Display what will change (before -> after) and why the model suggested it, never just an opaque "Approve" button.
2. **Keyboard-first triage:** Support single-key approve, reject, skip, and next/previous item navigation so reviewers process batches without mouse fatigue.
3. **Reversible by default:** Prefer immediate optimistic action + 5-second Undo toast over nagging confirmation modals on non-destructive actions.
4. **Clear confidence and risk cues:** Highlight low-confidence or irreversible items explicitly and never auto-approve them in bulk.

## Verification
- Triage 10 mixed items using keyboard only, undo one decision, and verify exact state restoration.

## Optimistic Undo Pattern
Apply the review decision immediately in local state, hold the commit timer for 5000ms while showing an accessible Undo action in a polite toast, and flush immediately on page unload.