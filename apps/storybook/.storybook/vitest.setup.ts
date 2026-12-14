import * as a11yAddonAnnotations from '@storybook/addon-a11y/preview';
import { setProjectAnnotations } from '@storybook/react-vite';
import * as projectAnnotations from './preview';

// Apply the Storybook preview (tokens, docs CSS, a11y parameters) to story tests.
setProjectAnnotations([a11yAddonAnnotations, projectAnnotations]);
