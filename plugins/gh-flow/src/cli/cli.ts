import { CommandParser } from './parser';
import { InterceptorRegistry } from './registry';
import type { InterceptorResult } from './interceptor';

/**
 * CLI entry point that initializes and runs the interceptor system.
 *
 * Takes an initial command string, creates the registry,
 * and executes the interception chain.
 */
export class CLI {
  private command: string;
  private registry: InterceptorRegistry;

  /**
   * Create a new CLI instance.
   *
   * @param command - The initial command string to process
   */
  constructor(command: string) {
    this.command = command;
    this.registry = new InterceptorRegistry();
  }

  /**
   * Get the registry for manual interceptor registration.
   */
  getRegistry(): InterceptorRegistry {
    return this.registry;
  }

  /**
   * Run the interception chain on the initial command.
   *
   * @returns InterceptorResult if any interceptor matched, null otherwise
   */
  run(): InterceptorResult | null {
    return this.registry.execute(this.command);
  }

  /**
   * Run the interception chain on a custom command.
   *
   * @param command - The command string to process
   * @returns InterceptorResult if any interceptor matched, null otherwise
   */
  runCommand(command: string): InterceptorResult | null {
    return this.registry.execute(command);
  }

  /**
   * Get the parsed command object.
   */
  parseCommand() {
    return CommandParser.parse(this.command);
  }
}

{
  {
    const cli = new CLI('gh repo create repository-name --private');
}}