import { expect, test, describe } from "bun:test";

/**
 * Branch name validator - validates GitHub Flow branch naming convention.
 * Pattern: type/issue-number-kebab-case-description
 * Valid types: feature/, bugfix/, hotfix/
 */

function isValidBranchName(branchName: string): boolean {
  const regex = /^(feature|bugfix|hotfix)\/\d+-[a-z0-9]+(-[a-z0-9]+)*$/;
  return regex.test(branchName);
}

describe("Branch Name Validator", () => {
  describe("valid branch names", () => {
    test("feature/42-add-user-auth", () => {
      expect(isValidBranchName("feature/42-add-user-auth")).toBe(true);
    });

    test("bugfix/87-fix-login-redirect", () => {
      expect(isValidBranchName("bugfix/87-fix-login-redirect")).toBe(true);
    });

    test("hotfix/91-patch-csrf", () => {
      expect(isValidBranchName("hotfix/91-patch-csrf")).toBe(true);
    });

    test("feature/1-simple", () => {
      expect(isValidBranchName("feature/1-simple")).toBe(true);
    });

    test("feature/123-multiple-dash-separated-words", () => {
      expect(isValidBranchName("feature/123-multiple-dash-separated-words")).toBe(true);
    });
  });

  describe("invalid branch names", () => {
    test("Feature/42-add-user-auth - uppercase type", () => {
      expect(isValidBranchName("Feature/42-add-user-auth")).toBe(false);
    });

    test("fix/42-something - wrong type prefix", () => {
      expect(isValidBranchName("fix/42-something")).toBe(false);
    });

    test("feature/missing-slug - no issue number", () => {
      expect(isValidBranchName("feature/missing-slug")).toBe(false);
    });

    test("feature/42-AddUserAuth - not kebab-case", () => {
      expect(isValidBranchName("feature/42-AddUserAuth")).toBe(false);
    });

    test("feature/42--double-dash", () => {
      expect(isValidBranchName("feature/42--double-dash")).toBe(false);
    });

    test("feature/42- - trailing dash", () => {
      expect(isValidBranchName("feature/42-")).toBe(false);
    });

    test("feature/-42-slug - leading dash in slug", () => {
      expect(isValidBranchName("feature/-42-slug")).toBe(false);
    });

    test("feature/42-add_user_auth - underscore not allowed", () => {
      expect(isValidBranchName("feature/42-add_user_auth")).toBe(false);
    });

    test("develop/42-some-feature - invalid type", () => {
      expect(isValidBranchName("develop/42-some-feature")).toBe(false);
    });

    test("feature/42 - no description", () => {
      expect(isValidBranchName("feature/42")).toBe(false);
    });
  });
});
