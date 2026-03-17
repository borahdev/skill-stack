/**
 * Represents a parsed CLI command with its arguments and flags.
 */
export class Command {
  /** The command name (first positional argument) */
  name: string;

  /** Positional arguments after the command name */
  args: string[];

  /** Parsed flags: { flag: true } for booleans, { flag: "value" } for values */
  flags: Record<string, boolean | string>;

  /** The original raw input string */
  rawInput: string;

  constructor(
    name: string,
    args: string[],
    flags: Record<string, boolean | string>,
    rawInput: string
  ) {
    this.name = name;
    this.args = args;
    this.flags = flags;
    this.rawInput = rawInput;
  }
}
