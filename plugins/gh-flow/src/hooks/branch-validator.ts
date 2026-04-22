#!/usr/bin/env bun
/**
 * Claude Code PreToolUse:Bash hook — branch name validator.
 *
 * Registered in hooks.json. Claude pipes hook input as JSON on stdin:
 *   { "tool_name": "Bash", "tool_input": { "command": "..." } }
 *
 * Exit codes:
 *   0 → allow the command to run
 *   2 → block the command; stdout is sent back to Claude as an instruction
 */

import { CLI } from '../cli';
import { BranchNameInterceptor } from '../interceptors/branch-name.interceptor';

const raw = await Bun.stdin.text();

let bashCommand = '';
try {
  const input = JSON.parse(raw);
  bashCommand = input?.tool_input?.command ?? '';
} catch {
  // Malformed input — let it through
  process.exit(0);
}

const cli = new CLI(bashCommand);
cli.getRegistry().register(new BranchNameInterceptor());

const result = cli.run();

if (result?.action === 'block') {
  console.error(result.message);
  console.log(result.message);
  process.exit(2);
}

process.exit(0);
