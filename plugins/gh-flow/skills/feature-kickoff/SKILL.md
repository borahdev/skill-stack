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

Start every piece of work with a GitHub issue and a properly named branch.

## Workflow

1. **Create a GitHub issue** with a clear title and description
   ```bash
   gh issue create --title "Add user authentication" --body "..." --label enhancement --assignee @me
   ```

2. **Create a feature branch** from up-to-date main
   ```bash
   git checkout main && git pull origin main
   git checkout -b feature/42-add-user-auth
   ```

3. **Push the branch** to establish the remote tracking
   ```bash
   git push -u origin feature/42-add-user-auth
   ```

## Branch naming convention

Format: `type/issue-number-short-description`

- **type**: `feature/`, `bugfix/`, or `hotfix/`
- **issue number**: the GitHub issue number for traceability
- **description**: lowercase kebab-case, 2-5 words

Examples:
- `feature/42-add-user-auth`
- `bugfix/87-fix-login-redirect`
- `hotfix/91-patch-csrf-token`

## What hooks enforce automatically

- Branch names are validated against the naming convention (regex, instant)
- If main is behind origin, `git pull` is auto-prepended to the branch command
- On completion: issue must exist with labels and assignee, branch must be pushed

## What you handle

- Writing meaningful issue titles and descriptions
- Choosing the right branch slug from a vague user request
- Selecting appropriate labels