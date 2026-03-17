import { expect, test, describe } from 'bun:test';
import {
  isValidSemver,
  normalizeVersion,
  extractVersion,
  compareSemver,
} from '../../src/hooks/semver-validator';

describe('semver-validator', () => {
  describe('isValidSemver', () => {
    test('valid: v1.0.0', () => expect(isValidSemver('v1.0.0')).toBe(true));
    test('valid: v0.1.0', () => expect(isValidSemver('v0.1.0')).toBe(true));
    test('valid: v2.10.3', () => expect(isValidSemver('v2.10.3')).toBe(true));
    test('valid: v1.0.0-beta.1', () => expect(isValidSemver('v1.0.0-beta.1')).toBe(true));
    test('valid: v1.0.0-rc.1', () => expect(isValidSemver('v1.0.0-rc.1')).toBe(true));
    test('valid without v: 1.0.0', () => expect(isValidSemver('1.0.0')).toBe(true));

    test('invalid: v1.0', () => expect(isValidSemver('v1.0')).toBe(false));
    test('invalid: v1', () => expect(isValidSemver('v1')).toBe(false));
    test('invalid: latest', () => expect(isValidSemver('latest')).toBe(false));
    test('invalid: empty', () => expect(isValidSemver('')).toBe(false));
  });

  describe('normalizeVersion', () => {
    test('adds v prefix', () => expect(normalizeVersion('1.0.0')).toBe('v1.0.0'));
    test('keeps existing v prefix', () => expect(normalizeVersion('v1.0.0')).toBe('v1.0.0'));
  });

  describe('extractVersion', () => {
    test('extracts from git tag -a v1.2.0', () => {
      expect(extractVersion('git tag -a v1.2.0 -m "Release"')).toBe('v1.2.0');
    });

    test('extracts from git tag v1.0.0', () => {
      expect(extractVersion('git tag v1.0.0')).toBe('v1.0.0');
    });

    test('extracts from gh release create v2.0.0', () => {
      expect(extractVersion('gh release create v2.0.0 --generate-notes')).toBe('v2.0.0');
    });

    test('extracts prerelease version', () => {
      expect(extractVersion('gh release create v1.0.0-beta.1')).toBe('v1.0.0-beta.1');
    });

    test('returns null for non-tag command', () => {
      expect(extractVersion('git push origin main')).toBeNull();
    });

    test('returns null for empty string', () => {
      expect(extractVersion('')).toBeNull();
    });
  });

  describe('compareSemver', () => {
    test('v2.0.0 > v1.0.0', () => expect(compareSemver('v2.0.0', 'v1.0.0')).toBeGreaterThan(0));
    test('v1.1.0 > v1.0.0', () => expect(compareSemver('v1.1.0', 'v1.0.0')).toBeGreaterThan(0));
    test('v1.0.1 > v1.0.0', () => expect(compareSemver('v1.0.1', 'v1.0.0')).toBeGreaterThan(0));
    test('v1.0.0 < v2.0.0', () => expect(compareSemver('v1.0.0', 'v2.0.0')).toBeLessThan(0));
    test('v1.0.0 == v1.0.0', () => expect(compareSemver('v1.0.0', 'v1.0.0')).toBe(0));
    test('v1.0.0 > v1.0.0-beta.1 (release > prerelease)', () => {
      expect(compareSemver('v1.0.0', 'v1.0.0-beta.1')).toBeGreaterThan(0);
    });
    test('v1.0.0-beta.2 > v1.0.0-beta.1', () => {
      expect(compareSemver('v1.0.0-beta.2', 'v1.0.0-beta.1')).toBeGreaterThan(0);
    });
  });
});
