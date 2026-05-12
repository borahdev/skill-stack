---
name: feature-kickoff
description: >
  Create a feature branch for an existing GitHub issue in a GitHub Flow workflow.
  Use when the user has an issue number and wants to start a branch. Trigger on
  phrases like "start a new feature", "kick off work on", "begin a task", "new
  branch for", "set up a feature branch", "branch for issue #N". Always runs
  after issue-plan — issue-plan produces the issue number this skill uses.
  Uses gh CLI exclusively — no browser needed.
---

# Feature kickoff

## Workflow

1. Create a feature branch from up-to-date main
   ```bash
   git checkout main && git pull origin main
   git checkout -b feature/42-add-user-auth
   ```

2. Push the branch
   ```bash
   git push -u origin feature/42-add-user-auth
   ```

## What you handle

- Choosing the right branch slug from the issue title
- Ensuring main is up to date before branching

See `references/CONVENTIONS.md` for branch naming rules and hook behavior.
