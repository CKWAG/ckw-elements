import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Switch } from './Switch';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.switch),
    docs: { source: { type: 'dynamic' } },
  },
  args: {
    'aria-label': 'Analyse erlauben',
  },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--spacing-xl)',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--spacing-m)',
  alignItems: 'center',
};

const nameStyle: React.CSSProperties = {
  fontFamily: 'var(--font-family-brand), sans-serif',
  fontSize: '14px',
  color: 'var(--text-secondary)',
  minWidth: '160px',
};

const settingStyle: React.CSSProperties = {
  ...rowStyle,
  justifyContent: 'space-between',
  maxWidth: '360px',
  fontFamily: 'var(--font-family-brand), sans-serif',
  fontSize: 'var(--body-m-size)',
  color: 'var(--text-primary)',
};

/** Click the switch or press Space when it has focus. */
export const Basic: Story = {};

/** States. Hover and focus are forced for documentation. */
export const States: Story = {
  render: () => (
    <div style={sectionStyle}>
      {[
        { name: 'Off', props: {} },
        { name: 'On', props: { defaultChecked: true } },
        { name: 'Hover', props: { className: 'ckw-switch--state-hover' } },
        { name: 'Focus', props: { defaultChecked: true, className: 'ckw-switch--state-focus' } },
        { name: 'Disabled', props: { disabled: true } },
        { name: 'Disabled · On', props: { disabled: true, defaultChecked: true } },
      ].map(({ name, props }) => (
        <div key={name} style={rowStyle}>
          <span style={nameStyle}>{name}</span>
          <Switch aria-label={name} {...props} />
        </div>
      ))}
    </div>
  ),
};

/** A settings row: the label is your own `<label>`, connected with `htmlFor`. */
export const WithLabel: Story = {
  name: 'With label',
  render: () => (
    <div style={settingStyle}>
      <label htmlFor="switch-analytics">Analyse erlauben</label>
      <Switch id="switch-analytics" defaultChecked />
    </div>
  ),
};
