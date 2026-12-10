import type { IncomingMessage, ServerResponse } from 'node:http';
import app, { ensureDbInitialized } from '../server/index.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    // Reconstruct original /api/... path when rewritten via vercel.json (?path=$1)
    const urlObj = new URL(req.url || '/', 'http://localhost');
    const pathParam = urlObj.searchParams.get('path');
    if (pathParam !== null) {
      urlObj.searchParams.delete('path');
      const qs = urlObj.searchParams.toString();
      req.url = `/api/${pathParam.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`;
    }

    await ensureDbInitialized();
    return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Server initialization failed',
      })
    );
  }
}
