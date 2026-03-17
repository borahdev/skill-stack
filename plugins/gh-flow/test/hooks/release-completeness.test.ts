import { expect, test, describe } from 'bun:test';
// Note: verifyRelease and getLatestTag are async and need real git state,
// so we only unit test what's testable without mocks.
// Integration testing happens via manual hook invocation.

describe('release-completeness', () => {
  test('module exports are importable', async () => {
    const mod = await import('../../src/hooks/release-completeness');
    expect(typeof mod.getLatestTag).toBe('function');
    expect(typeof mod.verifyRelease).toBe('function');
  });
});
