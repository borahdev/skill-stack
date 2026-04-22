/**
 * Strip quoted string values from a bash command before pattern matching.
 * Prevents hooks from false-positive matching keywords that appear inside
 * --body, --title, or other flag argument values.
 *
 * e.g. `gh issue create --body "gh pr merge 42"` → `gh issue create --body ""`
 */
export function stripQuotedArgs(command: string): string {
  return command
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\]|\\.)*'/g, "''");
}
