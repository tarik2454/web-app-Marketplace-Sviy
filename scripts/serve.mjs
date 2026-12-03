import { cp } from 'node:fs/promises';

// Next's standalone bundle expects public assets and generated chunks alongside server.js.
await Promise.all([
  cp('public', '.next/standalone/public', { recursive: true }),
  cp('.next/static', '.next/standalone/.next/static', { recursive: true }),
]);
await import('../.next/standalone/server.js');
