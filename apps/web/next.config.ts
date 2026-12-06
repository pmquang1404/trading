import type { NextConfig } from 'next';
import path from 'node:path';
import { documentationFiles } from '../../config/documentation';
const config: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  turbopack: { root: path.resolve(process.cwd(), '../..') },
  outputFileTracingRoot: path.resolve(process.cwd(), '../..'),
  outputFileTracingIncludes: {
    '/api/documents': documentationFiles.map((document) => `../../${document.path}`),
  },
};
export default config;
