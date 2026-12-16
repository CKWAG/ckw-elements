import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertSafeGeneratedCss,
  assertValidTokens,
  getGeneratedTokenName,
} from './validate-tokens.mjs';

const validTokens = {
  primitive: {
    color: {
      green: {
        300: { $value: '#86bc46', $type: 'color' },
      },
    },
    spacing: {
      xs: { $value: '4px', $type: 'dimension' },
    },
    'font-family': {
      brand: {
        $value: 'Gotham, "Helvetica Neue", Arial, system-ui, sans-serif',
        $type: 'fontFamily',
      },
    },
  },
  semantic: {
    color: {
      primary: { $value: '{primitive.color.green.300}', $type: 'color' },
    },
  },
  typography: {
    desktop: {
      body: {
        size: { $value: '16px', $type: 'dimension' },
      },
    },
    mobile: {
      body: {
        size: { $value: '14px', $type: 'dimension' },
      },
    },
  },
};

test('accepts safe token values and responsive typography aliases', () => {
  assert.doesNotThrow(() => assertValidTokens(validTokens));
  assert.equal(getGeneratedTokenName(['primitive', 'color', 'green', '300']), 'color-green-300');
  assert.equal(getGeneratedTokenName(['typography', 'desktop', 'body', 'size']), 'body-size');
});

test('rejects unsafe token names and JavaScript reserved exports', () => {
  assert.throws(
    () => getGeneratedTokenName(['primitive', 'color', 'green;export const injected']),
    /Unsafe token path segment/,
  );
  assert.throws(
    () =>
      assertValidTokens({
        semantic: {
          color: {
            default: { $value: '#86bc46', $type: 'color' },
          },
        },
      }),
    /Unsafe JavaScript export name/,
  );
});

test('rejects CSS-breaking and unsupported values by token type', () => {
  assert.throws(
    () =>
      assertValidTokens({
        semantic: {
          color: {
            primary: { $value: '#86bc46; } .injected { color: red', $type: 'color' },
          },
        },
      }),
    /Unsafe color token value/,
  );
  assert.throws(
    () =>
      assertValidTokens({
        primitive: {
          spacing: {
            xs: { $value: '4px; color: red', $type: 'dimension' },
          },
        },
      }),
    /Unsafe dimension token value/,
  );
});

test('rejects unexpected CSS selectors and declarations', () => {
  assert.doesNotThrow(() =>
    assertSafeGeneratedCss(
      '/* generated */\n:root {\n  --color-green-300: #86bc46;\n}\n' +
        '@media (max-width: 767px) {\n  :root {\n    --body-size: 14px;\n  }\n}\n' +
        '.ckw-text-body-m {\n  font-size: var(--ckw-text-body-m-font-size);\n}\n',
    ),
  );
  assert.throws(
    () => assertSafeGeneratedCss('.injected {\n  color: red;\n}'),
    /Unexpected selector or at-rule/,
  );
  assert.throws(
    () => assertSafeGeneratedCss(':root {\n  --safe-token: red; } .injected { color: red;\n}'),
    /Invalid generated CSS declaration/,
  );
});
