---
name: token-breaking-change-diff
description: Classify token diffs into patch, minor, and major SemVer impacts before releasing design system updates.
category: tokens-and-systems
tags: [dtcg, semver, ci, breaking-changes]
---

# Token Breaking-Change Diff

## When to use
Use in PR review or CI whenever token JSON or generated CSS variables change.

## Rules
1. **Major (Breaking):** Deleting a token, renaming a token key without keeping a deprecated alias, changing `$type`, or changing units (`px` -> `rem`).
2. **Minor (Additive):** Adding new tokens, adding a new theme mode, or marking an existing token deprecated with a replacement alias.
3. **Patch (Safe):** Tuning a primitive value within contrast bounds or fixing a description.
4. Require a migration map (`oldPath -> newPath`) for every major rename so downstream codemods can run automatically.

## Verification
- Run an automated JSON diff between base branch and PR head; fail CI on unclassified removals.

## SemVer Matrix
| Change | Bump | Required Artifact |
| --- | --- | --- |
| New semantic token | Minor | Docs entry |
| Deprecated alias added | Minor | `$extensions.deprecated` metadata |
| Token removed or renamed | Major | Migration map + AST codemod |