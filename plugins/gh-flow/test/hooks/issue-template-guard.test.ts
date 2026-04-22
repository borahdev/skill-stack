import { describe, expect, test } from 'bun:test';
import {
  isIssueCreate,
  extractTypeLabel,
  extractBody,
  validate,
} from '../../src/hooks/issue-template-guard';

const FEAT_BODY = `## Context & Goal
Build the thing.

## Approach
Do it simply.

## Tasks
- [ ] Implement it

## Acceptance Criteria
- It works`;

const BUGFIX_BODY = `## Bug Description
It breaks.

## Steps to Reproduce
1. Do X
2. Observe Y

## Fix Tasks
- [ ] Find root cause
- [ ] Fix it`;

const HOTFIX_BODY = `## Impact & Urgency
Production down.

## Fix Scope
Minimal rollback.

## Tasks
- [ ] Apply fix`;

describe('isIssueCreate', () => {
  test('matches gh issue create', () => {
    expect(isIssueCreate('gh issue create --title "foo"')).toBe(true);
  });
  test('ignores gh issue list', () => {
    expect(isIssueCreate('gh issue list')).toBe(false);
  });
  test('ignores body containing gh issue create text', () => {
    expect(isIssueCreate('gh issue create --body "run gh issue create later"')).toBe(true);
  });
});

describe('extractTypeLabel', () => {
  test('extracts feat', () => {
    expect(extractTypeLabel('gh issue create --label feat')).toBe('feat');
  });
  test('extracts bugfix with quotes', () => {
    expect(extractTypeLabel('gh issue create --label "bugfix"')).toBe('bugfix');
  });
  test('extracts hotfix with equals', () => {
    expect(extractTypeLabel('gh issue create --label=hotfix')).toBe('hotfix');
  });
  test('returns null for unknown label', () => {
    expect(extractTypeLabel('gh issue create --label enhancement')).toBeNull();
  });
  test('returns null when no label', () => {
    expect(extractTypeLabel('gh issue create --title "foo"')).toBeNull();
  });
});

describe('extractBody', () => {
  test('extracts double-quoted body', () => {
    const cmd = `gh issue create --body "${FEAT_BODY.replace(/\n/g, '\\n')}"`;
    expect(extractBody(cmd)).toContain('## Context & Goal');
  });
  test('extracts heredoc body', () => {
    const cmd = `gh issue create --body "$(cat <<'EOF'\n${FEAT_BODY}\nEOF\n)"`;
    // heredoc variant
    const cmd2 = `gh issue create --body <<'EOF'\n${FEAT_BODY}\nEOF`;
    expect(extractBody(cmd2)).toContain('## Tasks');
  });
});

describe('validate', () => {
  test('passes valid feat issue', () => {
    const cmd = `gh issue create --label feat --body "${FEAT_BODY.replace(/\n/g, '\\n')}"`;
    expect(validate(cmd)).toHaveLength(0);
  });

  test('passes valid bugfix issue', () => {
    const cmd = `gh issue create --label bugfix --body "${BUGFIX_BODY.replace(/\n/g, '\\n')}"`;
    expect(validate(cmd)).toHaveLength(0);
  });

  test('passes valid hotfix issue', () => {
    const cmd = `gh issue create --label hotfix --body "${HOTFIX_BODY.replace(/\n/g, '\\n')}"`;
    expect(validate(cmd)).toHaveLength(0);
  });

  test('fails with no type label', () => {
    const violations = validate('gh issue create --label enhancement --body "foo"');
    expect(violations.some(v => v.includes('type label'))).toBe(true);
  });

  test('fails with missing sections', () => {
    const incompleteBody = '## Context & Goal\nfoo\n- [ ] task';
    const cmd = `gh issue create --label feat --body "${incompleteBody}"`;
    const violations = validate(cmd);
    expect(violations.some(v => v.includes('## Approach'))).toBe(true);
    expect(violations.some(v => v.includes('## Acceptance Criteria'))).toBe(true);
  });

  test('fails with no task checkboxes', () => {
    const noTasksBody = FEAT_BODY.replace('- [ ] Implement it', 'Implement it');
    const cmd = `gh issue create --label feat --body "${noTasksBody.replace(/\n/g, '\\n')}"`;
    const violations = validate(cmd);
    expect(violations.some(v => v.includes('task checkboxes'))).toBe(true);
  });
});
