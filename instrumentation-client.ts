import { initBotId } from 'botid/client/core';

const isVercelDeployed =
  typeof window !== 'undefined' &&
  Boolean(process.env.NEXT_PUBLIC_VERCEL_ENV) &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

if (isVercelDeployed) {
  initBotId({
    protect: [
      { path: '/api/chat', method: 'POST' },
      { path: '/', method: 'POST' },
    ],
  });
}
