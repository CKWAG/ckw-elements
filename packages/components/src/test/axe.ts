import axeCore from 'axe-core';
import type { AxeResults } from 'axe-core';

/** Options for {@link axe}. */
export interface AxeOptions {
  /**
   * Selectors left out of the `color-contrast` rule only; every other rule still
   * checks them. Only for token contrast issues documented in KNOWN_ISSUES.md.
   */
  contrastExclude?: string[];
}

/**
 * Runs axe-core against a rendered element in the real browser.
 * All rules are enabled, colour contrast included, because tokens and
 * component CSS are loaded in the test page.
 */
export async function axe(
  element: Element,
  { contrastExclude = [] }: AxeOptions = {},
): Promise<AxeResults> {
  if (contrastExclude.length === 0) {
    return axeCore.run(element, { resultTypes: ['violations'] });
  }

  // axe-core cannot exclude nodes from a single rule, so colour contrast runs
  // separately with the exclusions and all other rules run on the full element.
  const allButContrast = await axeCore.run(element, {
    resultTypes: ['violations'],
    rules: { 'color-contrast': { enabled: false } },
  });
  const contrast = await axeCore.run(
    { include: [element], exclude: contrastExclude },
    { resultTypes: ['violations'], runOnly: { type: 'rule', values: ['color-contrast'] } },
  );
  return {
    ...allButContrast,
    violations: [...allButContrast.violations, ...contrast.violations],
  };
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
