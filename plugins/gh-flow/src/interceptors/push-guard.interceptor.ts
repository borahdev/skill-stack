import { Command, Interceptor } from '../../../../scripts/cli';
import type { InterceptorResult } from '../../../../scripts/cli';

const PROTECTED_BRANCHES = ['main', 'master'];

/**
 * Blocks direct `git push` to protected branches (main/master).
 * Claude must use a PR instead.
 */
export class PushGuardInterceptor extends Interceptor {
  intercept(command: Command): InterceptorResult | null {
    // Only care about `git push ...`
    if (command.name !== 'git' || command.args[0] !== 'push') {
      return null;
    }

    const targetBranch = this.resolveTargetBranch(command);
    if (!targetBranch || !PROTECTED_BRANCHES.includes(targetBranch)) {
      return null;
    }

    return {
      action: 'block',
      message: [
        `Direct push to '${targetBranch}' is not allowed.`,
        'Use a feature branch and open a pull request instead:',
        '  1. git checkout -b feature/<issue>-<description>',
        '  2. git push origin <branch>',
        '  3. gh pr create --base main',
      ].join('\n'),
    };
  }

  /**
   * Resolve the target branch from push args.
   * Handles: git push origin <branch>
   */
  private resolveTargetBranch(command: Command): string | null {
    const pushArgs = command.args.slice(1); // drop 'push'
    const nonFlagArgs = pushArgs.filter(a => !a.startsWith('-'));

    // git push origin <branch>  →  nonFlagArgs[1]
    if (nonFlagArgs.length >= 2) {
      return nonFlagArgs[1]!;
    }

    return null;
  }
}
