// url=https://www.figma.com/design/wGx1Y74QZIsy40UATyN6bI/CKW-Elements?node-id=2895-952
// source=packages/components/src/Pagination/Pagination.tsx
// component=Pagination
/// <reference types="@figma/code-connect/figma-types" />
import figma from 'figma';

const instance = figma.selectedInstance;

const variant = instance.getEnum('Breakpoint', { Desktop: 'desktop', Mobile: 'mobile' });
let page = 1;
let pageCount = 1;

if (variant === 'mobile') {
  // Mobile only shows the page count ("Seite 26 von 53").
  const label = instance.findText('Label');
  if (label.type === 'TEXT') {
    [page = 1, pageCount = 1] = (label.textContent.match(/\d+/g) ?? []).map(Number);
  }
} else {
  // Desktop: the numbers are the nested Pagination Item instances.
  instance
    .findLayers((layer) => layer.type === 'INSTANCE' && layer.name === 'Page')
    .forEach((layer) => {
      if (layer.type !== 'INSTANCE') return;
      const number = Number(layer.getString('Label'));
      if (layer.getEnum('Selected', { True: true })) page = number;
      pageCount = Math.max(pageCount, number);
    });
}

// Breakpoint and Position are left out: `auto` follows the viewport, the position follows `page`.
export default {
  example: figma.code`<Pagination
  page={${page}}
  pageCount={${pageCount}}
  onPageChange={setPage}
/>`,
  imports: ["import { Pagination } from '@ckwag/elements';"],
  id: 'pagination',
  metadata: {
    nestable: true,
  },
};
