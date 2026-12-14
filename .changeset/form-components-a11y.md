---
'@ckwag/elements': minor
---

Form components: accessibility and API consistency.

- `CheckboxGroup` and `RadioGroup` forward their ref and native `div` props to the group element.
- `InputField`, `Select`, `CheckboxGroup` and `RadioGroup` have an `infoLabel` prop for the accessible name of
  the info button. `Select` also accepts `form` and `aria-describedby`, and sets `aria-required`.
- `PasswordInput` points its visibility toggle at the input with `aria-controls`.
- `CheckboxGroup` no longer sets `aria-invalid` on the group (not supported on `role="group"`); each checkbox
  carries it. `RadioGroup` keeps it on the `radiogroup`.
- `InputField`, `PasswordInput` and `Select` keep the idle focus ring hidden and the Select list visible in Windows High
  Contrast (`forced-colors`); transitions respect `prefers-reduced-motion`.
- `RadioGroup` (uncontrolled) lets the native radios own their state, so `form.reset()` returns to
  `defaultValue` and the next render no longer flips it back.
- `Select` passes native and ARIA props (`onFocus`, `onBlur`, `aria-label`, `data-*`, ...) to the trigger. A
  required `Select` now focuses its trigger on an invalid submit instead of Radix's hidden native select.
- Errored `InputField`, `PasswordInput` and `Select` show the default focus ring on focus, so focus stays visible.
- `description` of `InputField`, `Select`, `CheckboxGroup` and `RadioGroup` renders in a `div` (same
  `ckw-input-field__description` class), so block content is valid.
- `PasswordInput` turns off `spellCheck`, `autoCapitalize` and `autoCorrect` on the input (override with props).
- The published ESM now resolves in Node and webpack (`fullySpecified`): relative imports carry `.js`.

**Changed defaults (check your usage):**

- `InputField` and `PasswordInput` no longer default to `label="Label"` and `placeholder="Placeholder"`. Without
  `label` no label is rendered; pass `label`, or `aria-label` / `aria-labelledby`. Pass `placeholder` if you
  relied on the default text.
- The info button of `InputField`, `Select`, `CheckboxGroup` and `RadioGroup` is named "Weitere Informationen"
  by default (was "More information"). Pass `infoLabel` to change it.
- The `PasswordInput` toggle is named "Passwort anzeigen" by default (was "Passwort anzeigen oder verbergen");
  `aria-pressed` reports whether the password is shown. Override with `visibilityToggleButtonProps['aria-label']`.
