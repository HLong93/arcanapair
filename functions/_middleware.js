import { createHandler } from '../edge/routes.ts';
import manifest from '../edge/manifest.json';

export const onRequest = createHandler(manifest);
