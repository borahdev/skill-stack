import { expect, test, describe } from 'bun:test';
import { BranchNameInterceptor } from '../../src/interceptors/branch-name.interceptor';
import { CommandParser } from '../../../../scripts/cli';

const interceptor = new BranchNameInterceptor();

function run(input: string) {
  const command = CommandParser.parse(input);
  return interceptor.intercept(command);
}

describe('BranchNameInterceptor', () => {
  describe('non-matching commands', () => {
    test('returns null for non-git commands', () => {
      expect(run('ls -la')).toBeNull();
    });

    test('returns null for git checkout without -b', () => {
      expect(run('git checkout main')).toBeNull();
    });

    test('returns null for git switch without -c', () => {
      expect(run('git switch main')).toBeNull();
    });

    test('returns null for git push', () => {
      expect(run('git push origin main')).toBeNull();
    });

    test('returns null for git pull', () => {
      expect(run('git pull origin main')).toBeNull();
    });
  });

  describe('valid branch names', () => {
    test('allows git checkout -b feature/42-valid-name', () => {
      expect(run('git checkout -b feature/42-valid-name')).toBeNull();
    });

    test('allows git switch -c bugfix/87-fix-redirect', () => {
      expect(run('git switch -c bugfix/87-fix-redirect')).toBeNull();
    });

    test('allows git checkout -b hotfix/1-urgent-patch', () => {
      expect(run('git checkout -b hotfix/1-urgent-patch')).toBeNull();
    });
  });

  describe('invalid branch names', () => {
    test('blocks git checkout -b bad-name', () => {
      const result = run('git checkout -b bad-name');
      expect(result).not.toBeNull();
      expect(result!.action).toBe('block');
      expect(result!.message).toContain('Invalid branch name');
    });

    test('blocks git switch -c bad-name', () => {
      const result = run('git switch -c bad-name');
      expect(result).not.toBeNull();
      expect(result!.action).toBe('block');
      expect(result!.message).toContain('Invalid branch name');
    });

    test('blocks branch with uppercase', () => {
      const result = run('git checkout -b feature/42-AddUser');
      expect(result).not.toBeNull();
      expect(result!.action).toBe('block');
    });

    test('blocks branch without issue number', () => {
      const result = run('git checkout -b feature/add-something');
      expect(result).not.toBeNull();
      expect(result!.action).toBe('block');
      expect(result!.message).toContain('Missing issue number');
    });

    test('blocks branch with wrong prefix', () => {
      const result = run('git switch -c fix/42-something');
      expect(result).not.toBeNull();
      expect(result!.action).toBe('block');
      expect(result!.message).toContain('Invalid prefix');
    });

    test('includes expected format in error message', () => {
      const result = run('git checkout -b nope');
      expect(result!.message).toContain('type/<issue-number>-<kebab-description>');
    });
  });
});
