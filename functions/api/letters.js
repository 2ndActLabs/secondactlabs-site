// This list belongs only to the studio. Never return or log an address.
function reply(status) {
  return Response.json({ ok: status === 200 }, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...(status === 405 ? { Allow: 'POST' } : {})
    }
  });
}

function validAddress(email) {
  if (typeof email !== 'string' || email.length > 254) return false;
  const [name, host, extra] = email.split('@');
  return extra === undefined && !!host && name.length <= 64 &&
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(name) &&
    !name.startsWith('.') && !name.endsWith('.') && !name.includes('..') &&
    host.includes('.') && host.split('.').every(part =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part));
}

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return reply(405);
  const url = new URL(request.url);
  if (request.headers.get('Origin') !== url.origin ||
      !['secondactlabs.com', 'localhost', '127.0.0.1'].includes(url.hostname)) return reply(403);
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply(415);
  }
  if (!request.body) return reply(400);
  const limit = 1024;
  if (Number(request.headers.get('Content-Length')) > limit) return reply(413);
  let email;
  try {
    // Bound streamed requests too, including ones without Content-Length.
    const reader = request.body.getReader();
    const bytes = new Uint8Array(limit);
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > limit) {
        reader.cancel().catch(() => {});
        return reply(413);
      }
      bytes.set(value, length);
      length += value.length;
    }
    const data = JSON.parse(new TextDecoder().decode(bytes.subarray(0, length)));
    email = typeof data?.email === 'string' ? data.email.trim() : '';
  } catch {
    return reply(400);
  }
  if (!validAddress(email)) return reply(400);
  if (!env.LETTERS) return reply(503);
  try {
    const result = await env.LETTERS.prepare(
      'INSERT INTO studio_letters (email) VALUES (?) ON CONFLICT(email) DO NOTHING'
    ).bind(email).run();
    return reply(result.success ? 200 : 503);
  } catch {
    return reply(503);
  }
}
