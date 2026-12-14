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
- `TextLink` with `asChild` keeps the child's own `target`, `rel` and `ref` when TextLink does not set them, and
  passes the element to both refs. `external` with an explicit `target` other than `_blank` no longer shows the
  new-tab icon and screen reader hint.
- `Badge` treats any falsy `icon` (e.g. `icon={cond && <Icon />}`) as no icon, so no empty icon slot or icon
  padding appears. The Figma Code Connect snippet no longer emits `showIcon` for `neutral` and `brand`.
- `LoadingSpinner` uses a passed `aria-label` as its name when `label` is not set (it was hidden before). Docs
  clarify that the name identifies the spinner but is not a reliable announcement. In Windows High Contrast the
  inline spinner now follows the forced text colour (`currentColor`) instead of always `CanvasText`.
- `CardTitle` types its ref as `HTMLElement`, because `as` can render `p` or `div`. Existing
  `HTMLHeadingElement` refs keep working.
