---
name: release-tag
description: >
  Create releases and tags for a GitHub repository following GitHub Flow. Use
  when the user wants to tag a release, create a GitHub Release, generate
  release notes, bump a version, or manage any part of the release lifecycle.
  Trigger on phrases like "create a release", "tag a version", "ship a release",
  "bump the version", "release notes", "cut a release", "publish v1.2.0".
  Uses gh CLI for all release operations.
---

# Release tag

## Workflow

1. Ensure main is clean and current
   ```bash
   git checkout main && git pull origin main && git status
   ```

2. Create and push an annotated tag
   ```bash
   git tag -a v1.2.0 -m "Release v1.2.0"
   git push origin v1.2.0
   ```

3. Create GitHub Release with auto-generated notes
   ```bash
   gh release create v1.2.0 --generate-notes --title "v1.2.0"
   ```

## What you handle

- Deciding major vs minor vs patch bump (semantic understanding)
- Writing release notes in clear, user-facing language

See `references/CONVENTIONS.md` for semver rules and hook behavior.
