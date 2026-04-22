import { Command } from './command';
import { CommandParser } from './parser';
import { Interceptor, type InterceptorResult } from './interceptor';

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
   * Split a raw command string on shell operators (&&, ||, ;)
   * into individual command strings, respecting quoted segments.
   */
  private static splitShellCommands(input: string): string[] {
    const commands: string[] = [];
    let current = '';
    let inSingle = false;
    let inDouble = false;

    for (let i = 0; i < input.length; i++) {
      const ch = input[i]!;

      if (inSingle) {
        current += ch;
        if (ch === "'") inSingle = false;
        continue;
      }
      if (inDouble) {
        current += ch;
        if (ch === '"') inDouble = false;
        continue;
      }

      if (ch === "'") { inSingle = true; current += ch; continue; }
      if (ch === '"') { inDouble = true; current += ch; continue; }

      // Check for && or ||
      if ((ch === '&' || ch === '|') && input[i + 1] === ch) {
        if (current.trim()) commands.push(current.trim());
        current = '';
        i++; // skip second char
        continue;
      }

      // Check for ;
      if (ch === ';') {
        if (current.trim()) commands.push(current.trim());
        current = '';
        continue;
      }

      current += ch;
    }

    if (current.trim()) commands.push(current.trim());
    return commands;
  }

  /**
   * Execute the interception chain on a command string.
   * Splits on shell operators (&&, ||, ;) and checks each sub-command.
   *
   * @param command - The raw command string to intercept
   * @returns InterceptorResult if any interceptor matched, null otherwise
   */
  execute(command: string): InterceptorResult | null {
    const subCommands = InterceptorRegistry.splitShellCommands(command);
    for (const sub of subCommands) {
      const parsedCommand = CommandParser.parse(sub);
      const result = this.executeParsed(parsedCommand);
      if (result !== null) return result;
    }
    return null;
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
