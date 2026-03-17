---
name: merge-cleanup
description: >
  Merge an approved pull request and clean up branches in a GitHub Flow workflow.
  Use when the user wants to merge a PR, delete a feature branch, clean up stale
  branches, or do post-merge housekeeping. Trigger on phrases like "merge the PR",
  "squash and merge", "merge this into main", "delete the branch", "clean up
  branches", "post-merge", "the PR is approved", "ship it". Uses gh CLI and git.
---

# Merge cleanup

Merge the PR, clean up branches, get back to a clean main.

## Workflow

1. **Verify CI is green**
   ```bash
   gh pr checks
   ```

2. **Squash merge with branch deletion**
   ```bash
   gh pr merge --squash --delete-branch
   ```

3. **Switch to main and pull**
   ```bash
   git checkout main
   git pull origin main
   ```

4. **Delete local feature branch**
   ```bash
   git branch -d feature/42-add-user-auth
   ```

5. **Prune stale remote tracking branches**
   ```bash
   git fetch --prune
   ```

## Merge strategy

This team uses **squash merge** for all feature branches. This keeps the main
branch history clean — one commit per feature, with a descriptive message.

## What hooks enforce automatically

- `gh pr merge` is blocked if CI checks are failing or pending
- `--squash` flag is auto-added if missing (team convention)
- `--delete-branch` is auto-added for cleanup
- PRs with "changes requested" review status cannot be merged
- On completion: must be on main, main up to date, all feature branches deleted

## What you handle

- Writing the squash commit message (summarizing the branch)
- Deciding if review feedback has been adequately addressed
- Choosing to override merge strategy when appropriate