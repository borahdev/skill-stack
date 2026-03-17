#!/usr/bin/env bun
/**
 * Claude Code PostToolUse:Bash hook — changelog capture.
 *
 * After a `gh release create` succeeds, generates a changelog entry
 * from git log between the previous and new tag. Appends to CHANGELOG.md.
 *
 * Non-blocking: exits 0 regardless of outcome.
 */

if (import.meta.main) {
  const raw = await Bun.stdin.text();

  let bashCommand = '';
  try {
    const input = JSON.parse(raw);
    bashCommand = input?.tool_input?.command ?? '';
  } catch {
    process.exit(0);
  }

  if (!isReleaseCreateCommand(bashCommand)) {
    process.exit(0);
  }

  const tag = extractTag(bashCommand);
  if (!tag) {
    process.exit(0);
  }

  try {
    const previousTag = await getPreviousTag(tag);
    const range = previousTag ? `${previousTag}..${tag}` : tag;
    const logResult = await Bun.$`git log ${range} --oneline --no-decorate`.quiet();
    const commits = logResult.text().trim();

    if (commits) {
      const entry = formatChangelogEntry(tag, commits);
      const changelogPath = 'CHANGELOG.md';

      const file = Bun.file(changelogPath);
      const existing = (await file.exists()) ? await file.text() : '';
      await Bun.write(changelogPath, `${entry}\n${existing}`);
    }
  } catch {
    // Non-blocking — changelog is best-effort
  }

  process.exit(0);
}

/**
 * Detect if a command is a `gh release create` command.
 */
export function isReleaseCreateCommand(command: string): boolean {
  return /gh\s+release\s+create/.test(command);
}

/**
 * Extract tag from a gh release create command.
 */
export function extractTag(command: string): string | null {
  const match = command.match(/gh\s+release\s+create\s+(v?\d+\.\d+\.\d+\S*)/);
  return match?.[1] ?? null;
}

/**
 * Get the tag immediately before the given tag.
 */
export async function getPreviousTag(currentTag: string): Promise<string | null> {
  try {
    const result = await Bun.$`git tag --list --sort=-v:refname`.quiet();
    const tags = result.text().trim().split('\n').filter(Boolean);
    const idx = tags.indexOf(currentTag);
    return idx >= 0 && idx + 1 < tags.length ? tags[idx + 1]! : null;
  } catch {
    return null;
  }
}

/**
 * Format a changelog entry from commits.
 */
export function formatChangelogEntry(tag: string, commits: string): string {
  const date = new Date().toISOString().split('T')[0];
  const lines = commits
    .split('\n')
    .map(line => `- ${line}`)
    .join('\n');
  return `## ${tag} (${date})\n\n${lines}\n`;
}
