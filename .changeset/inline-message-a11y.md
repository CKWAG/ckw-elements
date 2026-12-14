---
'@ckwag/elements': minor
---

`InlineMessage`: accessibility and API hardening. No props, values, exports or CSS classes were renamed or removed.

- Forwards `ref` to the root `div` and accepts all native `div` props (`id`, `aria-*`, `data-*`, event handlers); `className` is merged.
- New visually hidden status prefix, read by screen readers before the title or body, so the status no longer depends on colour or the icon (also with `showIcon={false}`). Defaults: "Hinweis", "Erfolg", "Warnung", "Fehler", "Angebot". Override it with the new `statusLabel` prop, or pass `statusLabel=""` when your visible text already names the status. Screen readers now read for example "Warnung: Lieferung verzögert" instead of "Lieferung verzögert".
- New `open` (controlled) and `defaultOpen` (uncontrolled) props for dismissal. With `open`, the message stays visible until you set it to `false`, typically in `onDismiss`. Move focus in `onDismiss`: the close button unmounts with the message.
- Documented when to use `role="status"` or `role="alert"` instead of the default `note`.
- Close button: Windows High Contrast hover and focus styles, focus outline offset from a spacing token; reduced-motion block in the CSS.
