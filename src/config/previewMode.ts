/**
 * Optional local UI walkthrough without CT_backend.
 * Leave this false for normal API use.
 * Release builds ignore it, so preview mode cannot turn on in production.
 */
const PREVIEW_MODE_REQUESTED = false;

export const PREVIEW_MODE = __DEV__ && PREVIEW_MODE_REQUESTED;
