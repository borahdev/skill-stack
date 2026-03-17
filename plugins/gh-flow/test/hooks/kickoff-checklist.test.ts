import { expect, test, describe } from 'bun:test';
import { extractIssueNumber, validateChecklist } from '../../src/hooks/kickoff-checklist';

describe('kickoff-checklist', () => {
  describe('extractIssueNumber', () => {
    test('extracts number from feature branch', () => {
      expect(extractIssueNumber('feature/42-add-auth')).toBe('42');
    });

    test('extracts number from bugfix branch', () => {
      expect(extractIssueNumber('bugfix/87-fix-redirect')).toBe('87');
    });

    test('extracts number from hotfix branch', () => {
      expect(extractIssueNumber('hotfix/1-urgent-fix')).toBe('1');
    });

    test('extracts multi-digit number', () => {
      expect(extractIssueNumber('feature/1234-big-feature')).toBe('1234');
    });

    test('returns null for invalid branch name', () => {
      expect(extractIssueNumber('main')).toBeNull();
    });

    test('returns null for branch without number', () => {
      expect(extractIssueNumber('feature/add-auth')).toBeNull();
    });

    test('returns null for wrong prefix', () => {
      expect(extractIssueNumber('fix/42-something')).toBeNull();
    });
  });

  describe('validateChecklist', () => {
    test('returns empty array when all checks pass', () => {
      const result = validateChecklist({
        title: 'Add user auth',
        labels: [{ name: 'feature' }],
        assignees: [{ login: 'octocat' }],
      });
      expect(result).toEqual([]);
    });

    test('reports missing labels', () => {
      const result = validateChecklist({
        title: 'Add user auth',
        labels: [],
        assignees: [{ login: 'octocat' }],
      });
      expect(result).toHaveLength(1);
      expect(result[0]).toContain('no labels');
    });

    test('reports missing assignees', () => {
      const result = validateChecklist({
        title: 'Add user auth',
        labels: [{ name: 'feature' }],
        assignees: [],
      });
      expect(result).toHaveLength(1);
      expect(result[0]).toContain('no assignees');
    });

    test('reports missing title', () => {
      const result = validateChecklist({
        title: '',
        labels: [{ name: 'feature' }],
        assignees: [{ login: 'octocat' }],
      });
      expect(result).toHaveLength(1);
      expect(result[0]).toContain('no title');
    });

    test('reports multiple missing items', () => {
      const result = validateChecklist({
        title: 'Some title',
        labels: [],
        assignees: [],
      });
      expect(result).toHaveLength(2);
    });

    test('handles undefined labels and assignees', () => {
      const result = validateChecklist({
        title: 'Some title',
      });
      expect(result).toHaveLength(2);
    });
  });
});
