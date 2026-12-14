---
'@ckwag/elements': minor
---

`SegmentedControl` is built on the Radix Radio Group (new dependency `@radix-ui/react-radio-group`).

- New API, aligned with `RadioGroup` and `Select`: `value`, `defaultValue` and `onValueChange`.
  `activeValue` and `onChange` still work but are deprecated and will be removed in the next major version.
  Migration: `activeValue` → `value`, `onChange` → `onValueChange`. When both `value` and `activeValue` are set,
  `value` wins.
- Uncontrolled usage: omit `value`; the first segment (or `defaultValue`) is active.
- `disabled` for the whole control or per segment, `name` and `required` for forms (the active value is
  submitted with the form). Segments no longer submit a surrounding `<form>` when clicked.
- Forwards its ref and native `div` props to the root.
- New `dir` prop (`'ltr'` | `'rtl'`): in right-to-left layouts the arrow keys follow the visual order.
- New optional `aria-label` on `Segment`: required for segments without `label` (icon only), which otherwise
  have no accessible name. Labelled segments no longer repeat their label as `aria-label`.
- The indicator follows the active segment with a `ResizeObserver` (no polling loop), is positioned with layout
  values (correct inside transformed or scaling dialogs), slides only on a value change and respects
  `prefers-reduced-motion`. Server-rendered HTML shows the selected segment before hydration.
- A disabled control is faded once (no extra fade on its segments); in forced-colors mode disabled text uses
  `GrayText`.
