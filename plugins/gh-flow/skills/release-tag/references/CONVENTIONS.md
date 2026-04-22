# Release Tag Conventions

## Semantic versioning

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
