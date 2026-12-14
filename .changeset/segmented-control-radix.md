---
'@ckwag/elements': minor
---

`SegmentedControl` is built on the Radix Radio Group (new dependency `@radix-ui/react-radio-group`).

- New API, aligned with `RadioGroup` and `Select`: `value`, `defaultValue` and `onValueChange`.
  `activeValue` and `onChange` still work but are deprecated and will be removed in the next major version.
  Migration: `activeValue` → `value`, `onChange` → `onValueChange`.
- Uncontrolled usage: omit `value`; the first segment (or `defaultValue`) is active.
- `disabled` for the whole control or per segment, `name` and `required` for forms (the active value is
  submitted with the form). Segments no longer submit a surrounding `<form>` when clicked.
- Forwards its ref and native `div` props to the root.
- The indicator follows the active segment with a `ResizeObserver` (no polling loop) and respects
  `prefers-reduced-motion`.
