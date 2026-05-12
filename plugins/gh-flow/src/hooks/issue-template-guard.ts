#!/usr/bin/env bun
/**
 * Claude Code PreToolUse:Bash hook — issue template guard.
 *
 * Fires before `gh issue create`. Validates that the title uses a type prefix
 * and that the body follows the template structure (required sections
 * and at least one task checkbox). Blocks with exit 2 if not.
 *
 * Exit codes:
 *   0 → valid, allow through
 *   2 → template not followed; stderr instructs Claude to fix and retry
 */

import { stripQuotedArgs } from './utils';

const ISSUE_TYPES = ['feat', 'bugfix', 'hotfix'];

/** Required section headings per issue type. */
const REQUIRED_SECTIONS: Record<string, string[]> = {
  feat:   ['## Context & Goal', '## Approach', '## Tasks', '## Acceptance Criteria'],
  bugfix: ['## Bug Description', '## Steps to Reproduce', '## Fix Tasks'],
  hotfix: ['## Impact & Urgency', '## Fix Scope', '## Tasks'],
};

if (import.meta.main) {
  const raw = await Bun.stdin.text();
  let command = '';
  try {
    command = JSON.parse(raw)?.tool_input?.command ?? '';
  } catch {
    process.exit(0);
  }

  if (!isIssueCreate(command)) process.exit(0);

  const violations = validate(command);
  if (violations.length > 0) {
    const message = [
      'Issue template not followed. Fix before creating the issue:',
      ...violations.map(v => `  - ${v}`),
      '',
      'Use the correct template structure from .github/ISSUE_TEMPLATE/<type>.yml.',
    ].join('\n');
    process.stderr.write(message + '\n');
    process.exit(2);
  }

  process.exit(0);
}

export function isIssueCreate(command: string): boolean {
  return /gh\s+issue\s+create/.test(stripQuotedArgs(command));
}

export function extractTypeFromTitle(command: string): string | null {
  // Match --title "feat: ..." or --title 'bugfix: ...' etc.
  const titleMatch = command.match(/--title[= ]["']?(feat|bugfix|hotfix):/);
  return titleMatch ? titleMatch[1]! : null;
}

export function extractBody(command: string): string {
  // Extract content inside --body "..." or --body $'...' or heredoc EOF
  const doubleQuote = command.match(/--body\s+"((?:[^"\\]|\\.)*)"/s);
  if (doubleQuote) return doubleQuote[1]!.replace(/\\n/g, '\n');

  const singleQuote = command.match(/--body\s+'((?:[^'\\]|\\.)*)'/s);
  if (singleQuote) return singleQuote[1]!;

  // heredoc: content between <<'EOF' and EOF
  const heredoc = command.match(/<<['"]?EOF['"]?\n([\s\S]*?)\nEOF/);
  if (heredoc) return heredoc[1]!;

  return '';
}

export function validate(command: string): string[] {
  const violations: string[] = [];

  const type = extractTypeFromTitle(command);
  if (!type) {
    violations.push(`Missing type prefix in title — start --title with one of: ${ISSUE_TYPES.map(t => t + ':').join(', ')}`);
    return violations; // can't check sections without knowing the type
  }

  const body = extractBody(command);
  if (!body) {
    violations.push('Missing --body — include the issue body using the template');
    return violations;
  }

  const required = REQUIRED_SECTIONS[type] ?? [];
  for (const section of required) {
    if (!body.includes(section)) {
      violations.push(`Body missing section: "${section}"`);
    }
  }

  if (!/- \[ \]/.test(body)) {
    violations.push('Body has no task checkboxes — add at least one "- [ ] ..." task');
  }

  return violations;
}
