#!/usr/bin/env bun
/**
 * Claude Code PreToolUse:Bash hook — merge strategy enforcer.
 *
 * Ensures `gh pr merge` always uses `--squash --delete-branch` (team convention).
 * Blocks with corrected command if flags are missing.
 *
 * Exit codes:
 *   0 → allow (flags present or not a merge command)
 *   2 → block (missing required flags)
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

  const missing = getMissingMergeFlags(bashCommand);
  if (missing.length > 0) {
    const message = [
      `Missing required merge flags: ${missing.join(', ')}`,
      'Team convention requires squash merge with branch deletion.',
      '',
      `Use: ${buildCorrectedCommand(bashCommand, missing)}`,
    ].join('\n');
    console.error(message);
    process.exit(2);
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
 * Check which required flags are missing from the merge command.
 */
export function getMissingMergeFlags(command: string): string[] {
  const missing: string[] = [];

  if (!command.includes('--squash')) {
    missing.push('--squash');
  }

  if (!command.includes('--delete-branch')) {
    missing.push('--delete-branch');
  }

  return missing;
}

/**
 * Build a corrected command with missing flags appended.
 */
export function buildCorrectedCommand(command: string, missingFlags: string[]): string {
  return `${command.trim()} ${missingFlags.join(' ')}`;
}
