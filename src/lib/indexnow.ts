/**
 * IndexNow: tell Bing / Yandex / Seznam (and the AI search engines that read
 * Bing's index) which URLs changed, instead of waiting for a recrawl.
 *
 * The key lives in INDEXNOW_KEY and is served at /indexnow-key.txt (see
 * src/app/(main)/indexnow-key.txt/route.ts); keyLocation points there, which
 * the protocol allows for any file on the same host.
 */
export const INDEXNOW_HOST = 'themintbox.in'
const ENDPOINT = 'https://api.indexnow.org/indexnow'

const toAbsolute = (pathOrUrl: string) =>
  pathOrUrl.startsWith('http') ? pathOrUrl : `https://${INDEXNOW_HOST}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`

/** POST a batch of URLs (absolute, or paths on themintbox.in). Returns the HTTP status, or null when no key is set. */
export async function submitToIndexNow(urls: string[]): Promise<number | null> {
  const key = process.env.INDEXNOW_KEY
  if (!key || urls.length === 0) return null
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: INDEXNOW_HOST,
      key,
      keyLocation: `https://${INDEXNOW_HOST}/indexnow-key.txt`,
      // The protocol caps a request at 10,000 URLs.
      urlList: [...new Set(urls.map(toAbsolute))].slice(0, 10000),
    }),
  })
  return res.status
}

// Per-instance throttle: a bulk edit in the admin fires a hook per document,
// and resubmitting the same URL within the hour adds nothing.
const lastSubmitted = new Map<string, number>()
const THROTTLE_MS = 60 * 60 * 1000

/**
 * Fire-and-forget submission from CMS hooks. Only runs on the production
 * deployment: import scripts, local dev and previews also run these hooks,
 * and must not ping search engines about URLs that did not change live.
 */
export function notifyIndexNow(paths: string[]): void {
  if (process.env.VERCEL_ENV !== 'production') return
  const now = Date.now()
  const due = paths.filter(p => now - (lastSubmitted.get(p) ?? 0) > THROTTLE_MS)
  if (due.length === 0) return
  for (const p of due) lastSubmitted.set(p, now)
  submitToIndexNow(due).catch(err => console.error('[indexnow] submit failed:', err))
}
