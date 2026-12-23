import React from 'react';

/** Difference between layout and visual viewport above which a soft keyboard is assumed. */
const KEYBOARD_THRESHOLD = 150;

/**
 * Writes the visual viewport to CSS custom properties, because iOS Safari does not shrink `dvh`
 * when the keyboard opens. Centred cards stay inside the visible area; the full screen dialog
 * keeps its height and gets the hidden part of its scroll area as extra scroll space.
 */
export function useVisualViewport(node: HTMLElement | null) {
  React.useEffect(() => {
    const viewport = window.visualViewport;
    if (!node || !viewport) return undefined;

    const update = () => {
      // While pinch-zoomed the visual viewport is a magnifier, not the available space.
      if (viewport.scale > 1.01) return;
      node.style.setProperty('--ckw-dialog-viewport-height', `${viewport.height}px`);
      node.style.setProperty('--ckw-dialog-viewport-top', `${viewport.offsetTop}px`);
      const covered = window.innerHeight - viewport.height;
      const keyboard = covered > KEYBOARD_THRESHOLD;
      node.toggleAttribute('data-keyboard', keyboard);
      const scroller = node.querySelector('.ckw-dialog__scroll');
      const bottom = scroller ? scroller.getBoundingClientRect().bottom : 0;
      const hidden = keyboard ? Math.max(0, bottom - viewport.offsetTop - viewport.height) : 0;
      node.style.setProperty('--ckw-dialog-keyboard', `${hidden}px`);
    };

    // Not on viewport scroll: panning would snap back to the focused field.
    const resize = () => {
      update();
      const focused = document.activeElement;
      if (node.hasAttribute('data-keyboard') && focused !== node && node.contains(focused)) {
        focused?.scrollIntoView({ block: 'nearest' });
      }
    };

    update();
    viewport.addEventListener('resize', resize);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', resize);
      viewport.removeEventListener('scroll', update);
    };
  }, [node]);
}

/** Makes a scroll area focusable while it overflows, so keyboard users can scroll it. */
export function useOverflowing(node: HTMLElement | null): boolean {
  const [overflowing, setOverflowing] = React.useState(false);

  React.useEffect(() => {
    if (!node) return undefined;
    const update = () => setOverflowing(node.scrollHeight > node.clientHeight + 1);
    const resize = new ResizeObserver(update);
    const observe = () => {
      resize.disconnect();
      resize.observe(node);
      Array.from(node.children).forEach((child) => resize.observe(child));
      update();
    };
    const mutation = new MutationObserver(observe);
    mutation.observe(node, { childList: true });
    observe();
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, [node]);

  return overflowing;
}

/**
 * Stores the focused element in `target`. Render it as the first child of the portal: it reads
 * while React renders the overlay, which is before a child with `autoFocus` takes focus.
 * `forwardRef` because the Radix Portal passes its children a ref.
 */
export const RememberFocus = React.forwardRef<
  never,
  { target: React.MutableRefObject<HTMLElement | null> }
>(function RememberFocus({ target }, _ref) {
  React.useState(() => {
    target.current = document.activeElement as HTMLElement | null;
  });
  return null;
});

/**
 * Returns focus to where it was before the overlay opened. Radix only does this for its own
 * trigger, so overlays opened from elsewhere would drop focus. Pass `previous` to
 * `RememberFocus` and `restore` to `onCloseAutoFocus`.
 */
export function useReturnFocus() {
  const previous = React.useRef<HTMLElement | null>(null);

  return {
    previous,
    restore(event: Event) {
      if (!previous.current?.isConnected || previous.current === document.body) return;
      event.preventDefault();
      previous.current.focus();
    },
  };
}
