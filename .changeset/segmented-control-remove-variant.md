---
'@ckwag/elements': minor
---

**Breaking:** `SegmentedControl` no longer has a `variant` prop, and the `SegmentedControlVariant` type is removed. The control now always fills the width of its container with equal-width segments (the former `fill` behaviour).

The active indicator now tracks segment size and position when the control resizes.

Migration:

- `variant="fill"`: remove the prop, the behaviour is now the default.
- `variant="default"` (auto-width): remove the prop and constrain the width yourself, for example with a narrower container or `className="my-width"` and `width: ...` in your CSS.
- Remove any import of `SegmentedControlVariant`.

In Figma the property `Variant` (Default, Fill) is removed from the component, and the Code Connect template no longer reads it.
