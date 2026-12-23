import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Switch } from './Switch';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    design: getFigmaDesignParameter(figmaReferences.switch),
    docs: {
      source: {
        transform: (code: string) => `import { Switch } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    checked: { control: 'boolean', description: 'Checked state (controlled).' },
    disabled: { control: 'boolean', description: 'Disable the switch.' },
    'aria-label': { control: 'text', description: 'Accessible name without a visible label.' },
    defaultChecked: { control: false, table: { disable: true } },
    onCheckedChange: { control: false, table: { disable: true } },
    className: { control: false, table: { disable: true } },
  },
  args: {
    'aria-label': 'Analyse erlauben',
    checked: false,
    disabled: false,
  },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  name: 'Playground',
  render: function PlaygroundStory(args) {
    const [checked, setChecked] = React.useState(args.checked);
    React.useEffect(() => setChecked(args.checked), [args.checked]);
    return <Switch {...args} checked={checked} onCheckedChange={setChecked} />;
  },
};
