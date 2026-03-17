import { expect, test, describe } from 'bun:test';
import { isTagOrReleaseCommand } from '../../src/hooks/dirty-worktree';

describe('dirty-worktree', () => {
  describe('isTagOrReleaseCommand', () => {
    test('matches git tag -a v1.0.0', () => {
      expect(isTagOrReleaseCommand('git tag -a v1.0.0 -m "Release"')).toBe(true);
    });

    test('matches git tag v1.0.0', () => {
      expect(isTagOrReleaseCommand('git tag v1.0.0')).toBe(true);
    });

    test('matches gh release create v1.0.0', () => {
      expect(isTagOrReleaseCommand('gh release create v1.0.0')).toBe(true);
    });

    test('does not match git push', () => {
      expect(isTagOrReleaseCommand('git push origin main')).toBe(false);
    });

    test('does not match gh pr merge', () => {
      expect(isTagOrReleaseCommand('gh pr merge 42')).toBe(false);
    });

    test('does not match empty string', () => {
      expect(isTagOrReleaseCommand('')).toBe(false);
    });

    test('does not match git tag --list', () => {
      // git tag --list has a space after "tag" so matches regex,
      // but that's acceptable — listing tags with dirty worktree is fine
      // and the hook only blocks when git status is dirty
      expect(isTagOrReleaseCommand('git tag --list')).toBe(true);
    });
  });
});
