import { Command } from './command';
import { CommandParser } from './parser';
import { Interceptor, InterceptorResult } from './interceptor';

/**
 * Central registry that manages and chains interceptors.
 *
 * Uses Chain of Responsibility pattern: iterates through
 * registered interceptors until one returns true.
 */
export class InterceptorRegistry {
  private interceptors: Interceptor[] = [];

  /**
   * Register a new interceptor.
   *
   * @param interceptor - The interceptor to register
   */
  register(interceptor: Interceptor): void {
    this.interceptors.push(interceptor);
  }

  /**
   * Unregister an interceptor.
   *
   * @param interceptor - The interceptor to remove
   */
  unregister(interceptor: Interceptor): void {
    const index = this.interceptors.indexOf(interceptor);
    if (index !== -1) {
      this.interceptors.splice(index, 1);
    }
  }

  /**
   * Execute the interception chain on a command string.
   *
   * @param command - The raw command string to intercept
   * @returns InterceptorResult if any interceptor matched, null otherwise
   */
  execute(command: string): InterceptorResult | null {
    const parsedCommand = CommandParser.parse(command);
    return this.executeParsed(parsedCommand);
  }

  /**
   * Execute the interception chain on a parsed Command object.
   *
   * @param command - The parsed command to intercept
   * @returns InterceptorResult if any interceptor matched, null otherwise
   */
  executeParsed(command: Command): InterceptorResult | null {
    for (const interceptor of this.interceptors) {
      const result = interceptor.intercept(command);
      if (result !== null) return result;
    }
    return null;
  }

  /**
   * Get the number of registered interceptors.
   */
  count(): number {
    return this.interceptors.length;
  }

  /**
   * Get all registered interceptors.
   */
  getAll(): Interceptor[] {
    return [...this.interceptors];
  }
}
