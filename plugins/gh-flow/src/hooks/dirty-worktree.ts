#!/usr/bin/env bun
/**
 * Claude Code PreToolUse:Bash hook — dirty worktree blocker.
 *
 * Blocks `git tag` and `gh release create` commands if there are
 * uncommitted changes. Prevents releasing uncommitted code.
 *
 * Exit codes:
 *   0 → allow (clean worktree or not a tag/release command)
 *   2 → block (dirty worktree)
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

  if (!isTagOrReleaseCommand(bashCommand)) {
    process.exit(0);
  }

  try {
    const result = await Bun.$`git status --porcelain`.quiet();
    const output = result.text().trim();

    if (output.length > 0) {
      const fileCount = output.split('\n').length;
      const message = [
        `Cannot tag/release with ${fileCount} uncommitted change(s).`,
        'Commit or stash all changes before tagging:',
        '  git add -A && git commit -m "..."',
        '  # or',
        '  git stash',
      ].join('\n');
      console.error(message);
      process.exit(2);
    }
  } catch {
    process.exit(0);
  }

  process.exit(0);
}

/**
 * Detect if a command is a tag or release creation command.
 */
export function isTagOrReleaseCommand(command: string): boolean {
  const cmd = stripQuotedArgs(command);
  return /git\s+tag\s/.test(cmd) || /gh\s+release\s+create/.test(cmd);
}
