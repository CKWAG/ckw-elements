import axeCore from 'axe-core';
import type { AxeResults, RunOptions } from 'axe-core';

/**
 * Runs axe-core against a rendered element in the real browser.
 * All rules are enabled, colour contrast included, because tokens and
 * component CSS are loaded in the test page.
 */
export async function axe(
  element: Element,
  options: RunOptions = {},
  /** Selectors to leave out, only for documented issues in KNOWN_ISSUES.md. */
  exclude: string[] = [],
): Promise<AxeResults> {
  const context = exclude.length ? { include: [element], exclude } : element;
  return axeCore.run(context, { resultTypes: ['violations'], ...options });
}

/**
 * Vitest matcher: passes when an axe result has no violations and prints each
 * violation with the affected selectors otherwise.
 */
export function toHaveNoViolations(results: AxeResults) {
  const { violations } = results;
  const pass = violations.length === 0;
  const message = () =>
    pass
      ? 'Expected axe violations, found none.'
      : violations
          .map(
            (v) =>
              `${v.id} (${v.impact ?? 'n/a'}): ${v.help}\n` +
              v.nodes
                .map((n) => `  - ${n.target.join(' ')}\n    ${n.failureSummary ?? ''}`)
                .join('\n'),
          )
          .join('\n\n');
  return { pass, message };
}
