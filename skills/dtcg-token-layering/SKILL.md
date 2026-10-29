---
name: dtcg-token-layering
description: Structure W3C DTCG tokens across primitive, semantic, and component layers without leaking raw values.
category: tokens-and-systems
tags: [dtcg, tokens, architecture, aliases]
---

# DTCG Token Layering

## When to use
Use when creating a new token system, refactoring raw CSS variables into W3C DTCG JSON, or reviewing token PRs.

## Rules
1. **Primitives (`primitive.*`)** hold raw, context-free values: OKLCH color ramps, spacing steps, font families, and timing curves. Never reference primitives directly in feature CSS.
2. **Semantics (`semantic.*` or `color.*`, `space.*`)** map intent to primitives (`{primitive.neutral.950}`). Theme switches happen strictly at this layer.
3. **Component tokens (`button.bg.solid`)** alias semantic tokens only when a component needs an independent override surface.
4. Declare `$type` on each group or leaf token and keep alias chains <= 3 hops.

## Example
```json
{
  "primitive": {
    "neutral": {
      "950": { "$type": "color", "$value": "oklch(0.14 0.005 260)" }
    }
  },
  "color": {
    "surface": {
      "canvas": { "$type": "color", "$value": "{primitive.neutral.950}" }
    }
  }
}
```

## Verification
- Zero hex/rgb/px literals outside `primitive.*`.
- Every alias resolves to a leaf of matching `$type`.
- Light and dark semantic files export the exact same key set.

## Paired Agent
Run alongside `agents/token-architect.md` during schema reviews and breaking-change checks.
