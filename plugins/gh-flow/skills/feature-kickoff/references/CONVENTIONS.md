# Feature Kickoff Conventions

## Branch naming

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
