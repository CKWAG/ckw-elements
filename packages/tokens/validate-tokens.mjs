const TOKEN_SEGMENT_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const GENERATED_NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const JS_IDENTIFIER_PATTERN = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const CSS_PROPERTY_PATTERN = /^--(?:ckw-)?[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const COLOR_PATTERN = /^#[\da-f]{6}(?:[\da-f]{2})?$/i;
const COLOR_REFERENCE_PATTERN = /^\{[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*\}$/;
const GRADIENT_PATTERN =
  /^linear-gradient\(\s*(?:-?\d+(?:\.\d+)?deg|to (?:top|right|bottom|left)(?: (?:top|right|bottom|left))?)\s*,\s*#[\da-f]{6}(?:[\da-f]{2})?\s+\d+(?:\.\d+)?%\s*,\s*#[\da-f]{6}(?:[\da-f]{2})?\s+\d+(?:\.\d+)?%\s*\)$/i;
const DIMENSION_PATTERN = /^-?(?:\d+(?:\.\d+)?|\.\d+)px$/;
const FONT_FAMILY_NAME = '(?:"[A-Za-z0-9 -]+"|[A-Za-z][A-Za-z0-9-]*(?: [A-Za-z][A-Za-z0-9-]*)*)';
const FONT_FAMILY_PATTERN = new RegExp(`^${FONT_FAMILY_NAME}(?:,\\s*${FONT_FAMILY_NAME})*$`);
const FONT_WEIGHT_PATTERN = /^(?:Book|Medium|Bold|[1-9]\d{0,3})$/;
const CSS_LENGTH = '-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)px';
const SHADOW_COLOR =
  'rgba\\(\\s*\\d+(?:\\.\\d+)?\\s*,\\s*\\d+(?:\\.\\d+)?\\s*,\\s*\\d+(?:\\.\\d+)?\\s*,\\s*(?:0|1|0?\\.\\d+)\\s*\\)';
const SHADOW_PATTERN = new RegExp(
  `^(?:${CSS_LENGTH}\\s+){4}(?:${SHADOW_COLOR}|#[\\da-f]{6}(?:[\\da-f]{2})?)(?:\\s*,\\s*(?:${CSS_LENGTH}\\s+){4}(?:${SHADOW_COLOR}|#[\\da-f]{6}(?:[\\da-f]{2})?))*$`,
  'i',
);
const SUPPORTED_TYPES = new Set(['color', 'dimension', 'fontFamily', 'fontWeight', 'shadow']);
const RESERVED_JS_IDENTIFIERS = new Set([
  'arguments',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'eval',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'function',
  'if',
  'implements',
  'import',
  'in',
  'instanceof',
  'interface',
  'let',
  'new',
  'null',
  'package',
  'private',
  'protected',
  'public',
  'return',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'typeof',
  'var',
  'void',
  'while',
  'with',
  'yield',
]);
const ALLOWED_CSS_PROPERTIES = new Set(['font-family', 'font-size', 'font-weight', 'line-height']);

/**
 * Return the token name emitted by the Style Dictionary name transform.
 */
export function getGeneratedTokenName(path) {
  if (!Array.isArray(path) || path.length === 0) {
    throw new Error('Token path must contain at least one segment.');
  }

  for (const segment of path) {
    if (typeof segment !== 'string' || !TOKEN_SEGMENT_PATTERN.test(segment)) {
      throw new Error(`Unsafe token path segment: ${String(segment)}`);
    }
  }

  const nameParts = [...path];
  if (nameParts[0] === 'primitive') {
    nameParts.shift();
  } else if (nameParts[0] === 'semantic') {
    nameParts.shift();
    if (nameParts[0] === 'color') nameParts.shift();
  } else if (nameParts[0] === 'typography') {
    nameParts.shift();
    nameParts.shift();
  }

  const name = nameParts.join('-');
  if (!GENERATED_NAME_PATTERN.test(name)) {
    throw new Error(`Unsafe generated token name: ${name}`);
  }

  return name;
}

/**
 * Validate token paths and values before they can become JavaScript or CSS source.
 */
export function assertValidTokens(tokens) {
  if (!isRecord(tokens)) {
    throw new Error('Token document must be an object.');
  }

  const cssNames = new Map();
  const jsNames = new Map();

  function visit(node, path = [], inheritedType) {
    if (!isRecord(node)) {
      throw new Error(`Token group must be an object at ${path.join('.') || '<root>'}.`);
    }

    const type = node.$type ?? inheritedType;
    if (Object.hasOwn(node, '$value')) {
      const name = getGeneratedTokenName(path);
      if (!SUPPORTED_TYPES.has(type)) {
        throw new Error(`Unsupported token type "${String(type)}" at ${path.join('.')}.`);
      }

      assertSafeValue(type, node.$value, path);

      const previousCssPath = cssNames.get(name);
      if (previousCssPath && !isResponsiveTypographyPair(previousCssPath, path)) {
        throw new Error(
          `Duplicate generated CSS token name "${name}" at ${previousCssPath.join('.')} and ${path.join('.')}.`,
        );
      }
      cssNames.set(name, path);

      const jsName = toCamelCase(path[0] === 'typography' ? `${path[1]}-${name}` : name);
      if (!JS_IDENTIFIER_PATTERN.test(jsName) || RESERVED_JS_IDENTIFIERS.has(jsName)) {
        throw new Error(`Unsafe JavaScript export name "${jsName}" at ${path.join('.')}.`);
      }

      const previousJsPath = jsNames.get(jsName);
      if (previousJsPath) {
        throw new Error(
          `Duplicate JavaScript export name "${jsName}" at ${previousJsPath.join('.')} and ${path.join('.')}.`,
        );
      }
      jsNames.set(jsName, path);
      return;
    }

    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('$')) continue;
      visit(value, [...path, key], type);
    }
  }

  visit(tokens);
}

/**
 * Reject generated CSS outside the token pipeline's expected selectors and declarations.
 */
export function assertSafeGeneratedCss(css) {
  if (typeof css !== 'string') {
    throw new Error('Generated CSS must be a string.');
  }

  const lines = css.replace(/\/\*[\s\S]*?\*\//g, '').split('\n');
  const blocks = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line === '}') {
      if (blocks.length === 0) throw new Error('Unexpected closing brace in generated CSS.');
      blocks.pop();
      continue;
    }

    if (line.endsWith('{')) {
      const selector = line.slice(0, -1).trim();
      const parent = blocks.at(-1);
      const allowed =
        (selector === '@media (max-width: 767px)' && !parent) ||
        (selector === ':root' && (!parent || parent === '@media (max-width: 767px)')) ||
        (selector === '[data-theme="dark"]' && !parent) ||
        (/^\.(?:ckw-)?text-[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(selector) && !parent);

      if (!allowed) throw new Error(`Unexpected selector or at-rule in generated CSS: ${selector}`);
      blocks.push(selector);
      continue;
    }

    if (blocks.length === 0) {
      throw new Error(`Unexpected content outside a CSS block: ${line}`);
    }

    const declaration = line.match(/^(--[a-z0-9-]+|[a-z-]+):\s*([^;{}]+);$/);
    if (!declaration) throw new Error(`Invalid generated CSS declaration: ${line}`);

    const [, property, value] = declaration;
    if (property.startsWith('--')) {
      if (!CSS_PROPERTY_PATTERN.test(property)) {
        throw new Error(`Unsafe generated CSS custom property: ${property}`);
      }
      if (/[;{}]/.test(value)) throw new Error(`Unsafe generated CSS value for ${property}.`);
    } else if (
      !ALLOWED_CSS_PROPERTIES.has(property) ||
      !/^var\(--(?:ckw-)?[a-z][a-z0-9]*(?:-[a-z0-9]+)*\)$/.test(value)
    ) {
      throw new Error(`Unexpected generated CSS declaration: ${line}`);
    }
  }

  if (blocks.length > 0) throw new Error('Unclosed block in generated CSS.');
}

function assertSafeValue(type, value, path) {
  if (typeof value !== 'string') {
    throw new Error(`Token value must be a string at ${path.join('.')}.`);
  }

  let valid = false;
  switch (type) {
    case 'color':
      valid =
        COLOR_PATTERN.test(value) ||
        COLOR_REFERENCE_PATTERN.test(value) ||
        GRADIENT_PATTERN.test(value);
      break;
    case 'dimension':
      valid = DIMENSION_PATTERN.test(value);
      break;
    case 'fontFamily':
      valid = FONT_FAMILY_PATTERN.test(value);
      break;
    case 'fontWeight':
      valid = FONT_WEIGHT_PATTERN.test(value);
      break;
    case 'shadow':
      valid = value === 'none' || SHADOW_PATTERN.test(value);
      break;
  }

  if (!valid) {
    throw new Error(`Unsafe ${type} token value at ${path.join('.')}.`);
  }
}

function isResponsiveTypographyPair(firstPath, secondPath) {
  return (
    firstPath[0] === 'typography' &&
    secondPath[0] === 'typography' &&
    firstPath[1] !== secondPath[1] &&
    firstPath.slice(2).join('.') === secondPath.slice(2).join('.')
  );
}

function toCamelCase(name) {
  return name.replace(/-([a-z0-9])/g, (_, character) => character.toUpperCase());
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
