import type { IncomingMessage, ServerResponse } from 'node:http';
import app, { ensureDbInitialized } from '../server/index';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await ensureDbInitialized();
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
