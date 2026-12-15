---
name: controlled-uncontrolled-state
description: Support both controlled (value/onChange) and uncontrolled (defaultValue) modes in stateful primitives.
category: components-and-react
tags: [react-19, state, hooks, primitives]
---

# Controlled & Uncontrolled State

## When to use
Use for every stateful primitive: Disclosure, Tabs, Slider, Dialog, Switch, and Combobox.

## Rules
1. Support `value` + `onValueChange` (controlled) and `defaultValue` (uncontrolled) with identical behavior.
2. Warn once in development if a component switches between controlled and uncontrolled across renders.
3. Keep the latest `onValueChange` callback fresh without forcing consumers to memoize with `useCallback`.
4. Never fire `onValueChange` if the next value equals the current value (`Object.is`).

## Verification
- Unit-test both controlled and uncontrolled usage, including external state resets and rapid toggles.

## Hook Signature
```ts
export function useControllableState<T>(params: {
  value?: T;
  defaultValue: T;
  onChange?: (next: T) => void;
}): readonly [T, (next: T) => void];
```