import React from 'react';
import { IconCheck } from '@ckwag/elements-icons';
import './Stepper.css';

/** `auto` follows the viewport (mobile below 768px), like Inline Message. */
export type StepperBreakpoint = 'auto' | 'desktop' | 'mobile';

/** One step of a flow. */
export interface StepperStep {
  /** Visible step name. */
  label: string;
  /**
   * Whether the step is filled in. Defaults to "it lies before the current step". Set it to
   * `true` to keep a later step checked and clickable after the user went back, or to `false`
   * to show an earlier step as still open.
   */
  completed?: boolean;
}

export interface StepperProps extends Omit<React.ComponentProps<'nav'>, 'children' | 'ref'> {
  /** Steps in their fixed order. */
  steps: StepperStep[];
  /** Position of the current step, starting at 1. `steps.length + 1` marks the flow as finished. */
  currentStep: number;
  /**
   * Called with the position (starting at 1) of a completed step the user clicked. Without it
   * the Stepper is display only. The mobile layout has no clickable steps.
   */
  onStepClick?: (step: number) => void;
  /** `desktop` shows every step, `mobile` counter, title and bar. `auto` by default. */
  breakpoint?: StepperBreakpoint;
  /** Counter of the mobile layout. */
  formatCounter?: (currentStep: number, totalSteps: number) => string;
  /** Read by screen readers after the name of a completed step. */
  completedLabel?: string;
}

const germanCounter = (current: number, total: number) => `Schritt ${current} von ${total}`;

/** Position in a multi-step flow with a fixed order. */
export const Stepper = React.forwardRef<HTMLElement, StepperProps>(function Stepper(
  {
    steps,
    currentStep,
    onStepClick,
    breakpoint = 'auto',
    formatCounter = germanCounter,
    completedLabel = 'erledigt',
    className,
    'aria-label': ariaLabel = 'Fortschritt',
    ...props
  },
  ref,
) {
  if (steps.length === 0) return null;

  const states = steps.map((step, index) => {
    const isCurrent = index + 1 === currentStep;
    const isDone = !isCurrent && (step.completed ?? index + 1 < currentStep);
    return { isCurrent, isDone, isReached: isCurrent || isDone };
  });
  const shownStep = Math.min(Math.max(currentStep, 1), steps.length);
  const classes = ['ckw-stepper', `ckw-stepper--breakpoint-${breakpoint}`, className]
    .filter(Boolean)
    .join(' ');
  /** A connector is filled when the steps on both of its ends are reached. */
  const connector = (from: number) =>
    [
      'ckw-stepper__connector',
      states[from]?.isReached && states[from + 1]?.isReached && 'ckw-stepper__connector--filled',
      !states[from + 1] || !states[from] ? 'ckw-stepper__connector--hidden' : '',
    ]
      .filter(Boolean)
      .join(' ');

  return (
    <nav {...props} ref={ref} className={classes} aria-label={ariaLabel}>
      <ol className="ckw-stepper__list">
        {steps.map((step, index) => {
          const { isCurrent, isDone } = states[index];
          const state = isCurrent ? 'current' : isDone ? 'done' : 'upcoming';
          const content = (
            <>
              <span className="ckw-stepper__track" aria-hidden="true">
                <span className={connector(index - 1)} />
                <span className="ckw-stepper__indicator">
                  {isDone ? <IconCheck className="ckw-stepper__check" /> : index + 1}
                </span>
                <span className={connector(index)} />
              </span>
              <span className="ckw-stepper__label">
                {step.label}
                {isDone && <span className="ckw-stepper__sr-only">, {completedLabel}</span>}
              </span>
            </>
          );

          return (
            <li
              key={index}
              className={`ckw-stepper__step ckw-stepper__step--${state}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {isDone && onStepClick ? (
                <button
                  type="button"
                  className="ckw-stepper__content ckw-stepper__button"
                  onClick={() => onStepClick(index + 1)}
                >
                  {content}
                </button>
              ) : (
                <span className="ckw-stepper__content">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
      <div className="ckw-stepper__mobile">
        <span className="ckw-stepper__counter">{formatCounter(shownStep, steps.length)}</span>
        <span className="ckw-stepper__title">{steps[shownStep - 1].label}</span>
        <span className="ckw-stepper__bar" aria-hidden="true">
          {states.map(({ isReached }, index) => (
            <span
              key={index}
              className={`ckw-stepper__segment${isReached ? ' ckw-stepper__segment--filled' : ''}`}
            />
          ))}
        </span>
      </div>
    </nav>
  );
});
