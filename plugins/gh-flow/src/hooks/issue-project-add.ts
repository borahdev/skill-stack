#!/usr/bin/env bun
/**
 * Claude Code PostToolUse:Bash hook — issue → project add.
 *
 * Fires after `gh issue create`. Extracts the new issue URL from the command
 * output and adds it to the GitHub Project defined in .github/metadata.json.
 * Silently skips if metadata.json is absent (project-setup hasn't been run).
 *
 * Non-blocking: always exits 0.
 */

if (import.meta.main) {
  try {
    const raw = await Bun.stdin.text();
    const input = JSON.parse(raw);

    // Extract issue URL from gh output (gh issue create prints the URL on stdout)
    const output: string = input?.tool_response?.output ?? input?.tool_response?.result ?? '';
    const urlMatch = output.match(/https:\/\/github\.com\/[^\s]+\/issues\/\d+/);
    if (!urlMatch) process.exit(0);
    const issueUrl = urlMatch[0];

    const metaFile = Bun.file('.github/metadata.json');
    if (!(await metaFile.exists())) process.exit(0);

    const { projectNumber } = await metaFile.json() as { projectNumber: number };
    const ownerResult = await Bun.$`gh repo view --json owner -q '.owner.login'`.quiet();
    const owner = ownerResult.text().trim();

    await Bun.$`gh project item-add ${projectNumber} --owner ${owner} --url ${issueUrl}`.quiet().nothrow();
    console.log(`issue-plan: added ${issueUrl} to project #${projectNumber}`);
  } catch {
    // gh unavailable, malformed payload, or not in a repo — skip silently
  }

  process.exit(0);
}
