#!/usr/bin/env bun
/**
 * Claude Code PreToolUse:Bash hook — stale-main guard.
 *
 * Ensures local main is up-to-date with origin before creating a feature branch.
 * Only triggers on `git checkout -b` / `git switch -c` commands.
 *
 * Exit codes:
 *   0 → allow the command to run
 *   2 → block the command; stderr is sent back to Claude as an instruction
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

  if (!isBranchCreationCommand(bashCommand)) {
    process.exit(0);
  }

  try {
    // Fetch latest from origin
    await Bun.$`git fetch origin`.quiet();

    // Count how many commits local is behind origin/main
    const result = await Bun.$`git rev-list --count HEAD..origin/main`.quiet();
    const behindCount = parseInt(result.text().trim(), 10);

    if (behindCount > 0) {
      const message = [
        `Local branch is behind origin/main by ${behindCount} commit(s).`,
        'Pull the latest changes before creating a new branch:',
        '  git pull origin main',
      ].join('\n');
      console.error(message);
      process.exit(2);
    }
  } catch {
    // If fetch or rev-list fails (e.g. no remote), allow through
    process.exit(0);
  }

  process.exit(0);
}

/**
 * Detect if a bash command is a branch-creation command.
 */
export function isBranchCreationCommand(command: string): boolean {
  return /git\s+(checkout\s+-b|switch\s+-c)\s+/.test(stripQuotedArgs(command));
}
