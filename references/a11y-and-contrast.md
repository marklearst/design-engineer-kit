---
title: Accessibility, APCA Contrast & Focus Contracts
slug: a11y-and-contrast
category: accessibility
summary: WCAG 2.2 relative luminance, APCA Lc perceptual contrast targets, focus management, roving tabindex, touch targets, and live regions.
---

# Accessibility, APCA Contrast & Focus Contracts

Accessibility is an engineering contract, not a post-launch audit checklist. Every interactive primitive must have deterministic contrast, keyboard navigation, focus management, and assistive announcements.

## 1. WCAG 2.1 / 2.2 Relative Luminance Contrast

Relative luminance from linearized sRGB channels:

$$L = 0.2126 R + 0.7152 G + 0.0722 B$$
$$\text{CR} = \frac{L_{\text{lighter}} + 0.05}{L_{\text{darker}} + 0.05}$$

| Requirement | WCAG AA | WCAG AAA |
| --- | --- | --- |
| Normal body text (< 24px / < 18.67px bold) | 4.5 : 1 | 7.0 : 1 |
| Large text (>= 24px or >= 18.67px bold) | 3.0 : 1 | 4.5 : 1 |
| UI controls, borders, focus rings, icons | 3.0 : 1 | — |

## 2. APCA (Accessible Perceptual Contrast Algorithm)

WCAG 2.x treats dark-on-light and light-on-dark identically and over-penalizes saturated hues while under-flagging illegible dark-mode pairs. APCA-W3 (0.0.98G-4g) outputs a polarity-aware **Lightness Contrast ($L_c$)** score from `-108` (light text on dark background) to `+106` (dark text on light background):

| Use Case | Minimum `|Lc|` Target |
| --- | --- |
| Fluent body copy (14–16px, weight 400) | `|Lc| >= 75` |
| Content / secondary text, subheadings | `|Lc| >= 60` |
| Large display headings (>= 24px) & UI control labels | `|Lc| >= 45` |
| Non-essential placeholders, subtle dividers | `|Lc| >= 30` |

Always verify **both** WCAG 2.2 AA (compliance floor) and APCA `|Lc|` (perceptual readability, especially in dark mode).

## 3. Focus Management & Restoration

- Use `:focus-visible` so keyboard users always see a high-contrast ring (`2px solid`, `2px` offset) without flashing rings on mouse clicks.
- **Modal dialogs & drawers:** Trap focus inside the open surface, mark background siblings `inert`, close on `Escape`, and **restore focus to the invoking trigger** on close.
- **Non-modal popovers:** Return focus to the trigger when dismissed via `Escape`, but let outside clicks move focus naturally to the clicked target.

## 4. Roving Tabindex for Composite Widgets

Composite controls (tabs, toolbars, menu lists, radio groups, segmented controls) expose **one** tab stop (`tabindex="0"`) for the active item and `tabindex="-1"` for siblings:
- Arrow keys (`ArrowLeft/Right` or `ArrowUp/Down`) move focus and update `tabindex`.
- `Home` / `End` jump to first/last enabled item.
- Skip disabled items during arrow traversal.

## 5. Touch Targets (WCAG 2.2 + Coarse Pointers)

- **WCAG 2.2 AA floor:** `24 × 24px` minimum target size.
- **Ergonomic touch target:** `>= 44 × 44px` on coarse pointers (`@media (pointer: coarse)`).
- **Visual-vs-hit separation:** Keep compact 20px icons visually crisp while expanding the clickable hit box with an invisible pseudo-element (`::after { inset: -10px; }`).

## 6. Live Region Announcements

- Keep a persistent `aria-live="polite"` `aria-atomic="true"` container mounted in the DOM and update its text content when async operations complete (toasts, save confirmations, filter counts).
- Reserve `aria-live="assertive"` / `role="alert"` for urgent blocking errors only.
- Never announce every keystroke during live search; debounce announcements (e.g., `"12 results for button"` after 300ms idle).
