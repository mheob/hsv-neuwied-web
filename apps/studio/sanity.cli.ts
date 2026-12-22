import { defineCliConfig } from 'sanity/cli';

import { dataset, projectId } from './src/project.ts';

export default defineCliConfig({ api: { dataset, projectId } });
