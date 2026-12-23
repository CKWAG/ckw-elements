---
'@ckwag/elements': minor
---

New `Dialog` (with `DialogClose`): modal window for content and forms, a centred card on large
screens and full screen below 768px.

New `AlertDialog` (with `AlertDialogAction` and `AlertDialogCancel`): a short question that needs a
decision.

`Button` has a new `variant="destructive"` for actions that delete something.

For safe-area insets on iOS, set `viewport-fit=cover` in the viewport meta tag of your app.

Fix: `SegmentedControl` no longer overflows its container by 8px in apps without a global
`box-sizing: border-box` reset.
