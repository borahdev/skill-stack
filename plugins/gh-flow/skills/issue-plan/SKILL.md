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

Tell the user the draft is at `.claude/issue-draft.md` and ask them to review it. Once they confirm they're happy with the draft, call the Bash tool with:

```bash
bun $CLAUDE_PLUGIN_ROOT/src/hooks/create-issue-from-draft.ts
```

Do not print this command for the user to run themselves — call it via the Bash tool. Claude Code will show an approval prompt before executing it (because of the `ask` permission). Wait for that approval before proceeding to Step 6.

### Step 6: Output

The script prints the issue URL. Share it with the user:

```
Issue #42 ready: https://github.com/{owner}/{repo}/issues/42
Run `feature-kickoff` to create the branch.
```


## Project setup (one-time)

Two entries are required in the consuming project before the draft workflow is usable:

**1. `.claude/settings.json` — gate the create script behind an approval prompt:**

```json
{
  "permissions": {
    "ask": ["Bash(bun */create-issue-from-draft.ts)"]
  }
}
```

This ensures Claude Code always asks for explicit approval before creating an issue, even if `Bash` is broadly auto-allowed elsewhere.

**2. `.gitignore` — keep drafts out of version control:**

```
.claude/issue-draft.md
```

If the user hasn't done these steps, tell them before running the draft workflow.

## What you handle

- Asking at most 2 clarifying questions before writing the issue
- Reading the codebase to write an accurate Approach section
- Pushing back on scope that spans more than one branch
- Writing Acceptance Criteria before Tasks

See `references/CONVENTIONS.md` for issue structure and direction-change patterns.
