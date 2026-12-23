import React from 'react';
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import { RememberFocus, useOverflowing, useReturnFocus } from '../Dialog/useOverlay.js';
import '../Dialog/Dialog.css';
import './AlertDialog.css';

export interface AlertDialogProps extends Omit<React.ComponentProps<'div'>, 'ref' | 'title'> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the dialog wants to open or close (trigger, buttons, Escape). */
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog, for example a Button. Receives focus again on close. */
  trigger?: React.ReactElement;
  /** The question, and the accessible name. */
  title: React.ReactNode;
  /** One or two sentences about the consequence. */
  description?: React.ReactNode;
  /** Buttons, confirm first: `AlertDialogAction`, then the required `AlertDialogCancel`. */
  actions: React.ReactNode;
}

/**
 * Closes the `AlertDialog` when its child (the confirming button) is clicked. For an action that
 * has to finish first, leave the button unwrapped and control `open` yourself.
 */
export function AlertDialogAction({ children }: { children: React.ReactElement }) {
  return <AlertDialogPrimitive.Action asChild>{children}</AlertDialogPrimitive.Action>;
}

/**
 * Closes the `AlertDialog` without doing anything. Required in every `AlertDialog`: its button
 * receives focus on open.
 */
export function AlertDialogCancel({ children }: { children: React.ReactElement }) {
  return <AlertDialogPrimitive.Cancel asChild>{children}</AlertDialogPrimitive.Cancel>;
}

/**
 * Interrupts with a short question that needs a decision, built on the Radix Alert Dialog.
 *
 * It closes only through its buttons or Escape, not through the backdrop. For content and forms
 * use `Dialog`, for a success or error result use `InlineMessage`.
 */
export const AlertDialog = React.forwardRef<HTMLDivElement, AlertDialogProps>(function AlertDialog(
  { open, defaultOpen, onOpenChange, trigger, title, description, actions, className, ...props },
  ref,
) {
  const [scroller, setScroller] = React.useState<HTMLDivElement | null>(null);
  const overflowing = useOverflowing(scroller);
  const returnFocus = useReturnFocus();

  return (
    <AlertDialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <AlertDialogPrimitive.Trigger asChild>{trigger}</AlertDialogPrimitive.Trigger>}
      <AlertDialogPrimitive.Portal>
        <RememberFocus target={returnFocus.previous} />
        <AlertDialogPrimitive.Overlay className="ckw-dialog-overlay" />
        <AlertDialogPrimitive.Content
          {...(description ? {} : { 'aria-describedby': undefined })}
          {...props}
          ref={ref}
          className={['ckw-dialog', 'ckw-alert-dialog', className].filter(Boolean).join(' ')}
          onCloseAutoFocus={returnFocus.restore}
        >
          <div className="ckw-dialog__body">
            <AlertDialogPrimitive.Title className="ckw-dialog__title">
              {title}
            </AlertDialogPrimitive.Title>
            {description && (
              <div
                className="ckw-dialog__scroll"
                ref={setScroller}
                tabIndex={overflowing ? 0 : undefined}
              >
                <AlertDialogPrimitive.Description className="ckw-dialog__description">
                  {description}
                </AlertDialogPrimitive.Description>
              </div>
            )}
          </div>
          <div className="ckw-dialog__actions">{actions}</div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
});
