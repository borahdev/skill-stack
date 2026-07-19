#!/usr/bin/env bun
/**
 * Creates a GitHub issue from .claude/gh-flow/issue-draft.md.
 *
 * Triggered by a PostToolUse hook when the .claude/gh-flow/create-issue sentinel is written.
 * The sentinel write is gated by permissions.ask, giving the user a chance to
 * edit issue-draft.md first, then approve creation in one prompt.
 *
 * Exit 0: issue created, draft + sentinel deleted, issue URL printed.
 * Exit 1: validation error or gh failure — draft preserved for editing.
 */

import { existsSync } from 'node:fs';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { randomUUID } from 'node:crypto';

const projectDir = process.env.CLAUDE_PROJECT_DIR;
if (!projectDir) {
  console.error('CLAUDE_PROJECT_DIR is not set — cannot locate issue draft.');
  process.exit(1);
}

const ghFlowDir = resolve(projectDir, '.claude', 'gh-flow');

// Ensure directory exists and is gitignored on first run
await mkdir(ghFlowDir, { recursive: true });
const gitignorePath = join(ghFlowDir, '.gitignore');
if (!existsSync(gitignorePath)) {
  await writeFile(gitignorePath, '*\n!.gitignore\n', 'utf8');
}

const draftPath = resolve(ghFlowDir, 'issue-draft.md');

if (!existsSync(draftPath)) {
  console.error(`No issue draft found at ${draftPath}`);
  console.error('Run issue-plan first to generate the draft.');
  process.exit(1);
}

const raw = await Bun.file(draftPath).text();
const lines = raw.split('\n');

// First non-empty line must be `# type: description`
const titleLineIndex = lines.findIndex((l) => l.trim().length > 0);
const titleLine = titleLineIndex >= 0 ? lines[titleLineIndex] : '';

if (!titleLine || !titleLine.startsWith('# ')) {
  console.error('Draft is missing a valid title line.');
  console.error('The first line must be:  # type: short description');
  console.error(`Found: ${JSON.stringify(titleLine)}`);
  process.exit(1);
}

const title = titleLine.slice(2).trim();
if (!title) {
  console.error('Title is empty — the first line must be:  # type: short description');
  process.exit(1);
}

// Body = everything after the title line
const body = lines.slice(titleLineIndex + 1).join('\n').trim();
if (!body) {
  console.error('Draft body is empty — fill in the template sections before creating the issue.');
  process.exit(1);
}

// Write body to a temp file — safer than shell interpolation for multi-line content.
// Title is passed as a Bun shell arg and is auto-escaped.
const tmpFile = join(tmpdir(), `issue-body-${randomUUID()}.md`);
let issueUrl = '';
try {
  await writeFile(tmpFile, body, 'utf8');
  issueUrl = (
    await Bun.$`gh issue create --title ${title} --milestone Backlog --assignee @me --body-file ${tmpFile}`.text()
  ).trim();
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(`gh issue create failed: ${msg}`);
  console.error(`Draft preserved at ${draftPath} — fix and try again.`);
  process.exit(1);
} finally {
  await unlink(tmpFile).catch(() => {});
}

// Clean up both files only after confirmed success
const sentinelPath = resolve(ghFlowDir, 'create-issue');
await Promise.all([
  unlink(draftPath),
  unlink(sentinelPath).catch(() => {}),
]);

const issueNumber = issueUrl.split('/').pop();
console.log(
  JSON.stringify({
    systemMessage: `Issue #${issueNumber} ready: ${issueUrl}\nRun \`feature-kickoff\` to create the branch.`,
  })
);
