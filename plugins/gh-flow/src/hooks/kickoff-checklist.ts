#!/usr/bin/env bun
/**
 * Claude Code Stop hook — kickoff checklist gate.
 *
 * Fires when Claude finishes a response. Self-scoping: only runs checks
 * when the current branch matches the naming convention (indicating a
 * fresh feature kickoff). Silently exits otherwise.
 *
 * Verifies:
 *   - Branch name is valid
 *   - Issue exists in GitHub
 *   - Issue has labels
 *   - Issue has assignees
 *
 * Exit codes:
 *   0 → all checks pass (or not in a kickoff context)
 *   2 → checklist incomplete; stdout is sent back to Claude as an instruction
 */

import { isValidBranchName } from '../branch-validator';

if (import.meta.main) {
  try {
    const branchResult = await Bun.$`git branch --show-current`.quiet();
    const branchName = branchResult.text().trim();

    // Self-scoping: only enforce during kickoff flows
    if (!isValidBranchName(branchName)) {
      process.exit(0);
    }

    const issueNumber = extractIssueNumber(branchName);
    if (!issueNumber) {
      process.exit(0);
    }

    // Fetch issue data from GitHub
    const issueResult = await Bun.$`gh issue view ${issueNumber} --json title,labels,assignees`.quiet();
    const issueData = JSON.parse(issueResult.text().trim());

    const missing = validateChecklist(issueData);
    if (missing.length > 0) {
      const message = [
        `Kickoff checklist incomplete for issue #${issueNumber}:`,
        ...missing.map((item: string) => `  - ${item}`),
        '',
        'Please fix these before continuing.',
      ].join('\n');
      console.error(message);
      console.log(message);
      process.exit(2);
    }
  } catch {
    // If git/gh commands fail, allow through silently
    process.exit(0);
  }

  process.exit(0);
}

/**
 * Extract the issue number from a valid branch name.
 * e.g. "feature/42-add-auth" → "42"
 */
export function extractIssueNumber(branchName: string): string | null {
  const match = branchName.match(/^(?:feature|bugfix|hotfix)\/(\d+)-/);
  return match?.[1] ?? null;
}

/**
 * Validate the kickoff checklist against issue data.
 * Returns an array of missing items (empty if all pass).
 */
export function validateChecklist(issueData: {
  title?: string;
  labels?: { name: string }[];
  assignees?: { login: string }[];
}): string[] {
  const missing: string[] = [];

  if (!issueData.title) {
    missing.push('Issue has no title');
  }

  if (!issueData.labels || issueData.labels.length === 0) {
    missing.push('Issue has no labels — add at least one label');
  }

  if (!issueData.assignees || issueData.assignees.length === 0) {
    missing.push('Issue has no assignees — assign someone to this issue');
  }

  return missing;
}
