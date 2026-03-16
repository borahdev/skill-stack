/**
 * Branch name validator - validates GitHub Flow branch naming convention.
 * Pattern: type/issue-number-kebab-case-description
 * Valid types: feature/, bugfix/, hotfix/
 */

const BRANCH_NAME_REGEX = /^(feature|bugfix|hotfix)\/\d+-[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Validates if a branch name matches the required convention.
 * @param branchName - The branch name to validate
 * @returns true if valid, false otherwise
 */
export function isValidBranchName(branchName: string): boolean {
  return BRANCH_NAME_REGEX.test(branchName);
}

/**
 * Gets a descriptive error message for why a branch name is invalid.
 * @param branchName - The branch name that failed validation
 * @returns Error message explaining the validation failure
 */
export function getBranchNameError(branchName: string): string {
  if (!branchName || !branchName.includes('/')) {
    return 'Branch name must follow format: type/<number>-<description>';
  }

  const [prefix, slug]= branchName.split('/');

  if (!['feature', 'bugfix', 'hotfix'].includes(prefix as string)) {
    return `Invalid prefix "${prefix}". Must be one of: feature, bugfix, hotfix`;
  }

  if (!slug) {
    return 'Missing slug. Must include issue number: <number>-<description>';
  }

  if (!/^\d/.test(slug)) {
    return `Missing issue number. Slug must start with a number: <number>-<description>`;
  }

  if (!/^\d+-[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return `Invalid slug "${slug}". Must be: <number>-<kebab-case-description>`;
  }

  return 'Branch name does not match required format';
}
