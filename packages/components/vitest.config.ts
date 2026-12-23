import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/**
 * Component tests run in a real Chromium (Vitest browser mode), so layout,
 * CSS, focus and accessibility names behave as they do for users. Storybook
 * stories are tested separately in apps/storybook (addon-vitest + addon-a11y).
 */
export default defineConfig({
  // Pre-bundle every dependency the tests load, so Vite never re-optimises and
  // reloads the browser in the middle of a run (cold CI cache, new dependency).
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      '@testing-library/react',
      '@testing-library/jest-dom/vitest',
      'axe-core',
      '@radix-ui/react-accordion',
      '@radix-ui/react-alert-dialog',
      '@radix-ui/react-dialog',
      '@radix-ui/react-radio-group',
      '@radix-ui/react-select',
      '@radix-ui/react-slot',
    ],
  },
  test: {
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
      screenshotFailures: false,
    },
  },
});
