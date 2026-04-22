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

## Workflow

1. Verify CI is green
   ```bash
   gh pr checks
   ```

2. Squash merge with branch deletion
   ```bash
   gh pr merge --squash --delete-branch
   ```

3. Switch to main and pull
   ```bash
   git checkout main && git pull origin main
   ```

4. Delete local branch and prune
   ```bash
   git branch -d feature/42-add-user-auth
   git fetch --prune
   ```

## What you handle

- Writing the squash commit message (summarizing the branch)
- Deciding if review feedback has been adequately addressed
- Choosing to override merge strategy when appropriate

See `references/CONVENTIONS.md` for merge strategy and hook behavior.
