import { expect, test, describe } from 'bun:test';
import { parseBranches } from '../../src/hooks/cleanup-verification';

describe('cleanup-verification', () => {
  describe('parseBranches', () => {
    test('parses branch list with current branch marker', () => {
      const output = '* main\n  feature/42-foo\n  bugfix/1-bar\n';
      expect(parseBranches(output)).toEqual(['main', 'feature/42-foo', 'bugfix/1-bar']);
    });

    test('handles single branch', () => {
      const output = '* main\n';
      expect(parseBranches(output)).toEqual(['main']);
    });

    test('handles empty output', () => {
      expect(parseBranches('')).toEqual([]);
    });

    test('strips leading whitespace', () => {
      const output = '  main\n  feature/42-foo\n';
      expect(parseBranches(output)).toEqual(['main', 'feature/42-foo']);
    });
  });
});
