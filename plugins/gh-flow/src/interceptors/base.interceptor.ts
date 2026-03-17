import { Command, Interceptor } from '../../../../scripts/cli';
import type { InterceptorResult } from '../../../../scripts/cli/interceptor';

/**
 * Example concrete interceptor that demonstrates the pattern.
 *
 * This interceptor matches commands by name and can check for specific flags.
 */
export class BaseInterceptor extends Interceptor {
  private commandName: string | RegExp;
  private requiredFlags?: string[];

  /**
   * Create a base interceptor.
   *
   * @param commandName - Command name or regex to match
   * @param requiredFlags - Optional list of flags that must be present
   */
  constructor(commandName: string | RegExp, requiredFlags?: string[]) {
    super();
    this.commandName = commandName;
    this.requiredFlags = requiredFlags;
  }

  /**
   * Returns InterceptorResult if command name and all required flags match,
   * null otherwise.
   */
  intercept(command: Command): InterceptorResult | null {
    if (!this.matchPattern(command, this.commandName)) {
      return null;
    }

    if (this.requiredFlags) {
      for (const flag of this.requiredFlags) {
        if (!this.hasFlag(command, flag)) {
          return null;
        }
      }
    }

    return { action: 'allow' };
  }
}
