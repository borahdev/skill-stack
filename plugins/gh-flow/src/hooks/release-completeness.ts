#!/usr/bin/env bun
/**
 * Claude Code Stop hook — release completeness check.
 *
 * Verifies after a release flow:
 *   1. Tag exists on remote
 *   2. GitHub Release was created
 *   3. Release has a non-empty body
 *
 * Self-scoping: only runs when on main and a recent tag matches semver.
 *
 * Exit codes:
 *   0 → all checks pass (or not in release context)
 *   2 → release incomplete
 */

if (import.meta.main) {
  try {
    // Self-scoping: only on main
    const branchResult = await Bun.$`git branch --show-current`.quiet();
    const currentBranch = branchResult.text().trim();
    if (currentBranch !== 'main' && currentBranch !== 'master') {
      process.exit(0);
    }

    // Find the latest local tag
    const latestTag = await getLatestTag();
    if (!latestTag) {
      process.exit(0);
    }

    const issues = await verifyRelease(latestTag);
    if (issues.length > 0) {
      const message = [
        `Release incomplete for ${latestTag}:`,
        ...issues.map(item => `  - ${item}`),
        '',
        'Please complete the release.',
      ].join('\n');
      console.error(message);
      console.log(message);
      process.exit(2);
    }
  } catch {
    process.exit(0);
  }

  process.exit(0);
}

/**
 * Get the latest semver tag from local git.
 */
export async function getLatestTag(): Promise<string | null> {
  try {
    const result = await Bun.$`git tag --list --sort=-v:refname`.quiet();
    const tags = result.text().trim().split('\n').filter(Boolean);
    return tags[0] ?? null;
  } catch {
    return null;
  }
}

/**
 * Verify release completeness for a given tag.
 * Returns a list of issues (empty if all pass).
 */
export async function verifyRelease(tag: string): Promise<string[]> {
  const issues: string[] = [];

  // Check tag exists on remote
  try {
    const result = await Bun.$`git ls-remote --tags origin ${tag}`.quiet();
    if (!result.text().trim()) {
      issues.push(`Tag ${tag} not pushed to remote — run \`git push origin ${tag}\``);
    }
  } catch {
    issues.push(`Could not verify tag ${tag} on remote`);
  }

  // Check GitHub Release exists with body
  try {
    const result = await Bun.$`gh release view ${tag} --json body`.quiet();
    const data = JSON.parse(result.text().trim());
    if (!data.body || data.body.trim().length === 0) {
      issues.push('GitHub Release has no body — add release notes');
    }
  } catch {
    issues.push(`GitHub Release not found for ${tag} — create with \`gh release create ${tag}\``);
  }

  return issues;
}
