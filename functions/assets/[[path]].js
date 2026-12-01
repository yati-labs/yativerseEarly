// Cloudflare Pages Function for /assets/*: the site's code files.
//
// A missing file under /assets/ (an old build's page file, asked for by a tab opened before a
// deploy) would get the SPA fallback, index.html, with a 200. Browsers then keep that HTML as
// the "script" and the page stays blank until their cache expires. Answer 404 instead, never
// cached, so the app's reload-on-new-build (src/main.jsx) gets the new files.
export async function onRequest({ request, env }) {
  const res = await env.ASSETS.fetch(request)
  if ((res.headers.get('content-type') || '').includes('text/html')) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }
  return res
}
