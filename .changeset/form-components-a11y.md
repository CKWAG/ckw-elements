---
'@ckwag/elements': minor
---

Form components: accessibility and API consistency.

- `CheckboxGroup` and `RadioGroup` forward their ref and native `div` props to the group element.
- `InputField` and `Select` have a new `infoLabel` prop for the accessible name of the info button (default
  "More information"). `Select` also accepts `form` and `aria-describedby`, and sets `aria-required`.
- `PasswordInput` points its visibility toggle at the input with `aria-controls`.
- `CheckboxGroup` no longer sets `aria-invalid` on the group (not supported on `role="group"`); each checkbox
  carries it. `RadioGroup` keeps it on the `radiogroup`.
- `InputField`, `PasswordInput` and `Select` support Windows High Contrast (`forced-colors`); transitions
  respect `prefers-reduced-motion`.
