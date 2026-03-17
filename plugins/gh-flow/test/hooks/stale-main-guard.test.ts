import { expect, test, describe } from 'bun:test';
import { isBranchCreationCommand } from '../../src/hooks/stale-main-guard';

describe('stale-main-guard', () => {
  describe('isBranchCreationCommand', () => {
    test('matches git checkout -b', () => {
      expect(isBranchCreationCommand('git checkout -b feature/42-foo')).toBe(true);
    });

    test('matches git switch -c', () => {
      expect(isBranchCreationCommand('git switch -c bugfix/1-bar')).toBe(true);
    });

    test('does not match git checkout without -b', () => {
      expect(isBranchCreationCommand('git checkout main')).toBe(false);
    });

    test('does not match git switch without -c', () => {
      expect(isBranchCreationCommand('git switch main')).toBe(false);
    });

    test('does not match git push', () => {
      expect(isBranchCreationCommand('git push origin main')).toBe(false);
    });

    test('does not match non-git commands', () => {
      expect(isBranchCreationCommand('ls -la')).toBe(false);
    });

    test('does not match empty string', () => {
      expect(isBranchCreationCommand('')).toBe(false);
    });
  });
});
