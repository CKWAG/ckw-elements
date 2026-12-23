import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconPlaceholder } from '@ckwag/elements-icons';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.button),
    docs: { source: { type: 'dynamic' } },
  },
  component: Button,
  tags: ['!autodocs'],
  argTypes: {
    children: {
      name: 'Text',
      control: { type: 'text' },
      description: 'Text content within the button.',
      table: { category: 'Content' },
    },
    variant: {
      name: 'Variant',
      control: { type: 'inline-radio' },
      options: ['primary', 'secondary', 'tertiary', 'destructive'],
      description:
        'Visual style variant. Primary uses gradient background, Secondary is outlined, Tertiary is text-only, Destructive is for deleting.',
      table: { category: 'General', defaultValue: { summary: 'Primary' } },
    },
    size: {
      name: 'Size',
      control: { type: 'inline-radio' },
      options: ['large', 'medium', 'small', 'xsmall'],
      description:
        'Button size. Large uses label-l typography (18/22), Medium, Small and XSmall use label-m (16/20).',
      table: { category: 'General', defaultValue: { summary: 'large' } },
    },
    fullWidth: {
      name: 'Full width',
      control: { type: 'boolean' },
      description: 'Stretch to fill the parent container width.',
      table: { category: 'General', defaultValue: { summary: 'false' } },
    },
    leadingIcon: {
      name: 'Leading icon',
      control: { type: 'boolean' },
      description: 'Show an icon before the label.',
      table: { category: 'Icon', defaultValue: { summary: 'false' } },
    },
    trailingIcon: {
      name: 'Trailing icon',
      control: { type: 'boolean' },
      description: 'Show an icon after the label.',
      table: { category: 'Icon', defaultValue: { summary: 'false' } },
    },
    disabled: {
      name: 'disabled',
      control: { type: 'boolean' },
      description:
        'When set to true, makes the component appear inactive and disables its functionality.',
      table: { category: 'States', defaultValue: { summary: 'false' } },
    },
    loading: {
      name: 'Loading',
      control: { type: 'boolean' },
      description:
        'Shows the inline spinner in the leading slot, sets aria-busy and ignores clicks. The button stays focusable.',
      table: { category: 'States', defaultValue: { summary: 'false' } },
    },
  },
  args: {
    children: 'Button',
    variant: 'primary',
    size: 'large',
    disabled: false,
    fullWidth: false,
    leadingIcon: false,
    trailingIcon: false,
    loading: false,
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Basic button with default variant and size. */
export const Basic: Story = {
  args: {
    children: 'Button',
  },
};

// ---------------------------------------------------------------------------
// Embedded examples — rendered inside the Docs page via Overview.mdx
// ---------------------------------------------------------------------------

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '16px',
  alignItems: 'center',
  flexWrap: 'wrap',
};

const labelStyle: React.CSSProperties = {
  textTransform: 'capitalize',
  fontFamily: 'var(--font-family-brand), sans-serif',
  fontSize: '14px',
  fontWeight: 500,
  color: 'var(--text-secondary)',
  minWidth: '80px',
};

const headingStyle: React.CSSProperties = {
  fontFamily: 'var(--font-family-brand), sans-serif',
  fontSize: '20px',
  fontWeight: 500,
  color: 'var(--text-primary)',
  marginBottom: '8px',
};

const variantLabels = {
  primary: 'Primary',
  secondary: 'Secondary',
  tertiary: 'Tertiary',
  destructive: 'Destructive',
} as const;

/** Primary for the main action, Secondary for alternative actions, Tertiary for low-emphasis actions, Destructive for actions that delete something. */
export const Variants: Story = {
  render: () => (
    <div style={sectionStyle}>
      {(['primary', 'secondary', 'tertiary', 'destructive'] as const).map((variant) => (
        <div key={variant} style={rowStyle}>
          <span style={labelStyle}>{variantLabels[variant]}</span>
          <Button variant={variant}>Label</Button>
        </div>
      ))}
    </div>
  ),
};

/** Large uses label-l (18/22), all other sizes label-m (16/20). Small is 40px high, XSmall 32px without a minimum width. */
export const Sizes: Story = {
  render: () => (
    <div style={sectionStyle}>
      {(['large', 'medium', 'small', 'xsmall'] as const).map((size) => (
        <div key={size} style={rowStyle}>
          <span style={labelStyle}>{size}</span>
          <Button size={size}>Label</Button>
        </div>
      ))}
    </div>
  ),
};

/** Hover and Active states are applied via CSS pseudo-classes. Disabled reduces opacity to 0.4 and removes interactivity. */
export const States: Story = {
  args: {
    children: 'Buttonads asd asd as',
    disabled: true,
    leadingIcon: true,
    trailingIcon: true,
  },

  render: () => (
    <div style={sectionStyle}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '80px repeat(5, 1fr)',
          gap: '0',
          alignItems: 'center',
        }}
      >
        <div />
        <div style={{ ...labelStyle, textAlign: 'center', minWidth: '0' }}>Default</div>
        <div style={{ ...labelStyle, textAlign: 'center', minWidth: '0' }}>Hover</div>
        <div style={{ ...labelStyle, textAlign: 'center', minWidth: '0' }}>Active</div>
        <div style={{ ...labelStyle, textAlign: 'center', minWidth: '0' }}>Focus visible</div>
        <div style={{ ...labelStyle, textAlign: 'center', minWidth: '0' }}>Disabled</div>

        {(['primary', 'secondary', 'tertiary', 'destructive'] as const).map((variant) => (
          <React.Fragment key={variant}>
            <span style={labelStyle}>{variantLabels[variant]}</span>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
              <Button variant={variant}>Label</Button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
              <Button variant={variant} className="ckw-button--state-hover">
                Label
              </Button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
              <Button variant={variant} className="ckw-button--state-active">
                Label
              </Button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
              <Button variant={variant} className="ckw-button--state-focus-visible">
                Label
              </Button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0' }}>
              <Button variant={variant} disabled>
                Label
              </Button>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  ),
};

/** When `loading` is set, a spinner replaces the leading icon, the label stays visible, `aria-busy` is set, and clicks are ignored to prevent duplicate submits and the button stays focusable (`aria-disabled`). The spinner is the inline variant of `LoadingSpinner`: it takes the label color and rotates with CSS (`prefers-reduced-motion` slows it down). */
export const Loading: Story = {
  render: () => (
    <div style={sectionStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>Primary</span>
        <Button variant="primary" loading>
          Label
        </Button>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Secondary</span>
        <Button variant="secondary" loading>
          Label
        </Button>
      </div>
      <div style={rowStyle}>
        <span style={labelStyle}>Tertiary</span>
        <Button variant="tertiary" loading>
          Label
        </Button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', maxWidth: '400px' }}>
        <span style={labelStyle}>Full width</span>
        <Button fullWidth loading>
          Label
        </Button>
      </div>
    </div>
  ),
};

/** Icons are 24x24 and placed before (leading) or after (trailing) the label. Icon color inherits from the button text color. */
export const Icons: Story = {
  render: () => (
    <div style={sectionStyle}>
      {(['large', 'medium', 'small', 'xsmall'] as const).map((size) => (
        <div key={size} style={rowStyle}>
          <span style={labelStyle}>{size}</span>
          <Button size={size} leadingIcon={<IconPlaceholder />}>
            Rechnung herunterladen
          </Button>
          <Button size={size} variant="secondary" trailingIcon={<IconPlaceholder />}>
            Weiter zum nächsten Schritt
          </Button>
        </div>
      ))}
    </div>
  ),
};

/** With `href` the button renders as a real link (`<a>`) for actions that navigate. */
export const AsLink: Story = {
  name: 'As Link',
  render: () => (
    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
      <Button href="#rechnungen">Zu den Rechnungen</Button>
      <Button href="#verbrauch" variant="secondary">
        Stromverbrauch analysieren
      </Button>
      <Button href="#hilfe" variant="tertiary" target="_blank">
        Hilfe (neuer Tab)
      </Button>
      <Button href="#gesperrt" disabled>
        Deaktivierter Link
      </Button>
    </div>
  ),
};

/** By default the button hugs its content with a minimum width. Set `fullWidth` to stretch to the parent container. */
export const Container: Story = {
  render: () => (
    <div style={sectionStyle}>
      <div style={rowStyle}>
        <span style={labelStyle}>Hugging</span>
        <Button>Label</Button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', maxWidth: '400px' }}>
        <span style={labelStyle}>Full width</span>
        <Button fullWidth>Label</Button>
      </div>
    </div>
  ),
};

/** Complete matrix of all variants x sizes showing default and disabled states. Hover and active states are visible on interaction. */
export const AllVariants: Story = {
  render: () => {
    const cellStyle: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '12px 0',
    };
    const headerStyle: React.CSSProperties = {
      fontFamily: 'var(--font-family-brand), sans-serif',
      fontSize: '13px',
      fontWeight: 500,
      color: 'var(--text-secondary)',
      textAlign: 'center',
      padding: '0 0 8px 0',
    };
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
        {(['primary', 'secondary', 'tertiary', 'destructive'] as const).map((variant) => (
          <div key={variant}>
            <div style={headingStyle}>{variantLabels[variant]}</div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '80px 1fr 1fr',
                gap: '0',
                alignItems: 'center',
              }}
            >
              {/* Header row */}
              <div />
              <div style={headerStyle}>Default</div>
              <div style={headerStyle}>Disabled</div>

              {(['large', 'medium', 'small', 'xsmall'] as const).map((size) => (
                <React.Fragment key={size}>
                  <span style={labelStyle}>{size}</span>
                  <div style={cellStyle}>
                    <Button variant={variant} size={size}>
                      Label
                    </Button>
                  </div>
                  <div style={cellStyle}>
                    <Button variant={variant} size={size} disabled>
                      Label
                    </Button>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  },
};
