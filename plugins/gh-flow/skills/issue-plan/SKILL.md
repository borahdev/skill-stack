---
name: issue-plan
description: >
  JIT issue scoping with lean-coding discipline, before feature-kickoff creates
  the branch. Use when the user describes something they want to build or fix
  but hasn't created a GitHub issue yet. Trigger on phrases like "plan this
  feature", "scope this issue", "create an issue for", "I want to build X",
  "plan the work for", "write up the issue". Runs before feature-kickoff —
  issue-plan produces the issue number that feature-kickoff uses to name the branch.
---

# Issue plan

## Purpose

Produce a well-scoped GitHub Issue using lean-coding discipline — right before
branching, not days ahead. The issue body is the plan. Claude reads it at the
start of the session, ticks off tasks as it works, and appends comments when
direction changes. No PLAN.md anywhere.

## Workflow

### Step 1: Understand the request

Ask clarifying questions if the scope is ambiguous. At most 2 targeted questions —
only ones that would materially change the approach or type classification.

### Step 2: Classify the type

Determine which of the three GitHub Flow types applies:

| Type | When to use | Template |
|---|---|---|
| `feat` | New capability, enhancement, anything additive | `${CLAUDE_PROJECT_DIR}/.github/ISSUE_TEMPLATE/feat.md` |
| `bugfix` | Something broken that should work | `${CLAUDE_PROJECT_DIR}/.github/ISSUE_TEMPLATE/bugfix.md` |
| `hotfix` | Production is broken, fix must go out immediately | `${CLAUDE_PROJECT_DIR}/.github/ISSUE_TEMPLATE/hotfix.md` |

Read the matching template file now — the body you write in Step 5 must follow its structure.

### Step 3: Read relevant codebase

Before writing the issue body, explore the affected area:
- Identify files likely to change
- Find existing patterns and utilities to reuse
- Surface constraints (APIs, schema, test coverage gaps)

This codebase read is what makes the Approach section accurate rather than generic.

### Step 4: Scope the issue — lean-coding discipline

Write **Acceptance Criteria first**, then derive Tasks from them.

Rules:
- One branch's worth of tasks only — push back if the request spans multiple PRs
- Approach uses the simplest correct solution, not a designed-for-the-future one
- No over-engineering: if a naive implementation exists, prefer it
- Tasks must be checkboxes `- [ ]` — Claude will tick them as it works

### Step 5: Write the draft

Fill in the template read in Step 2 with content derived from steps 1–4, then write it to `.claude/issue-draft.md`:

```
# {type}: {short description}

{filled-in template body}
```

The first line (`# type: description`) becomes the issue title. Everything after becomes the body.

If no template file exists for the type, the body must at minimum cover: context/goal, approach, tasks (`- [ ]`), and acceptance criteria.

Write the draft to `.claude/issue-draft.md` — no gate, no hook. Tell the user it's ready to review and edit at `.claude/issue-draft.md`.

### Step 6: Create the issue

When the user confirms they're happy with the draft, write the sentinel file `.claude/issue-create` (content: empty string). The `ask` permission gates this Write — the user approves it — and the `PostToolUse` hook fires immediately after, running `create-issue-from-draft.ts`. Both files are deleted on success.

## Project setup (one-time)

Two entries are required in the consuming project before the draft workflow is usable:

**1. `.claude/settings.json` — gate the sentinel write behind an approval prompt:**

```json
{
  "permissions": {
    "ask": ["Write(**/.claude/issue-create)"]
  }
}
```

This is the approval moment: the user has already reviewed and edited the draft, then confirms creation here. The hook fires automatically after approval — hooks bypass the permission system, so the gate is on the sentinel Write, not the hook command.

**2. `.gitignore` — keep drafts out of version control:**

```
.claude/issue-draft.md
.claude/issue-create
```

If the user hasn't done these steps, tell them before running the draft workflow.

## What you handle

- Asking at most 2 clarifying questions before writing the issue
- Reading the codebase to write an accurate Approach section
- Pushing back on scope that spans more than one branch
- Writing Acceptance Criteria before Tasks

See `references/CONVENTIONS.md` for issue structure and direction-change patterns.
