import 'vitest';

interface AxeMatchers<R = unknown> {
  /** Passes when the axe result has no violations. */
  toHaveNoViolations(): R;
}

declare module 'vitest' {
  interface Assertion<T = any> extends AxeMatchers<T> {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
