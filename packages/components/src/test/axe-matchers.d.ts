import 'vitest';

declare module 'vitest' {
  interface Matchers<T = any> {
    /** Passes when the axe result has no violations. */
    toHaveNoViolations(): T;
  }
}
