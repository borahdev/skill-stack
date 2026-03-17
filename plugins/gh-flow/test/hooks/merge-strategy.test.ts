import { expect, test, describe } from 'bun:test';
import {
  isMergeCommand,
  getMissingMergeFlags,
  buildCorrectedCommand,
} from '../../src/hooks/merge-strategy';

describe('merge-strategy', () => {
  describe('isMergeCommand', () => {
    test('matches gh pr merge', () => {
      expect(isMergeCommand('gh pr merge 42')).toBe(true);
    });

    test('does not match git push', () => {
      expect(isMergeCommand('git push origin main')).toBe(false);
    });
  });

  describe('getMissingMergeFlags', () => {
    test('returns both flags when neither present', () => {
      const missing = getMissingMergeFlags('gh pr merge 42');
      expect(missing).toContain('--squash');
      expect(missing).toContain('--delete-branch');
      expect(missing).toHaveLength(2);
    });

    test('returns --delete-branch when only --squash present', () => {
      const missing = getMissingMergeFlags('gh pr merge 42 --squash');
      expect(missing).toEqual(['--delete-branch']);
    });

    test('returns --squash when only --delete-branch present', () => {
      const missing = getMissingMergeFlags('gh pr merge --delete-branch');
      expect(missing).toEqual(['--squash']);
    });

    test('returns empty array when both flags present', () => {
      const missing = getMissingMergeFlags('gh pr merge 42 --squash --delete-branch');
      expect(missing).toEqual([]);
    });
  });

  describe('buildCorrectedCommand', () => {
    test('appends missing flags', () => {
      const result = buildCorrectedCommand('gh pr merge 42', ['--squash', '--delete-branch']);
      expect(result).toBe('gh pr merge 42 --squash --delete-branch');
    });

    test('appends single missing flag', () => {
      const result = buildCorrectedCommand('gh pr merge 42 --squash', ['--delete-branch']);
      expect(result).toBe('gh pr merge 42 --squash --delete-branch');
    });
  });
});
