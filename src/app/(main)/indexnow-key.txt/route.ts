// IndexNow key file: search engines fetch this to confirm submissions from
// src/lib/indexnow.ts really come from the site owner. Body is the bare key.
// Static: the key only changes with an env var change, which redeploys.
export const dynamic = 'force-static'

export function GET() {
  const key = process.env.INDEXNOW_KEY
  if (!key) return new Response('Not found', { status: 404 })
  return new Response(key, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
