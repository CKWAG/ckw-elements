---
'@ckwag/elements': minor
---

Display components: accessibility fixes.

- `Badge` and `LoadingSpinner` forward their ref and native props to the root element.
- `LoadingSpinner` has a new optional `label` prop: with it the spinner is a `role="status"` element with that
  name; without it the spinner stays decorative. The brand spinner now animates with CSS instead of SMIL, uses
  SSR-stable ids (`useId`) and runs three times slower with `prefers-reduced-motion`.
- `Badge` with `showIcon` and the `neutral` or `brand` status no longer renders an empty icon box.
- `Button` hover transitions and `TextLink` transitions respect `prefers-reduced-motion`; `KeyValueList` and
  `LoadingSpinner` support Windows High Contrast (`forced-colors`).
