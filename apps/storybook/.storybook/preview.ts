import type { Preview } from '@storybook/react-vite';
import ckwTheme from './theme';

// CKW design tokens (consumed by token swatches / samples)
import '@ckwag/elements-tokens/tokens.css';

// Documentation chrome styles (CKW design tokens, Gotham, JetBrains Mono @font-face)
import '../src/docs.css';

const preview: Preview = {
  parameters: {
    a11y: {
      // Every story is an axe test in `pnpm test` (addon-vitest); violations fail CI.
      test: 'error',
      context: { include: ['body'] },
      config: {
        rules: [
          {
            // Token contrast below WCAG AA, see KNOWN_ISSUES.md "Token colour contrast".
            // Only the contrast rule skips these nodes. Remove once the tokens are fixed in Figma.
            id: 'color-contrast',
            selector:
              '*:not(.ckw-badge--error .ckw-badge__label):not([data-placeholder] > .ckw-select__value > span)',
          },
        ],
      },
    },
    docs: {
      theme: ckwTheme,
      codePanel: true,
    },
    options: {
      storySort: {
        includeNames: true,
        order: [
          'Welcome',
          'Getting Started',
          ['React', 'Releases', 'Storybook Standards', 'Prototyping with AI Agents'],
          'Foundations',
          ['Typography', 'Colors', 'Spacings', 'Borders', 'Shadows', 'Icons'],
          'Components',
          // Components alphabetically, each page as Docs → Playground → examples
          [
            'Alert Dialog',
            ['Docs', 'Playground', '*'],
            'Badge',
            ['Docs', 'Playground', '*'],
            'Button',
            ['Docs', 'Playground', '*'],
            'Card',
            ['Docs', 'Playground', '*'],
            'Checkbox',
            ['Docs', 'Playground', '*'],
            'Dialog',
            ['Docs', 'Playground', '*'],
            'Inline Message',
            ['Docs', 'Playground', '*'],
            'Input Field',
            ['Docs', 'Playground', '*'],
            'Key-Value List',
            ['Docs', 'Playground', '*'],
            'Loading Spinner',
            ['Docs', 'Playground', '*'],
            'Password Input',
            ['Docs', 'Playground', '*'],
            'Radio Group',
            ['Docs', 'Playground', '*'],
            'Segmented Control',
            ['Docs', 'Playground', '*'],
            'Select',
            ['Docs', 'Playground', '*'],
            'Text Link',
            ['Docs', 'Playground', '*'],
            'Textarea',
            ['Docs', 'Playground', '*'],
            '*',
            ['Docs', 'Playground', '*'],
          ],
        ],
      },
    },
  },
};

export default preview;
