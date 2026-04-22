import { Command } from './command';

export type InterceptorAction = 'allow' | 'block';

export interface InterceptorResult {
  action: InterceptorAction;
  message?: string;
}

/**
 * Abstract base class for all command interceptors.
 *
 * Concrete interceptors must implement the `intercept` method
 * to define their matching logic.
 */
export abstract class Interceptor {
  /**
   * Determine if this interceptor should handle the given command.
   *
   * @param command - The parsed command to evaluate
   * @returns InterceptorResult if this interceptor matches, null to pass to next interceptor
   */
  abstract intercept(command: Command): InterceptorResult | null;

  /**
   * Protected helper for pattern matching against command name.
   *
   * @param command - The command to match
   * @param pattern - The pattern to match against (exact match or regex)
   * @returns true if the command name matches the pattern
   */
  protected matchPattern(command: Command, pattern: string | RegExp): boolean {
    if (pattern instanceof RegExp) {
      return pattern.test(command.name);
    }
    return command.name === pattern;
  }

  /**
   * Protected helper for checking if a flag is present.
   *
   * @param command - The command to check
   * @param flagName - The flag to look for
   * @returns true if the flag exists and is truthy
   */
  protected hasFlag(command: Command, flagName: string): boolean {
    return flagName in command.flags && !!command.flags[flagName];
  }

  /**
   * Protected helper for getting a flag value.
   *
   * @param command - The command to check
   * @param flagName - The flag to look for
   * @returns The flag value if present, undefined otherwise
   */
  protected getFlagValue(command: Command, flagName: string): string | undefined {
    const value = command.flags[flagName];
    if (typeof value === 'string') {
      return value;
    }
    return undefined;
  }
}
