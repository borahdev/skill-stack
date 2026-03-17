import { expect, test, describe } from 'bun:test';
import { isMergeCommand, extractPrNumber } from '../../src/hooks/ci-gate';

describe('ci-gate', () => {
  describe('isMergeCommand', () => {
    test('matches gh pr merge', () => {
      expect(isMergeCommand('gh pr merge')).toBe(true);
    });

    test('matches gh pr merge with PR number', () => {
      expect(isMergeCommand('gh pr merge 42')).toBe(true);
    });

    test('matches gh pr merge with flags', () => {
      expect(isMergeCommand('gh pr merge --squash')).toBe(true);
    });

    test('does not match gh pr create', () => {
      expect(isMergeCommand('gh pr create')).toBe(false);
    });

    test('does not match git merge', () => {
      expect(isMergeCommand('git merge main')).toBe(false);
    });

    test('does not match empty string', () => {
      expect(isMergeCommand('')).toBe(false);
    });
  });

  describe('extractPrNumber', () => {
    test('extracts PR number', () => {
      expect(extractPrNumber('gh pr merge 42')).toBe('42');
    });

    test('extracts PR number with flags', () => {
      expect(extractPrNumber('gh pr merge 15 --squash')).toBe('15');
    });

    test('returns null when no PR number', () => {
      expect(extractPrNumber('gh pr merge --squash')).toBeNull();
    });

    test('returns null for non-merge command', () => {
      expect(extractPrNumber('gh pr create')).toBeNull();
    });
  });
});
