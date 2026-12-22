import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconPlaceholder } from '@ckwag/elements-icons';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { SegmentedControl } from './SegmentedControl';

const defaultSegments = [
  { value: 'a', label: 'Label' },
  { value: 'b', label: 'Label' },
  { value: 'c', label: 'Label' },
];

const meta = {
  title: 'Components/Segmented Control',
  component: SegmentedControl,
  tags: ['!autodocs'],
  parameters: {
    design: getFigmaDesignParameter(figmaReferences.segmentedControl),
    docs: {
      source: {
        transform: (code: string) =>
          `import { SegmentedControl } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    contentMode: {
      control: 'radio',
      options: ['label', 'icon-label', 'icon-compact'],
      description: 'Content display mode for segments.',
      table: { defaultValue: { summary: 'label' } },
    },
    defaultValue: {
      control: 'text',
      description: 'The initially active segment value (uncontrolled).',
      table: { defaultValue: { summary: 'a' } },
    },
    segments: { control: false, table: { disable: true } },
    onValueChange: { control: false, table: { disable: true } },
    activeValue: { table: { disable: true } },
    onChange: { table: { disable: true } },
    className: { control: false, table: { disable: true } },
  },
  args: {
    segments: defaultSegments,
    contentMode: 'label',
    defaultValue: 'a',
    'aria-label': 'Ansicht',
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Basic segmented control with three label-only segments. */
export const Basic: Story = {
  args: {
    segments: defaultSegments,
    defaultValue: 'a',
    'aria-label': 'Ansicht',
  },
};

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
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
  minWidth: '100px',
};

/** The control fills the width of its container; constrain the container to make it narrower. */
export const Width: Story = {
  render: () => {
    const segments3 = [
      { value: 'a', label: 'Label' },
      { value: 'b', label: 'Label' },
      { value: 'c', label: 'Label' },
    ];
    return (
      <div style={sectionStyle}>
        <div style={rowStyle}>
          <span style={labelStyle}>Full width</span>
          <div style={{ flex: 1 }}>
            <SegmentedControl segments={segments3} defaultValue="a" aria-label="Beispiel" />
          </div>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Fixed width</span>
          <div style={{ width: '243px' }}>
            <SegmentedControl segments={segments3} defaultValue="a" aria-label="Beispiel" />
          </div>
        </div>
      </div>
    );
  },
};

export const Icons: Story = {
  render: () => {
    const segments = [
      { value: 'a', label: 'Label', icon: <IconPlaceholder /> },
      { value: 'b', label: 'Label', icon: <IconPlaceholder /> },
      { value: 'c', label: 'Label', icon: <IconPlaceholder /> },
    ];
    return (
      <div style={sectionStyle}>
        <div style={rowStyle}>
          <span style={labelStyle}>Label only</span>
          <SegmentedControl
            segments={segments}
            defaultValue="a"
            aria-label="Beispiel"
            contentMode="label"
          />
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Icon + Label</span>
          <SegmentedControl
            segments={segments}
            defaultValue="a"
            aria-label="Beispiel"
            contentMode="icon-label"
          />
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Icon compact</span>
          <SegmentedControl
            segments={segments}
            defaultValue="a"
            aria-label="Beispiel"
            contentMode="icon-compact"
          />
        </div>
      </div>
    );
  },
};

/** Controlled example showing how application state owns the active segment. */
export const Controlled: Story = {
  render: () => {
    const [view, setView] = React.useState('list');
    const segments = [
      { value: 'list', label: 'List' },
      { value: 'grid', label: 'Grid' },
      { value: 'map', label: 'Map' },
    ];

    return (
      <SegmentedControl
        segments={segments}
        value={view}
        onValueChange={setView}
        aria-label="Ansicht"
      />
    );
  },
};

export const States: Story = {
  render: () => {
    // Real components. Hover and focus are forced with the docs-only state classes,
    // so the first segment shows the state without user interaction.
    const states = [
      { label: 'Default', props: {} },
      { label: 'Hover', props: { className: 'ckw-segmented-control--state-hover' } },
      {
        label: 'Focus visible',
        props: { className: 'ckw-segmented-control--state-focus-visible' },
      },
      { label: 'Disabled', props: { disabled: true } },
    ];

    return (
      <div style={sectionStyle}>
        {states.map((state) => (
          <div key={state.label} style={rowStyle}>
            <span style={labelStyle}>{state.label}</span>
            <div style={{ width: '320px' }}>
              <SegmentedControl
                segments={defaultSegments}
                defaultValue="b"
                aria-label={state.label}
                {...state.props}
              />
            </div>
          </div>
        ))}
        <div style={rowStyle}>
          <span style={labelStyle}>Disabled segment</span>
          <div style={{ width: '320px' }}>
            <SegmentedControl
              segments={[
                defaultSegments[0],
                defaultSegments[1],
                { ...defaultSegments[2], disabled: true },
              ]}
              defaultValue="a"
              aria-label="Disabled segment"
            />
          </div>
        </div>
      </div>
    );
  },
};

export const AllVariants: Story = {
  render: () => {
    const segments3 = [
      { value: 'a', label: 'Label', icon: <IconPlaceholder /> },
      { value: 'b', label: 'Label', icon: <IconPlaceholder /> },
      { value: 'c', label: 'Label', icon: <IconPlaceholder /> },
    ];

    return (
      <div style={sectionStyle}>
        <div style={rowStyle}>
          <span style={labelStyle}>Label only</span>
          <div style={{ flex: 1 }}>
            <SegmentedControl
              segments={segments3}
              defaultValue="a"
              aria-label="Beispiel"
              contentMode="label"
            />
          </div>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Icon + Label</span>
          <div style={{ flex: 1 }}>
            <SegmentedControl
              segments={segments3}
              defaultValue="a"
              aria-label="Beispiel"
              contentMode="icon-label"
            />
          </div>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Icon compact</span>
          <div style={{ flex: 1 }}>
            <SegmentedControl
              segments={segments3}
              defaultValue="a"
              aria-label="Beispiel"
              contentMode="icon-compact"
            />
          </div>
        </div>
      </div>
    );
  },
};
