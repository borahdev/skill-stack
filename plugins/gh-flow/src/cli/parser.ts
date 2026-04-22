import { Command } from './command';

/**
 * Parses raw CLI input into structured Command objects.
 * Handles: --flag, -f, --flag=value, positional args, -- stop
 */
export class CommandParser {
  /**
   * Parse a raw CLI input string into a Command object.
   *
   * @param input - Raw command string (e.g., "gh-flow feature/1 --dry-run --verbose")
   * @returns Parsed Command object
   */
  static parse(input: string): Command {
    const tokens = this.tokenize(input);

    if (tokens.length === 0) {
      return new Command('', [], {}, input);
    }

    const name = tokens[0]!;
    const args: string[] = [];
    const flags: Record<string, boolean | string> = {};

    let i = 1;
    while (i < tokens.length) {
      const token = tokens[i]!;

      // Stop parsing at --
      if (token === '--') {
        // Remaining tokens are positional args
        args.push(...tokens.slice(i + 1));
        break;
      }

      if (token.startsWith('--')) {
        // Long flag: --flag or --flag=value
        const equalsIndex = token.indexOf('=');
        if (equalsIndex !== -1) {
          const key = token.substring(2, equalsIndex);
          const value = token.substring(equalsIndex + 1);
          flags[key] = value;
        } else {
          flags[token.substring(2)] = true;
        }
        i++;
      } else if (token.startsWith('-') && token.length === 2) {
        // Short flag: -f
        flags[token.substring(1)] = true;
        i++;
      } else if (token.startsWith('-') && token.length > 2 && !token.startsWith('--')) {
        // Combined short flags: -abc or -f=value
        const equalsIndex = token.indexOf('=');
        if (equalsIndex !== -1) {
          const key = token.substring(1, equalsIndex);
          const value = token.substring(equalsIndex + 1);
          flags[key] = value;
        } else {
          // Treat as single short flag
          flags[token.substring(1)] = true;
        }
        i++;
      } else {
        // Positional argument
        args.push(token);
        i++;
      }
    }

    return new Command(name, args, flags, input);
  }

  /**
   * Tokenize a raw input string into an array of tokens.
   * Handles quoted strings and escaped spaces.
   */
  private static tokenize(input: string): string[] {
    const tokens: string[] = [];
    let current = '';
    let inQuotes = false;
    let quoteChar = '';

    for (let i = 0; i < input.length; i++) {
      const char = input[i];

      if (inQuotes) {
        if (char === quoteChar) {
          inQuotes = false;
          tokens.push(current);
          current = '';
        } else {
          current += char;
        }
      } else if (char === '"' || char === "'") {
        inQuotes = true;
        quoteChar = char;
      } else if (char === ' ') {
        if (current.length > 0) {
          tokens.push(current);
          current = '';
        }
      } else {
        current += char;
      }
    }

    if (current.length > 0) {
      tokens.push(current);
    }

    return tokens;
  }
}
