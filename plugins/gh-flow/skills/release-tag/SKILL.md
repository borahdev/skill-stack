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

Tag a version, create a GitHub Release, and ship it.

## Workflow

1. **Ensure main is clean and current**
   ```bash
   git checkout main
   git pull origin main
   git status  # must be clean
   ```

2. **Create an annotated tag**
   ```bash
   git tag -a v1.2.0 -m "Release v1.2.0"
   ```

3. **Push the tag**
   ```bash
   git push origin v1.2.0
   ```

4. **Create GitHub Release with auto-generated notes**
   ```bash
   gh release create v1.2.0 --generate-notes --title "v1.2.0"
   ```

## Version format (Semantic Versioning)

All versions follow semver with a `v` prefix:

- **Major** (`v2.0.0`): breaking changes
- **Minor** (`v1.1.0`): new features, backwards compatible
- **Patch** (`v1.0.1`): bug fixes only
- **Pre-release** (`v1.1.0-beta.1`): pre-release versions

## What hooks enforce automatically

- Version strings validated against semver format (regex, instant)
- Version must be strictly greater than the latest existing tag
- `v` prefix auto-added if missing
- Cannot tag with uncommitted changes (dirty worktree blocked)
- Must be on main branch
- Main must be up to date with origin
- On completion: tag on remote, GitHub Release exists with a body

## What you handle

- Deciding major vs minor vs patch bump (semantic understanding)
- Writing release notes in clear, user-facing language
- Generating the GitHub Release body narrative