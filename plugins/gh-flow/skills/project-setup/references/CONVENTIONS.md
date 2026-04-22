# Project Setup Conventions

## Three-layer planning model

This setup enables a three-layer system:

| Layer | Tool | Changes when? |
|---|---|---|
| Roadmap (direction) | GitHub Milestones + Projects Roadmap view | Quarterly or on major pivot |
| Planning (scope) | JIT GitHub Issues — one per branch, written just before branching | During active work, freely |
| Execution (tasks) | Checklist `- [ ]` inside the issue | Claude ticks off as it works |

The roadmap is owned by the developer, not Claude. Milestones hold release phases.
Issues are JIT — scoped right before branching, one branch's worth of work.
Claude reads one issue at a time; it never sees the roadmap.

## Label taxonomy

**Type labels** (feat / bugfix / hotfix) map 1:1 to branch types and are mutually exclusive.
No `chore` label — maintenance work uses one of the three branch types plus GitHub's
built-in labels (`dependencies`, `documentation`, etc.) for extra specificity.

**Priority labels** (priority:high / priority:medium / priority:low) are optional and
can be added to any issue.

## `.github/metadata.json`

Written by `project-setup`, read by any skill that needs project context. Contains:
- `projectNumber` — the GitHub Projects v2 project number
- `projectUrl` — direct URL to the project board
- `owner` — the GitHub username or org that owns the project
- `repo` — full `owner/repo` slug

If this file is absent, `issue-plan` skips the project item-add step silently.
Do not delete this file — it is the shared config for all gh-flow skills.

## Idempotency

`project-setup` is safe to re-run. `gh label create` will error on duplicates but
Claude should catch and ignore those errors, continuing with the remaining steps.
