#!/usr/bin/env bun
/**
 * Claude Code PreToolUse:Bash hook — CI status gate.
 *
 * Blocks `gh pr merge` if any CI checks are failing or pending.
 *
 * Exit codes:
 *   0 → allow (CI green or not a merge command)
 *   2 → block (CI checks failing/pending)
 */

import { stripQuotedArgs } from './utils';

if (import.meta.main) {
  const raw = await Bun.stdin.text();

  let bashCommand = '';
  try {
    const input = JSON.parse(raw);
    bashCommand = input?.tool_input?.command ?? '';
  } catch {
    process.exit(0);
  }

  if (!isMergeCommand(bashCommand)) {
    process.exit(0);
  }

  try {
    const prNumber = extractPrNumber(bashCommand);
    const args = prNumber ? `${prNumber} --json name,state` : '--json name,state';
    const result = await Bun.$`gh pr checks ${{ raw: args }}`.quiet();
    const checks: { name: string; state: string }[] = JSON.parse(result.text().trim());

    const failing = checks.filter(c => c.state !== 'SUCCESS' && c.state !== 'SKIPPED');
    if (failing.length > 0) {
      const names = failing.map(c => `  - ${c.name}: ${c.state}`).join('\n');
      const message = [
        'CI checks must pass before merging:',
        names,
        '',
        'Wait for checks to complete or fix failures.',
      ].join('\n');
      console.error(message);
      process.exit(2);
    }
  } catch {
    // If gh pr checks fails (e.g. no checks configured), allow through
    process.exit(0);
  }

  process.exit(0);
}

/**
 * Detect if a command is a `gh pr merge` command.
 */
export function isMergeCommand(command: string): boolean {
  return /gh\s+pr\s+merge/.test(stripQuotedArgs(command));
}

/**
 * Extract PR number from a merge command, if present.
 * e.g. "gh pr merge 42 --squash" → "42"
 */
export function extractPrNumber(command: string): string | null {
  const match = command.match(/gh\s+pr\s+merge\s+(\d+)/);
  return match?.[1] ?? null;
}
