---
name: spring-physics-calibration
description: Tune spring stiffness, damping, and mass per interaction weight instead of using one default curve everywhere.
category: motion-and-interaction
tags: [springs, physics, motion, transitions]
---

# Spring Physics Calibration

## When to use
Use when tuning interactive UI motion in CSS/JS spring engines, Motion, or custom rAF solvers.

## Rules
1. Match physical weight to visual area: small controls (switches, segmented pills) use high stiffness and near-critical damping; large drawers use slightly softer springs with zero distracting bounce.
2. Keep exits 1.5x–2x stiffer or shorter than entrances so dismissing UI never lags behind user intent.
3. Clamp rest thresholds cleanly (`precision: 0.01` for transforms, `0.001` for opacity) so animations settle promptly instead of running rAF loops for seconds.
4. Never use underdamped bouncy springs on error shakes or destructive confirmations.

## Verification
- Toggle states rapidly 10 times; verify smooth velocity handoff without overshoot clipping adjacent controls.
