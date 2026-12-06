/**
 * SEO smoke test over every sitemap URL.
 *
 *   npm run seo-check                          # production (https://themintbox.in)
 *   npm run seo-check -- http://localhost:3000 # a local `next start`
 *
 * Per URL: HTTP 200; og:title / og:description / og:type / og:url / og:image
 * (with width, height, alt) present; og:url matches the canonical; exactly
 * one canonical; meta description 70-160 characters. Against production it
 * also requests each URL twice and checks the second is an edge cache HIT
 * with TTFB under 500 ms. Exits 1 if any check fails.
 */
const SITE = 'https://themintbox.in'
const base = (process.argv[2] || SITE).replace(/\/$/, '')
const isProd = base === SITE

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')

function metaContent(html: string, attr: 'property' | 'name', key: string): string[] {
  const re = new RegExp(`<meta\\s+${attr}="${key.replace(/[:.]/g, '\\$&')}"\\s+content="([^"]*)"`, 'g')
  return [...html.matchAll(re)].map(m => decode(m[1]))
}

async function timedFetch(url: string) {
  const t0 = performance.now()
  const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'mintbox-seo-check' } })
  const ttfb = performance.now() - t0
  const html = await res.text()
  return { res, html, ttfb }
}

async function checkUrl(loc: string): Promise<string[]> {
  const url = loc.replace(SITE, base)
  const problems: string[] = []
  const { res, html } = await timedFetch(url)
  if (res.status !== 200) return [`HTTP ${res.status}`]

  for (const key of ['og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt']) {
    if (metaContent(html, 'property', key).length === 0) problems.push(`missing ${key}`)
  }
  const canonicals = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]*)"/g)].map(m => m[1])
  if (canonicals.length !== 1) problems.push(`${canonicals.length} canonicals`)
  const ogUrl = metaContent(html, 'property', 'og:url')[0]
  if (canonicals[0] && ogUrl && canonicals[0] !== ogUrl) problems.push(`og:url ${ogUrl} != canonical ${canonicals[0]}`)

  const description = metaContent(html, 'name', 'description')[0]
  if (!description) problems.push('missing meta description')
  else if (description.length < 70 || description.length > 160) {
    problems.push(`meta description ${description.length} chars (want 70-160)`)
  }

  if (isProd) {
    const second = await timedFetch(url)
    const cache = second.res.headers.get('x-vercel-cache')
    if (cache !== 'HIT' && cache !== 'STALE' && cache !== 'PRERENDER') problems.push(`x-vercel-cache ${cache} on repeat request`)
    if (second.ttfb > 500) problems.push(`TTFB ${Math.round(second.ttfb)} ms on repeat request`)
  }
  return problems
}

async function main() {
  const xml = await (await fetch(`${base}/sitemap.xml`)).text()
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim())
  if (locs.length === 0) throw new Error(`no URLs in ${base}/sitemap.xml`)
  console.log(`Checking ${locs.length} URLs on ${base}${isProd ? ' (with cache/TTFB checks)' : ''}\n`)

  let failed = 0
  // Small batches: enough parallelism to be quick without hammering the server.
  for (let i = 0; i < locs.length; i += 6) {
    const batch = locs.slice(i, i + 6)
    const results = await Promise.all(batch.map(loc => checkUrl(loc).catch(err => [`fetch failed: ${err.message}`])))
    batch.forEach((loc, j) => {
      const path = loc.replace(SITE, '') || '/'
      if (results[j].length) {
        failed++
        console.log(`FAIL ${path}\n     ${results[j].join('\n     ')}`)
      } else {
        console.log(`ok   ${path}`)
      }
    })
  }
  console.log(`\n${locs.length - failed}/${locs.length} passed`)
  if (failed) process.exitCode = 1
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
