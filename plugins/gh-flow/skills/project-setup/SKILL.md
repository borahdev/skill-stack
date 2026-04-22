---
name: project-setup
description: >
  One-time repo bootstrap for GitHub Flow + Projects methodology. Sets up type
  and priority labels, issue templates (feat/bugfix/hotfix), PR template,
  milestones, and a GitHub Project with Roadmap view. Run once per new repo
  before starting any feature work. Trigger on phrases like "set up this repo",
  "bootstrap the project", "create labels and templates", "set up GitHub Projects",
  "initialize the project structure".
---

# Project setup

Run the setup script — it handles everything:

```bash
bun $SKILL_DIR/scripts/setup.ts
```

Labels, issue templates, milestones, GitHub Project creation, metadata, commit,
and browser instructions are all handled automatically by the script and hooks.
