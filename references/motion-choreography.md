---
title: Motion Choreography & Spring Physics
slug: motion-choreography
category: motion
summary: Spring damping math, duration ceilings, enter/exit asymmetry, compositor-only properties, velocity handoff, and reduced-motion parity.
---

# Motion Choreography & Spring Physics

Motion in product UI exists to preserve spatial continuity and confirm physical cause-and-effect—never to perform for the user. If an animation makes a repeat action feel slower, it is a bug.

## 1. Duration Ceilings

| Interaction Class | Target Duration | Hard Ceiling | Notes |
| --- | --- | --- | --- |
| Micro-interactions (button press, switch, checkbox, tooltip) | 120–160ms | 200ms | Must feel immediate; avoid springs with long tails. |
| Popovers, menus, comboboxes | 140–200ms | 240ms | Anchor `transform-origin` to trigger edge; scale `0.96 -> 1`. |
| Dialogs, drawers, sheets | 220–300ms | 350ms | Exits should be 20–30% faster than enters. |
| Full-view route transitions | 200–320ms | 400ms | Never exceed 500ms for standard interface motion. |

## 2. Spring Physics & Damping Ratio Math

A damped harmonic oscillator is governed by stiffness ($k$), damping ($c$), and mass ($m$):

- **Natural angular frequency:** $\omega_0 = \sqrt{k / m}$
- **Damping ratio:** $\zeta = \frac{c}{2 \sqrt{k \cdot m}}$
- **Approximate 2% settling time (underdamped/critical):** $t_s \approx \frac{4}{\zeta \omega_0}$

### Calibration Bands

- **Underdamped / Bouncy ($\zeta < 0.70$):** Visible overshoot and oscillation. Reserve for playful consumer moments or tactile drag snap-backs; avoid on utility menus, modals, and forms.
- **Crisp Utility ($0.75 \le \zeta \le 1.00$):** Fast initial acceleration, zero distracting wobble. Sweet spot for drawers, popovers, and layout morphs (e.g., `stiffness: 380, damping: 32, mass: 1` yields $\zeta \approx 0.82$).
- **Critically Damped ($\zeta = 1.00$):** Fastest return to rest without overshoot ($c = 2\sqrt{km}$).
- **Overdamped / Sluggish ($\zeta > 1.15$):** Dragged-out exponential tail that makes the UI feel sticky. Reduce damping or raise stiffness.

## 3. Enter/Exit Asymmetry & Transform Origin

- **Enters** use a decisive ease-out curve (`cubic-bezier(0.22, 1, 0.36, 1)` or `cubic-bezier(0.16, 1, 0.3, 1)`) so the element arrives quickly and settles cleanly.
- **Exits** run 20–30% faster (`140–180ms`) with ease-out or ease-in-out—users already decided to leave, so exits must never linger.
- **Transform origin** must point toward the invoking trigger (`origin-top-left`, Radix `--radix-popper-transform-origin`). Scale from `0.95`–`0.97`, never `scale(0)`.
- **Never use `linear`** for spatial UI movement; reserve `linear` for opacity crossfades, color shifts, and determinate progress indicators.

## 4. Compositor-Only Properties

Animate only properties the browser can run on the compositor thread without triggering Layout or Paint:

- **Safe:** `transform`, `opacity`, `clip-path`, `filter` (sparingly).
- **Avoid animating:** `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `border-width`, `font-size`, `gap`.
- **Never write `transition: all`:** It silently animates layout properties, borders, and theme switches unexpectedly. Always enumerate exact properties (e.g., `transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms ease-out`).

## 5. Velocity Handoff & Interruptibility

- Every animation must be **interruptible mid-flight**. If a user clicks close while a drawer is opening, retarget from the current rendered position and velocity rather than snapping or blocking input.
- Never apply `pointer-events: none` across long transitions or lock state with `setTimeout` matching CSS duration.
- For drag-to-dismiss drawers and swipeable toasts, project release velocity ($v_0$) into the spring so a quick flick dismisses even below the 50% distance threshold.

## 6. Reduced-Motion Parity

Honor `@media (prefers-reduced-motion: reduce)` (or `useReducedMotion()` in React):
- Replace spatial travel (`translateY`, `scale`, parallax) with a 100–140ms opacity crossfade or instant state snap.
- Keep functional feedback (focus rings, loading spinners at reduced rate, progress bars, optimistic state indicators).
