import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { IconClose } from '@ckwag/elements-icons';
import { RememberFocus, useOverflowing, useReturnFocus, useVisualViewport } from './useOverlay.js';
import './Dialog.css';

export interface DialogProps extends Omit<React.ComponentProps<'div'>, 'ref' | 'title'> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the dialog wants to open or close (trigger, close button, Escape, backdrop). */
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog, for example a Button. Receives focus again on close. */
  trigger?: React.ReactElement;
  /** Heading of the dialog and its accessible name. */
  title: React.ReactNode;
  /** Short text below the title, announced as the dialog description. */
  description?: React.ReactNode;
  /** Shows the close button in the header. */
  showClose?: boolean;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Buttons in the footer, primary action first. Wrap dismissing buttons in `DialogClose`. */
  actions?: React.ReactNode;
  /** Free content. Only this area (with the description) scrolls. */
  children?: React.ReactNode;
}

/**
 * Closes the surrounding `Dialog` when its child is clicked, for example a "Cancel" button.
 */
export function DialogClose({ children }: { children: React.ReactElement }) {
  return <DialogPrimitive.Close asChild>{children}</DialogPrimitive.Close>;
}

/**
 * Modal window for content and forms, built on the Radix Dialog.
 *
 * Centred card on large screens, full screen on phones. The buttons are part of the layout (never
 * `position: fixed`), so they stay visible above Safari's dynamic toolbar.
 * For a short question that needs a decision use `AlertDialog`.
 */
export const Dialog = React.forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  {
    open,
    defaultOpen,
    onOpenChange,
    trigger,
    title,
    description,
    showClose = true,
    closeLabel = 'Schliessen',
    actions,
    children,
    className,
    ...props
  },
  ref,
) {
  const [content, setContent] = React.useState<HTMLDivElement | null>(null);
  const [scroller, setScroller] = React.useState<HTMLDivElement | null>(null);
  const overflowing = useOverflowing(scroller);
  const returnFocus = useReturnFocus();
  useVisualViewport(content);

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      setContent(node);
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <RememberFocus target={returnFocus.previous} />
        <DialogPrimitive.Overlay className="ckw-dialog-overlay" />
        <DialogPrimitive.Content
          {...(description ? {} : { 'aria-describedby': undefined })}
          {...props}
          ref={setRefs}
          className={['ckw-dialog', className].filter(Boolean).join(' ')}
          onOpenAutoFocus={(event) => {
            // Focus the dialog, not the first field: a focused input opens the keyboard on phones.
            event.preventDefault();
            const node = event.currentTarget as HTMLElement;
            if (!node.contains(document.activeElement)) node.focus();
          }}
          onCloseAutoFocus={returnFocus.restore}
        >
          <div className="ckw-dialog__body">
            <div className="ckw-dialog__header">
              <DialogPrimitive.Title className="ckw-dialog__title">{title}</DialogPrimitive.Title>
              {showClose && (
                <DialogPrimitive.Close className="ckw-dialog__close" aria-label={closeLabel}>
                  <IconClose aria-hidden="true" />
                </DialogPrimitive.Close>
              )}
            </div>
            {(description || children) && (
              <div
                className="ckw-dialog__scroll"
                ref={setScroller}
                tabIndex={overflowing ? 0 : undefined}
              >
                {description && (
                  <DialogPrimitive.Description className="ckw-dialog__description">
                    {description}
                  </DialogPrimitive.Description>
                )}
                {children}
              </div>
            )}
          </div>
          {actions && <div className="ckw-dialog__actions">{actions}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
});
