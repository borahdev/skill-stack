#!/usr/bin/env bun
/**
 * Claude Code Stop hook — merge cleanup verification.
 *
 * After a merge-cleanup flow, verifies:
 *   1. Currently on main branch
 *   2. Main is up to date with origin
 *   3. No stale local feature branches remain
 *
 * Self-scoping: only runs when on the main branch (post-merge context).
 *
 * Exit codes:
 *   0 → all checks pass (or not in merge-cleanup context)
 *   2 → cleanup incomplete
 */

if (import.meta.main) {
  try {
    const branchResult = await Bun.$`git branch --show-current`.quiet();
    const currentBranch = branchResult.text().trim();

    // Self-scoping: only enforce on main (post-merge context)
    if (currentBranch !== 'main' && currentBranch !== 'master') {
      process.exit(0);
    }

    const issues = await verifyCleanup();
    if (issues.length > 0) {
      const message = [
        'Merge cleanup incomplete:',
        ...issues.map(item => `  - ${item}`),
        '',
        'Please complete the cleanup steps.',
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
 * Run all cleanup verification checks.
 * Returns a list of issues found (empty if all clean).
 */
export async function verifyCleanup(): Promise<string[]> {
  const issues: string[] = [];

  // Check main is up to date against last-known remote state (no fetch — avoids network hit on every Stop)
  try {
    const behindResult = await Bun.$`git rev-list --count HEAD..origin/main`.quiet();
    const behind = parseInt(behindResult.text().trim(), 10);
    if (behind > 0) {
      issues.push(`Main is behind origin by ${behind} commit(s) — run \`git pull origin main\``);
    }
  } catch {
    // Can't check, skip
  }

  // Check for stale local feature branches
  try {
    const branchResult = await Bun.$`git branch`.quiet();
    const branches = parseBranches(branchResult.text());
    const staleBranches = branches.filter(
      b => b.startsWith('feature/') || b.startsWith('bugfix/') || b.startsWith('hotfix/')
    );
    if (staleBranches.length > 0) {
      issues.push(
        `Stale local branches: ${staleBranches.join(', ')} — delete with \`git branch -d <branch>\``
      );
    }
  } catch {
    // Can't check, skip
  }

  return issues;
}

/**
 * Parse `git branch` output into a list of branch names.
 */
export function parseBranches(output: string): string[] {
  return output
    .split('\n')
    .map(line => line.replace(/^\*?\s+/, '').trim())
    .filter(Boolean);
}
