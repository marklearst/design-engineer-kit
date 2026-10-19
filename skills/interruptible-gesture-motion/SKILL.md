---
name: interruptible-gesture-motion
description: Build 1:1 pointer-tracked drags with velocity-preserving spring release and rubber-band resistance.
category: motion-and-interaction
tags: [gestures, pointer-events, drag, rubber-band]
---

# Interruptible Gesture Motion

## When to use
Use for bottom sheets, swipe-to-dismiss toasts, compare sliders, and draggable split panes.

## Rules
1. Track pointer movement 1:1 with zero spring lag while the finger or mouse is down.
2. Apply rubber-band resistance (`offset = limit * (1 - 1 / (1 + overdrag / limit))`) past bounds instead of a hard wall.
3. Respect `touch-action: pan-y` on horizontal drags (and `pan-x` on vertical drags) with a 6px directional lock threshold so page scrolling still works.
4. Allow catching a moving sheet mid-flight on `pointerdown` without jumping back to its origin.

## Verification
- Flick fast and release early; confirm the projection lands on the expected snap detent.

## Velocity Projection Formula
Project where a flick would come to rest under friction before choosing the nearest snap detent:
```ts
export function projectLanding(position: number, velocityPxPerMs: number, deceleration = 0.998): number {
  return position + (velocityPxPerMs * deceleration) / (1 - deceleration);
}
```
