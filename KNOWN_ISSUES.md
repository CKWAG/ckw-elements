# Known issues

## Select options cannot have an empty value

`Select` is built on `@radix-ui/react-select` 2.4.1. Radix reserves the empty
string (`''`) to represent no selection and show the placeholder. An option
with an empty value is passed directly to Radix as a `Select.Item`, which
throws during rendering. Since `SelectOption.value` is typed as `string`, this
constraint is not currently enforced by TypeScript.

For example, this causes the `Select` to fail when it renders:

```tsx
<Select
  label="Country"
  placeholder="Choose a country"
  options={[
    { value: '', label: 'No country' },
    { value: 'ch', label: 'Switzerland' },
  ]}
/>
```

Use the placeholder for the unselected state, and give every actual option a
non-empty value. If source data uses an empty string for a real choice, map it
to a stable non-empty value before passing it to `Select`, then translate it
back at the application boundary.

## TypeScript 7 has no compiler API

The workspace uses TypeScript 7 (the native `tsc`). Its `typescript` package
does not export the classic JavaScript compiler API (`createProgram`,
`findConfigFile` and so on); a new API is planned for TypeScript 7.1.

Storybook's optional `typescript` peer resolves to the same TypeScript 7. This
is fine for the default `react-docgen` engine, which builds the props tables
and controls without TypeScript. Storybook features that load the compiler API
do not work with TypeScript 7:

- `typescript.reactDocgen: 'react-docgen-typescript'`
- the experimental `componentsManifest`, `experimentalReactComponentMeta` and
  `experimentalDocgenServer` features

Before enabling one of them, give Storybook TypeScript 6 through the official
compatibility package by adding this to `apps/storybook/package.json`:

```json
{
  "devDependencies": {
    "typescript": "npm:@typescript/typescript6@^6.0.2"
  }
}
```

The root `tsc` stays on TypeScript 7. Figma Code Connect (`pnpm figma:parse`)
is not affected because it ships its own TypeScript 6.

## Storybook dev logs "outdated JSX transform"

The repo compiles JSX with the classic runtime (`"jsx": "react"` in
`tsconfig.base.json`). In the Storybook dev server, Vite 8 transforms JSX with
Oxc, which adds `__self` and `__source` props to every `React.createElement`
call. React 19 sees these props and logs once per preview load:

```
Your app (or one of its dependencies) is using an outdated JSX transform.
```

The warning is harmless and only appears in development. The Storybook build
and the published packages are not affected. It goes away when the repo
switches to the automatic JSX runtime.

## Token colour contrast below WCAG AA

The browser tests (axe, real Chromium) found two token pairs below the 4.5:1 contrast that WCAG 2.2 AA
requires for normal text:

| Where                                    | Tokens                                    | Ratio  |
| ---------------------------------------- | ----------------------------------------- | ------ |
| `Badge` with `status="error"`            | `--status-error-text` on `--status-error` | 4.28:1 |
| Placeholder in `Select` and `InputField` | `--text-tertiary` on `--background-input` | 3.05:1 |

Both are design decisions in the CKW Elements Figma file; the fix belongs in the tokens (Tokens Studio), not in
component CSS. Until then, tests and Storybook a11y checks exclude exactly these selectors for the
`color-contrast` rule only; every other axe rule still checks them. In component tests this is the
`contrastExclude` option of `axe()` (`packages/components/src/test/axe.ts`), with a comment pointing here.
axe cannot check the native `::placeholder` of `InputField`, so only the `Select` placeholder needs an
exclusion, but the same token applies. Remove the exclusions once the tokens are changed.

## SegmentedControl selects on arrow keys only while the key is held

`SegmentedControl` uses `@radix-ui/react-radio-group`. Radix moves focus on the next tick after `keydown` and
selects the focused radio only if an arrow key is still pressed at that moment. This is a test-tooling
constraint: test helpers that send `keydown` and `keyup` at once (for example Playwright `press` or
`userEvent.keyboard('{ArrowRight}')`) move focus without selecting. The keyboard tests therefore hold the key
(`{ArrowRight>}`), wait until focus has moved, and only then release it (`{/ArrowRight}`).

## Required Select focuses the hidden native select

`Select` is built on `@radix-ui/react-select`, which takes part in form validation through a hidden native
`<select>` (`aria-hidden="true"`, `tabindex="-1"`, visually hidden). With `required` and no value, an invalid
submit makes the browser focus that hidden element and anchor its validation bubble to it: keyboard and screen
reader users end up on an element they cannot see or use, and the visible trigger gets no focus.

Workaround in `Select.tsx`: the root listens for the `invalid` event in the capture phase (it does not bubble).
For the hidden select it calls `preventDefault()`, which stops the browser from focusing it and from showing the
native bubble, and focuses the trigger instead. Because the native bubble is suppressed, show the reason with
`errorText`. Limitation: the browser still focuses the first invalid control it handles itself, so when another
field of the form is invalid too, that field ends up focused, even if it comes after the Select. Remove the
workaround if Radix moves focus to the trigger itself.
