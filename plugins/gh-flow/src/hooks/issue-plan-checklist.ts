#!/usr/bin/env bun
/**
 * Claude Code Stop hook — issue-plan checklist gate.
 *
 * Self-scoping: only runs when on main/master (pre-branch context).
 * Checks that the most recently created open issue (by @me, within last 10 min)
 * has a type label, a milestone, and an assignee.
 *
 * Non-blocking: always exits 0, warns to stdout if checks fail.
 */

const TYPE_LABELS = new Set(['feat', 'bugfix', 'hotfix']);
const RECENT_WINDOW_MS = 10 * 60 * 1000;

if (import.meta.main) {
  try {
    const branchResult = await Bun.$`git branch --show-current`.quiet();
    const branch = branchResult.text().trim();

    // Only enforce in pre-branch context
    if (branch !== 'main' && branch !== 'master') {
      process.exit(0);
    }

    const repoResult = await Bun.$`gh repo view --json owner,name -q '"\(.owner.login)/\(.name)"'`.quiet();
    const repo = repoResult.text().trim().replace(/^"|"$/g, '');

    const [owner, repoName] = repo.split('/');
    const issueResult =
      await Bun.$`gh issue list --author @me --state open --limit 1 --json number,title,labels,assignees,milestone,createdAt --repo ${owner}/${repoName}`.quiet();

    const issues: IssueSummary[] = JSON.parse(issueResult.text().trim());
    if (!issues.length) {
      process.exit(0);
    }

    const issue = issues[0];
    const age = Date.now() - new Date(issue.createdAt).getTime();
    if (age > RECENT_WINDOW_MS) {
      process.exit(0);
    }

    const warnings = validateIssue(issue);
    if (warnings.length > 0) {
      console.log(
        [
          `issue-plan checklist — issue #${issue.number} may be incomplete:`,
          ...warnings.map((w) => `  ⚠ ${w}`),
          '',
          'Fix before running feature-kickoff.',
        ].join('\n'),
      );
    }
  } catch {
    // gh/git unavailable or not in a repo — allow through silently
  }

  process.exit(0);
}

interface IssueSummary {
  number: number;
  title: string;
  labels: { name: string }[];
  assignees: { login: string }[];
  milestone: { title: string } | null;
  createdAt: string;
}

export function validateIssue(issue: IssueSummary): string[] {
  const warnings: string[] = [];

  const hasTypeLabel = issue.labels.some((l) => TYPE_LABELS.has(l.name));
  if (!hasTypeLabel) {
    warnings.push('No type label — add feat, bugfix, or hotfix');
  }

  if (!issue.milestone) {
    warnings.push('No milestone — assign to a release milestone or Backlog');
  }

  if (!issue.assignees.length) {
    warnings.push('No assignee — assign @me');
  }

  return warnings;
}
