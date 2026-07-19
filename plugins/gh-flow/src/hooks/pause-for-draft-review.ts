#!/usr/bin/env bun
/**
 * PreToolUse hook — fires before the issue-create sentinel is written.
 * Escalates to the user so they can review/edit .claude/gh-flow/issue-draft.md
 * before the PostToolUse hook creates the GitHub issue.
 */

console.log(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'ask',
      permissionDecisionReason:
        'Review .claude/gh-flow/issue-draft.md before the issue is created. Edit it if needed, then approve.',
    },
  })
);
