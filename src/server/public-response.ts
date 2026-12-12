import { createHash } from 'node:crypto';

// Revalidate on every request. A withdrawn result must never remain fresh on a timer.
// Only explicitly public GET routes may use this helper; account/admin/errors stay no-store.
const PUBLIC_ROUTES = new Set(['methods', 'tasks', 'scenarios', 'tools', 'products', 'discover', 'sources', 'skills', 'evaluations', 'search', 'freshness']);
export async function revalidatePublicResponse(request: Request, response: Response) {
  const area = new URL(request.url).pathname.replace(/^\/api\/(?:v1\/)?/, '').split('/')[0];
  if (request.method !== 'GET' || response.status !== 200 || !PUBLIC_ROUTES.has(area) || response.headers.has('set-cookie')) return response;
  const body = await response.text();
  const etag = '"' + createHash('sha256').update(body).digest('base64url') + '"';
  const headers = new Headers(response.headers);
  headers.set('ETag', etag);
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  const validators = request.headers.get('if-none-match')?.split(',').map(value => value.trim().replace(/^W\//, '')) ?? [];
  if (validators.includes(etag) || validators.includes('*')) return new Response(null, { status: 304, headers });
  return new Response(body, { status: 200, headers });
}
