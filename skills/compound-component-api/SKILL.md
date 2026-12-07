---
name: compound-component-api
description: Design composable multi-part React primitives using scoped Context instead of monolithic config props.
category: components-and-react
tags: [react-19, compound-components, context, apis]
---

# Compound Component API

## When to use
Use for multi-part widgets like Tabs, Accordion, Dialog, Popover, Select, and Menu.

## Rules
1. Export cohesive sub-components (`Root`, `Trigger`, `Content`, `Item`) that share state through a private React Context.
2. Throw a clear dev-only error when a sub-component renders outside its `Root` provider.
3. Accept `ref` directly as a prop (React 19) on every sub-component that renders a DOM element.
4. Expose state on the DOM via `data-state`, `data-disabled`, and `data-orientation` so consumers can style with CSS Modules or Tailwind without prop drilling.

## Verification
- Confirm consumers can reorder, wrap, or omit optional sub-components without breaking ARIA linkage.

## Performance Note
Split frequently changing state (active hover index) from stable dispatch/config callbacks into separate Contexts so static triggers do not re-render on every pointer move.