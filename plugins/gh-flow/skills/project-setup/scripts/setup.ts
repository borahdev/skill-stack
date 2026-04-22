#!/usr/bin/env bun
/**
 * project-setup bootstrap script.
 *
 * Usage:
 *   bun setup.ts
 *
 * Idempotent — safe to re-run. Label/milestone conflicts are ignored.
 * Commit is handled by the project-setup-commit PostToolUse hook.
 */

import { join, dirname } from 'node:path';

const SKILL_DIR = dirname(import.meta.dir ?? '.');
const ASSETS_DIR = join(SKILL_DIR, 'assets');

const TYPE_LABELS = [
  { name: 'feat',   color: '0075ca', description: 'New feature or enhancement' },
  { name: 'bugfix', color: 'e4e669', description: 'Bug that needs fixing' },
  { name: 'hotfix', color: 'd93f0b', description: 'Urgent production fix' },
];

const PRIORITY_LABELS = [
  { name: 'priority:high',   color: 'b60205', description: '' },
  { name: 'priority:medium', color: 'fbca04', description: '' },
  { name: 'priority:low',    color: '0e8a16', description: '' },
];

const MILESTONES = [
  { title: 'v1.0',    description: 'First release' },
  { title: 'Backlog', description: 'Exploratory – not yet scheduled' },
];

const TEMPLATE_FILES = [
  { asset: 'feat.yml',                 dest: '.github/ISSUE_TEMPLATE/feat.yml' },
  { asset: 'bugfix.yml',               dest: '.github/ISSUE_TEMPLATE/bugfix.yml' },
  { asset: 'hotfix.yml',               dest: '.github/ISSUE_TEMPLATE/hotfix.yml' },
  { asset: 'pull_request_template.md', dest: '.github/pull_request_template.md' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function ok(msg: string)   { console.log(`  ✓ ${msg}`); }
function skip(msg: string) { console.log(`  – ${msg} (already exists, skipping)`); }
function info(msg: string) { console.log(`  → ${msg}`); }

// ── Repo ──────────────────────────────────────────────────────────────────────

const repoResult = await Bun.$`gh repo view --json owner,name -q '"\(.owner.login)/\(.name)"'`.quiet();
const REPO = repoResult.text().trim().replace(/"/g, '');
const OWNER = REPO.split('/')[0];

if (!REPO.includes('/')) {
  console.error('Error: could not determine repo. Run inside a GitHub repo with `gh` authenticated.');
  process.exit(1);
}

console.log(`\nBootstrapping ${REPO}\n`);

// ── 1. Labels ─────────────────────────────────────────────────────────────────

console.log('── Labels');
for (const label of [...TYPE_LABELS, ...PRIORITY_LABELS]) {
  const r = await Bun.$`gh label create ${label.name} --color ${label.color} --description ${label.description} --repo ${REPO}`.quiet().nothrow();
  if (r.exitCode === 0) ok(label.name);
  else skip(label.name);
}

// ── 2. Issue templates ────────────────────────────────────────────────────────

console.log('\n── Templates');
await Bun.$`mkdir -p .github/ISSUE_TEMPLATE`.quiet();

for (const { asset, dest } of TEMPLATE_FILES) {
  const content = await Bun.file(join(ASSETS_DIR, asset)).text();
  await Bun.write(dest, content);
  ok(dest);
}

// ── 3. Milestones ─────────────────────────────────────────────────────────────

console.log('\n── Milestones');
for (const ms of MILESTONES) {
  const r = await Bun.$`gh api repos/${REPO}/milestones --method POST -f title=${ms.title} -f description=${ms.description}`.quiet().nothrow();
  if (r.exitCode === 0) ok(ms.title);
  else skip(ms.title);
}

// ── 4. GitHub Project ─────────────────────────────────────────────────────────

console.log('\n── GitHub Project');

const repoName = REPO.split('/')[1];
const projectTitle = `${repoName} Roadmap`;

let projectNumber: number | null = null;
let projectUrl: string | null = null;

// Check if the gh token has the project scope before attempting creation
const scopeResult = await Bun.$`gh auth status`.quiet().nothrow();
const scopeOutput = scopeResult.stdout.toString() + scopeResult.stderr.toString();
const hasProjectScope = /project/.test(scopeOutput);

if (!hasProjectScope) {
  console.log(`  ✗ gh token missing "project" scope — run this then re-run setup:`);
  console.log(`      gh auth refresh --scopes project`);
} else {
  // gh project create outputs a plain URL: https://github.com/users/owner/projects/N
  const createResult = await Bun.$`gh project create --owner ${OWNER} --title ${projectTitle}`.nothrow();
  const createOutput = createResult.stdout.toString().trim();
  const createErr = createResult.stderr.toString().trim();

  const urlMatch = createOutput.match(/https:\/\/github\.com\/[^\s]+\/projects\/(\d+)/);
  if (createResult.exitCode === 0 && urlMatch) {
    projectUrl = urlMatch[0]!;
    projectNumber = parseInt(urlMatch[1]!, 10);
    ok(`Created project #${projectNumber} — "${projectTitle}"`);
  } else {
    // Project may already exist — find it by title
    const listResult = await Bun.$`gh project list --owner ${OWNER} --format json`.quiet().nothrow();
    if (listResult.exitCode === 0) {
      const text = listResult.text().trim();
      const parsed = JSON.parse(text);
      const items: { title: string; number: number; url: string }[] =
        Array.isArray(parsed) ? parsed : (parsed.projects ?? []);
      const existing = items.find(p => p.title === projectTitle);
      if (existing) {
        projectNumber = existing.number;
        projectUrl = existing.url;
        skip(`project already exists as #${projectNumber}`);
      } else if (createErr) {
        console.log(`  ✗ gh project create failed: ${createErr}`);
      }
    }
  }
}

// ── 5. Write metadata ─────────────────────────────────────────────────────────

console.log('\n── Metadata');
if (projectNumber !== null) {
  await Bun.write('.github/metadata.json', JSON.stringify({ projectNumber, projectUrl }, null, 2) + '\n');
  ok('.github/metadata.json written');
} else {
  info('Could not determine project number — create .github/metadata.json manually.');
  info('Format: { "projectNumber": N, "projectUrl": "https://github.com/orgs/.../projects/N" }');
}

console.log('\n── Setup complete');
info('A commit hook will stage and commit .github/ automatically.');
info('Complete the Roadmap view setup in the browser (see SKILL.md Step 2).');
