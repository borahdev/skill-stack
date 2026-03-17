import { Command, Interceptor } from '../../../../scripts/cli';
import type { InterceptorResult } from '../../../../scripts/cli';
import { isValidBranchName, getBranchNameError } from '../branch-validator';

/**
 * Validates branch names on `git checkout -b` / `git switch -c`.
 * Blocks creation of branches that don't follow the naming convention.
 */
export class BranchNameInterceptor extends Interceptor {
  intercept(command: Command): InterceptorResult | null {
    if (command.name !== 'git') {
      return null;
    }

    const branchName = this.extractNewBranchName(command);
    if (!branchName) {
      return null;
    }

    if (isValidBranchName(branchName)) {
      return null;
    }

    return {
      action: 'block',
      message: [
        `Invalid branch name: "${branchName}"`,
        getBranchNameError(branchName),
        '',
        'Expected format: type/<issue-number>-<kebab-description>',
        'Valid types: feature, bugfix, hotfix',
        'Example: feature/42-add-user-auth',
      ].join('\n'),
    };
  }

  /**
   * Extract the new branch name from checkout -b or switch -c commands.
   * Returns null if this isn't a branch-creation command.
   */
  private extractNewBranchName(command: Command): string | null {
    const subcommand = command.args[0];

    if (subcommand === 'checkout' && this.hasFlag(command, 'b')) {
      return command.args[1] ?? null;
    }

    if (subcommand === 'switch' && this.hasFlag(command, 'c')) {
      return command.args[1] ?? null;
    }

    return null;
  }
}
