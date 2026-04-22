#!/usr/bin/env bun
/**
 * Claude Code PreToolUse:Bash hook — semver validator.
 *
 * Intercepts `git tag` and `gh release create` commands.
 * Validates version string matches semver and is greater than latest tag.
 *
 * Exit codes:
 *   0 → allow (valid version or not a tag/release command)
 *   2 → block (invalid version or not greater than latest)
 */

import { stripQuotedArgs } from './utils';

if (import.meta.main) {
  const raw = await Bun.stdin.text();

  let bashCommand = '';
  try {
    const input = JSON.parse(raw);
    bashCommand = input?.tool_input?.command ?? '';
  } catch {
    process.exit(0);
  }

  const version = extractVersion(bashCommand);
  if (!version) {
    process.exit(0);
  }

  const normalized = normalizeVersion(version);

  if (!isValidSemver(normalized)) {
    const message = [
      `Invalid version: "${version}"`,
      'Must follow semantic versioning: v<MAJOR>.<MINOR>.<PATCH>[-prerelease]',
      'Examples: v1.0.0, v2.1.0-beta.1',
    ].join('\n');
    console.error(message);
    process.exit(2);
  }

  // Check version is greater than latest tag
  try {
    const result = await Bun.$`git tag --list --sort=-v:refname`.quiet();
    const tags = result
      .text()
      .trim()
      .split('\n')
      .filter(Boolean);

    const latestTag = tags.find(t => isValidSemver(normalizeVersion(t)));
    if (latestTag) {
      const latestNormalized = normalizeVersion(latestTag);
      if (compareSemver(normalized, latestNormalized) <= 0) {
        const message = [
          `Version ${version} is not greater than latest tag ${latestTag}.`,
          'New version must be strictly greater than the current latest.',
        ].join('\n');
        console.error(message);
        process.exit(2);
      }
    }
  } catch {
    // No tags yet or git failed — allow through
  }

  process.exit(0);
}

const SEMVER_REGEX = /^v?(\d+)\.(\d+)\.(\d+)(-[a-zA-Z0-9.]+)?$/;

/**
 * Check if a version string is valid semver.
 */
export function isValidSemver(version: string): boolean {
  return SEMVER_REGEX.test(version);
}

/**
 * Normalize a version string by adding 'v' prefix if missing.
 */
export function normalizeVersion(version: string): string {
  return version.startsWith('v') ? version : `v${version}`;
}

/**
 * Extract a version string from a git tag or gh release create command.
 */
export function extractVersion(command: string): string | null {
  const cmd = stripQuotedArgs(command);

  // git tag -a v1.2.0 ...
  const tagMatch = cmd.match(/git\s+tag\s+(?:-[a-zA-Z]\s+)*?(v?\d+\.\d+\.\d+\S*)/);
  if (tagMatch) return tagMatch[1]!;

  // gh release create v1.2.0 ...
  const releaseMatch = cmd.match(/gh\s+release\s+create\s+(v?\d+\.\d+\.\d+\S*)/);
  if (releaseMatch) return releaseMatch[1]!;

  return null;
}

/**
 * Compare two semver strings. Returns:
 *   > 0 if a > b
 *   < 0 if a < b
 *   0 if equal
 * Pre-release versions are considered less than the release version.
 */
export function compareSemver(a: string, b: string): number {
  const parseVer = (v: string) => {
    const match = v.match(SEMVER_REGEX);
    if (!match) return { major: 0, minor: 0, patch: 0, prerelease: '' };
    return {
      major: parseInt(match[1]!, 10),
      minor: parseInt(match[2]!, 10),
      patch: parseInt(match[3]!, 10),
      prerelease: match[4] ?? '',
    };
  };

  const av = parseVer(a);
  const bv = parseVer(b);

  if (av.major !== bv.major) return av.major - bv.major;
  if (av.minor !== bv.minor) return av.minor - bv.minor;
  if (av.patch !== bv.patch) return av.patch - bv.patch;

  // No prerelease > has prerelease
  if (!av.prerelease && bv.prerelease) return 1;
  if (av.prerelease && !bv.prerelease) return -1;
  if (av.prerelease < bv.prerelease) return -1;
  if (av.prerelease > bv.prerelease) return 1;

  return 0;
}
