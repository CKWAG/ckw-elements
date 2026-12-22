import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { figmaReferences, getFigmaDesignParameter } from '../storybook/figmaLinks';
import { Pagination } from './Pagination';

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['!autodocs'],
  parameters: {
    layout: 'padded',
    design: getFigmaDesignParameter(figmaReferences.pagination),
    docs: {
      source: {
        transform: (code: string) => `import { Pagination } from '@ckwag/elements';\n\n${code}`,
      },
    },
  },
  argTypes: {
    pageCount: { control: { type: 'number', min: 1 }, description: 'Number of pages.' },
    defaultPage: { control: { type: 'number', min: 1 }, description: 'First page shown.' },
    breakpoint: { control: 'inline-radio', options: ['auto', 'desktop', 'mobile'] },
    previousLabel: { control: 'text' },
    nextLabel: { control: 'text' },
    page: { control: false },
    onPageChange: { control: false },
    getPageHref: { control: false },
    formatStatus: { control: false },
    formatPageLabel: { control: false },
    className: { control: false, table: { disable: true } },
  },
  args: {
    pageCount: 53,
    defaultPage: 1,
    breakpoint: 'auto',
    previousLabel: 'Vorherige Seite',
    nextLabel: 'Nächste Seite',
  },
} satisfies Meta<typeof Pagination>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  name: 'Playground',
};
