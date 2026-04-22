---
name: feature-kickoff
description: >
  Bootstrap a new feature or bugfix in a GitHub Flow workflow. Use when the user
  wants to start working on something new — creating an issue, spinning up a
  feature branch, or both. Trigger on phrases like "start a new feature",
  "create an issue and branch", "kick off work on", "begin a task", "new branch
  for", "set up a feature branch". Uses gh CLI exclusively — no browser needed.
---

# Feature kickoff

## Workflow

1. Create a GitHub issue
   ```bash
   gh issue create --title "..." --body "..." --label enhancement --assignee @me
   ```

2. Create a feature branch from up-to-date main
   ```bash
   git checkout main && git pull origin main
   git checkout -b feature/42-add-user-auth
   ```

3. Push the branch
   ```bash
   git push -u origin feature/42-add-user-auth
   ```

## What you handle

- Writing meaningful issue titles and descriptions
- Choosing the right branch slug from a vague user request
- Selecting appropriate labels

See `references/CONVENTIONS.md` for branch naming rules and hook behavior.
