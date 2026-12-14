import '@ckwag/elements-tokens/tokens.css';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, expect } from 'vitest';
import { toHaveNoViolations } from './axe.js';

expect.extend({ toHaveNoViolations });

afterEach(() => {
  cleanup();
});
