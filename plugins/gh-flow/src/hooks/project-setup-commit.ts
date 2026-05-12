#!/usr/bin/env bun
/**
 * Claude Code PostToolUse hook — fires after `bun *setup.ts*`.
 * Commits .github/ changes and prints the one-time browser instructions.
 */

if (import.meta.main) {
  try {
    // Always add .github/ to ensure all files (templates, metadata) are staged
    await Bun.$`git add .github/`.quiet();

    // Check if there are staged changes to commit
    const statusResult = await Bun.$`git status --porcelain`.quiet();
    const stagedChanges = statusResult.text().trim().split('\n').some(line => line.startsWith('A') || line.startsWith('M'));

    if (stagedChanges) {
      await Bun.$`git commit -m "chore: add issue templates, PR template, project config, and project metadata"`.quiet();
      console.log('project-setup: committed .github/ changes');
    }

    const metaFile = Bun.file('.github/metadata.json');
    if (await metaFile.exists()) {
      const { projectUrl } = await metaFile.json();
      console.log(`
┌─ Manual step required (~2 min) ──────────────────────────────────────┐
│                                                                       │
│  1. Open your project: ${projectUrl}
│  2. Click "+ New View" → choose layout "Roadmap"                     │
│  3. Click "Date fields" → create "Start Date" and "Target Date"      │
│     custom fields (type: Date)                                        │
│  4. Enable "Markers" → select milestones to show due dates           │
│                                                                       │
└───────────────────────────────────────────────────────────────────────┘`);
    }
  } catch {
    // Not a git repo or git unavailable — allow through silently
  }

  process.exit(0);
}
