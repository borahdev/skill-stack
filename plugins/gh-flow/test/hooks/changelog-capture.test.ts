import { expect, test, describe } from 'bun:test';
import {
  isReleaseCreateCommand,
  extractTag,
  formatChangelogEntry,
} from '../../src/hooks/changelog-capture';

describe('changelog-capture', () => {
  describe('isReleaseCreateCommand', () => {
    test('matches gh release create v1.0.0', () => {
      expect(isReleaseCreateCommand('gh release create v1.0.0')).toBe(true);
    });

    test('matches with flags', () => {
      expect(isReleaseCreateCommand('gh release create v1.0.0 --generate-notes')).toBe(true);
    });

    test('does not match gh release view', () => {
      expect(isReleaseCreateCommand('gh release view v1.0.0')).toBe(false);
    });

    test('does not match git tag', () => {
      expect(isReleaseCreateCommand('git tag v1.0.0')).toBe(false);
    });
  });

  describe('extractTag', () => {
    test('extracts tag from gh release create', () => {
      expect(extractTag('gh release create v1.2.0 --generate-notes')).toBe('v1.2.0');
    });

    test('extracts prerelease tag', () => {
      expect(extractTag('gh release create v1.0.0-beta.1')).toBe('v1.0.0-beta.1');
    });

    test('returns null for non-release command', () => {
      expect(extractTag('git push origin main')).toBeNull();
    });
  });

  describe('formatChangelogEntry', () => {
    test('formats entry with commits', () => {
      const commits = 'abc1234 Add feature X\ndef5678 Fix bug Y';
      const entry = formatChangelogEntry('v1.0.0', commits);

      expect(entry).toContain('## v1.0.0');
      expect(entry).toContain('- abc1234 Add feature X');
      expect(entry).toContain('- def5678 Fix bug Y');
    });

    test('includes date', () => {
      const entry = formatChangelogEntry('v1.0.0', 'abc Fix');
      const today = new Date().toISOString().split('T')[0];
      expect(entry).toContain(today);
    });
  });
});
