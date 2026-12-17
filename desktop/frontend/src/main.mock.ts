import { worker } from './mocks/browser';

worker.start({ onUnhandledFrame: 'bypass' })
    .then(() => import('./main'))
    .catch(console.error);
