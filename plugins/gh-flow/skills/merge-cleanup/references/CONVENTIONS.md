# Merge Cleanup Conventions

## Merge strategy

This team uses **squash merge** for all feature branches. Keeps main history clean — one commit per feature.

## What hooks enforce automatically

- `gh pr merge` is blocked if CI checks are failing or pending
- `--squash` flag is auto-added if missing (team convention)
- `--delete-branch` is auto-added for cleanup
- PRs with "changes requested" review status cannot be merged
- On completion: must be on main, main up to date, all feature branches deleted
