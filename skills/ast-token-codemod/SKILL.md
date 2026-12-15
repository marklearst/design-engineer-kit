---
name: ast-token-codemod
description: Write safe, idempotent AST transforms to rename CSS custom properties, token imports, and React props.
category: tooling-perf-and-ai-ui
tags: [codemod, ast, tokens, migrations]
---

# AST Token Codemod

## When to use
Use whenever a design system ships a breaking token or component prop rename across multiple apps.

## Rules
1. Parse CSS with PostCSS (or Lightning CSS visitor) and JS/TSX with Acorn/ts-morph; never use global regex replace on source trees.
2. Build a deterministic mapping table (`oldToken -> newToken`) directly from the DTCG token diff output.
3. Keep transforms strictly idempotent: a second run over already-migrated files must produce zero diff.
4. Flag dynamic expressions (`var(--color-${tier})`) in a structured manual-review report instead of guessing.

## Verification
- Run fixture tests covering CSS Modules, inline style objects, TS token imports, and comment strings that must stay untouched.

## Dry-Run Contract
Always run `--dry` first and print:
- files scanned
- files modified
- token replacements applied
- skipped dynamic references requiring manual review