---
name: polymorphic-slot-pattern
description: Merge props, refs, event handlers, and classNames cleanly via Slot/asChild without wrapper DOM nodes.
category: components-and-react
tags: [react-19, slot, asChild, composition]
---

# Polymorphic Slot Pattern

## When to use
Use when a styled primitive (Button, Trigger, MenuItem) must render as a router `<Link>`, `<a>`, or custom element without adding invalid nested interactive DOM.

## Rules
1. Prefer `asChild` (or a `render` prop) over TypeScript-heavy generic `as` props that slow down typechecking.
2. Merge `className` (concatenate), `style` (shallow merge with child winning), and event handlers (invoke child first, then slot handler unless `defaultPrevented`).
3. Compose both parent and child `ref` callbacks cleanly and support React 19 ref cleanup functions.
4. Assert in dev mode that `asChild` receives a single valid React element, not a fragment or array.

## Verification
- Render `<Button asChild><a href="/docs">Docs</a></Button>` and confirm only one `<a>` node exists in the DOM with both refs attached.

## Edge Cases to Test
- Child defines its own `onClick` that calls `e.preventDefault()`: parent handler must respect it.
- Both parent and child pass `ref`: verify both receive the mounted DOM node and clean up on unmount.
- Child is a React 19 function component accepting `ref` as a prop: avoid reading deprecated `element.ref` warnings.
