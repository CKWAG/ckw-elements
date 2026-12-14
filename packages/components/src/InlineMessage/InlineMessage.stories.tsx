import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconArrowRight, IconPlaceholder } from '@ckwag/elements-icons';
import { Button } from '../Button';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { InlineMessage } from './InlineMessage';

const meta = {
  title: 'Components/Inline Message',
  component: InlineMessage,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.inlineMessage),
    docs: { source: { type: 'dynamic' } },
  },
  argTypes: {
    title: {
      control: 'text',
      description: 'Optional headline shown above the body text.',
      table: { category: 'Content' },
    },
    children: {
      name: 'Description',
      control: 'text',
      description: 'Message body text.',
      table: { category: 'Content' },
    },
    actions: {
      control: false,
      description:
        'Optional content below the body, in the text column (e.g. a Text Link or small Buttons).',
      table: { category: 'Content' },
    },
    actionsPosition: {
      control: { type: 'inline-radio' },
      options: ['bottom', 'end'],
      description:
        'Where the actions sit: below the body (bottom) or right of the text, vertically centered (end).',
      table: { category: 'Content', defaultValue: { summary: 'bottom' } },
    },
    dismissible: {
      control: 'boolean',
      description:
        'Show a close button at the top right. Clicking it hides the message and calls onDismiss.',
      table: { category: 'General', defaultValue: { summary: 'false' } },
    },
    status: {
      control: { type: 'inline-radio' },
      options: ['info', 'success', 'warning', 'error', 'promo'],
      description: 'Semantic status variant.',
      table: { category: 'General', defaultValue: { summary: 'info' } },
    },
    showIcon: {
      control: 'boolean',
      description: 'Show the icon area.',
      table: { category: 'Icon', defaultValue: { summary: 'true' } },
    },
    breakpoint: {
      control: { type: 'inline-radio' },
      options: ['auto', 'desktop', 'mobile'],
      description: 'Auto follows viewport width; Desktop/Mobile force a documented variant.',
      table: { category: 'General', defaultValue: { summary: 'auto' } },
    },
    icon: {
      control: false,
      table: { disable: true },
    },
    statusLabel: {
      control: 'text',
      description:
        'Visually hidden status prefix for screen readers. Defaults per status (Hinweis, Erfolg, Warnung, Fehler, Angebot); empty string removes it.',
      table: { category: 'Accessibility', defaultValue: { summary: 'per status' } },
    },
    dismissLabel: {
      control: 'text',
      description: 'Accessible name of the close button.',
      table: { category: 'Accessibility', defaultValue: { summary: 'Schliessen' } },
    },
    open: {
      control: false,
      description: 'Controlled visibility; hide the message from onDismiss.',
      table: { category: 'General' },
    },
    defaultOpen: {
      control: false,
      table: { disable: true },
    },
    onDismiss: {
      control: false,
      table: { disable: true },
    },
    role: {
      control: false,
      table: { disable: true },
    },
    className: {
      control: false,
      table: { disable: true },
    },
  },
  args: {
    title: 'Statusmeldung',
    children: 'Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.',
    status: 'info',
    showIcon: true,
    breakpoint: 'auto',
  },
} satisfies Meta<typeof InlineMessage>;

export default meta;

interface DemoLinkProps {
  children: React.ReactNode;
  small?: boolean;
}

/**
 * Story-only stand-in for the Text Link (standalone, trailing arrow) until the Text Link
 * component ships; it uses the same tokens.
 */
function DemoLink({ children, small = false }: DemoLinkProps) {
  const size = small ? 'label-s' : 'label-m';
  return (
    <a
      href="#"
      onClick={(event) => event.preventDefault()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--spacing-xs)',
        color: 'var(--interactive-text)',
        textDecoration: 'none',
        fontFamily: 'var(--font-family-brand), sans-serif',
        fontSize: `var(--${size}-size)`,
        lineHeight: `var(--${size}-height)`,
        fontWeight: `var(--${size}-weight)`,
      }}
    >
      {children}
      <IconArrowRight size={small ? 16 : 20} aria-hidden="true" />
    </a>
  );
}

type Story = StoryObj<typeof meta>;

/** Basic inline message with info status, title, body, and icon. */
export const Basic: Story = {};

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '16px',
  alignItems: 'flex-start',
};

const labelStyle: React.CSSProperties = {
  textTransform: 'capitalize',
  fontFamily: 'var(--font-family-brand), sans-serif',
  fontSize: '14px',
  fontWeight: 500,
  color: 'var(--text-secondary)',
  minWidth: '88px',
  paddingTop: '16px',
};

const desktopFrameStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '720px',
};

const mobileFrameStyle: React.CSSProperties = {
  width: '361px',
  maxWidth: '100%',
};

/** Status variants use semantic status border tokens for the status bar and icon color. */
export const Statuses: Story = {
  render: () => (
    <div style={sectionStyle}>
      {(['info', 'success', 'warning', 'error', 'promo'] as const).map((status) => (
        <div key={status} style={rowStyle}>
          <span style={labelStyle}>{status}</span>
          <div style={desktopFrameStyle}>
            <InlineMessage status={status} title="Statusmeldung">
              Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
            </InlineMessage>
          </div>
        </div>
      ))}
    </div>
  ),
};

/** The title can be omitted when the message body is enough context. */
export const Title: Story = {
  render: () => (
    <div style={sectionStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>With title</span>
        <div style={desktopFrameStyle}>
          <InlineMessage title="Statusmeldung">
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Without</span>
        <div style={desktopFrameStyle}>
          <InlineMessage>
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
    </div>
  ),
};

/** The icon can be hidden or replaced by a product-specific React node. */
export const Icon: Story = {
  render: () => (
    <div style={sectionStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>Default</span>
        <div style={desktopFrameStyle}>
          <InlineMessage title="Statusmeldung">
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Custom</span>
        <div style={desktopFrameStyle}>
          <InlineMessage title="Statusmeldung" icon={<IconPlaceholder size={28} />}>
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Without</span>
        <div style={desktopFrameStyle}>
          <InlineMessage title="Statusmeldung" showIcon={false}>
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
    </div>
  ),
};

/** The actions slot sits below the body, aligned with the text, and wraps on narrow widths. */
export const Actions: Story = {
  render: () => (
    <div style={sectionStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>Text Link</span>
        <div style={desktopFrameStyle}>
          <InlineMessage title="Statusmeldung" actions={<DemoLink>Mehr erfahren</DemoLink>}>
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Two Links</span>
        <div style={desktopFrameStyle}>
          <InlineMessage
            status="warning"
            title="Statusmeldung"
            actions={
              <>
                <DemoLink>Zählerstand erfassen</DemoLink>
                <DemoLink>Mehr erfahren</DemoLink>
              </>
            }
          >
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Button</span>
        <div style={desktopFrameStyle}>
          <InlineMessage
            status="error"
            title="Statusmeldung"
            actions={
              <Button variant="secondary" size="small">
                Rechnung bezahlen
              </Button>
            }
          >
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Mobile</span>
        <div style={mobileFrameStyle}>
          <InlineMessage
            breakpoint="mobile"
            title="Statusmeldung"
            actions={
              <>
                <DemoLink small>Zählerstand erfassen</DemoLink>
                <DemoLink small>Mehr erfahren</DemoLink>
              </>
            }
          >
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
    </div>
  ),
};

/** With `actionsPosition="end"` the actions sit to the right of the text, vertically centered. On mobile widths they fall back below the text. */
export const ActionsEnd: Story = {
  render: () => (
    <div style={sectionStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>Button</span>
        <div style={desktopFrameStyle}>
          <InlineMessage
            title="Statusmeldung"
            actionsPosition="end"
            actions={<Button size="small">Jetzt erfassen</Button>}
          >
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Text Link</span>
        <div style={desktopFrameStyle}>
          <InlineMessage
            status="success"
            actionsPosition="end"
            actions={<DemoLink>Mehr erfahren</DemoLink>}
          >
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Mobile</span>
        <div style={mobileFrameStyle}>
          <InlineMessage
            breakpoint="mobile"
            title="Statusmeldung"
            actionsPosition="end"
            actions={<Button size="small">Jetzt erfassen</Button>}
          >
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
    </div>
  ),
};

/** With `dismissible` a close button sits at the top right. It hides the message and calls `onDismiss`. */
export const Dismissible: Story = {
  render: () => (
    <div style={sectionStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>Default</span>
        <div style={desktopFrameStyle}>
          <InlineMessage title="Statusmeldung" dismissible>
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>With actions</span>
        <div style={desktopFrameStyle}>
          <InlineMessage
            status="promo"
            title="Standorte kombinieren und profitieren"
            dismissible
            actionsPosition="end"
            actions={<Button size="small">Kombi-Angebot berechnen</Button>}
          >
            Weniger Verträge. Weniger Rechnungen. Weniger Aufwand.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Mobile</span>
        <div style={mobileFrameStyle}>
          <InlineMessage breakpoint="mobile" title="Statusmeldung" dismissible>
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
    </div>
  ),
};

/**
 * Controlled dismissal: pass `open` and hide the message from `onDismiss`. The close button
 * unmounts with the message, so move focus to a sensible element yourself, here the button that
 * shows the message again.
 */
export const DismissibleControlled: Story = {
  name: 'Dismissible (controlled)',
  render: function DismissibleControlledStory() {
    const [open, setOpen] = React.useState(true);
    const showButtonRef = React.useRef<HTMLButtonElement | HTMLAnchorElement>(null);
    return (
      <div style={sectionStyle}>
        <div style={desktopFrameStyle}>
          <InlineMessage
            title="Tipp"
            dismissible
            open={open}
            onDismiss={() => {
              setOpen(false);
              // the close button is gone after this render: move focus to the next control
              requestAnimationFrame(() => showButtonRef.current?.focus());
            }}
          >
            Mit der CKW App sehen Sie Ihren Verbrauch jederzeit.
          </InlineMessage>
        </div>
        {!open && (
          <div>
            <Button
              ref={showButtonRef}
              variant="secondary"
              size="small"
              onClick={() => setOpen(true)}
            >
              Tipp wieder anzeigen
            </Button>
          </div>
        )}
      </div>
    );
  },
};

/** Breakpoint variants match the Figma Desktop and Mobile component variants. */
export const Breakpoints: Story = {
  render: () => (
    <div style={sectionStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>Desktop</span>
        <div style={desktopFrameStyle}>
          <InlineMessage breakpoint="desktop" title="Statusmeldung">
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Mobile</span>
        <div style={mobileFrameStyle}>
          <InlineMessage breakpoint="mobile" title="Statusmeldung">
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        </div>
      </div>
    </div>
  ),
};

/** Complete matrix of status, title visibility, icon visibility, and breakpoint examples. */
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div style={sectionStyle}>
        {(['info', 'success', 'warning', 'error', 'promo'] as const).map((status) => (
          <InlineMessage key={status} status={status} title="Statusmeldung">
            Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
          </InlineMessage>
        ))}
      </div>
      <div style={sectionStyle}>
        <InlineMessage title="Statusmeldung" showIcon={false}>
          Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
        </InlineMessage>
        <InlineMessage>
          Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
        </InlineMessage>
      </div>
      <div style={mobileFrameStyle}>
        <InlineMessage breakpoint="mobile" status="error" title="Statusmeldung">
          Hier steht eine kurze Erklärung zum aktuellen Status oder zur nächsten Aktion.
        </InlineMessage>
      </div>
    </div>
  ),
};
