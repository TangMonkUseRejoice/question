import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/**
 * 浏览器端 mock 服务。
 */
export const worker = setupWorker(...handlers);
