# Issue Plan Conventions

## Issue structure

Every issue created by `issue-plan` has four sections:

1. **Context & Goal** — why this work exists; the outcome we want
2. **Approach** — simplest correct implementation path, informed by codebase read
3. **Tasks** — `- [ ]` checkboxes; Claude ticks these off as it works
4. **Acceptance Criteria** — written first; defines "done"

## Direction changes

When the approach changes mid-work:
- **Do not rewrite the issue body** — it's the original plan, leave it intact
- **Append a comment** explaining the decision:
  ```bash
  gh issue comment {number} --body "**Decision:** Switched from X to Y because Z. Tasks updated."
  ```
- Update the Tasks checklist in the body if needed via `gh issue edit`

This keeps the issue body as the plan and comments as the decision log.

## Scope discipline

One issue = one branch = one PR. If the request would require more than one branch:
- Split into multiple issues
- Scope the current issue to the first deliverable only
- Create the follow-on issue(s) separately (can be in Backlog milestone)

## Issue type

Exactly one type per issue, reflected in the title prefix:
- `feat:` — new capability or enhancement
- `bugfix:` — something broken, non-urgent
- `hotfix:` — production broken, must ship immediately

No `chore` issues — maintenance work uses `feat` or `bugfix` as appropriate.

## Milestone assignment

Every issue must have a milestone:
- A release milestone (e.g. `v1.0`) for scheduled work
- `Backlog` for exploratory or not-yet-scheduled work
- Never leave milestone blank — it's how issues appear on the Roadmap

## Hook behavior

**`issue-template-guard`** — PreToolUse hook, fires before every `gh issue create`.
- Requires `--title` to start with `feat:`, `bugfix:`, or `hotfix:`
- Validates `--body` has the required sections for that type
- Requires at least one `- [ ]` task checkbox
- Blocking (exit 2) — Claude must fix and retry

**`issue-plan-checklist`** — Stop hook, fires when Claude stops while on `main`.
- Checks the most recently created issue (within last 10 min) for a milestone and assignee
- Non-blocking (exit 0) — warns only, does not halt execution
