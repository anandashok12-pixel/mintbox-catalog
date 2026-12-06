/**
 * One-off: submit every URL in the live sitemap to IndexNow.
 *
 *   npm run indexnow-submit-all            # dry run: lists the URLs
 *   npm run indexnow-submit-all -- --apply # submits them
 *
 * Needs INDEXNOW_KEY (from .env.local) to match the key the production site
 * serves at /indexnow-key.txt, so deploy that first: IndexNow fetches the key
 * file to verify the submission.
 */
import { INDEXNOW_HOST, submitToIndexNow } from '../src/lib/indexnow'

const APPLY = process.argv.includes('--apply')

async function main() {
  const key = process.env.INDEXNOW_KEY
  if (!key) throw new Error('INDEXNOW_KEY is not set')

  const live = await fetch(`https://${INDEXNOW_HOST}/indexnow-key.txt`)
  const liveKey = live.ok ? (await live.text()).trim() : null
  if (liveKey !== key) {
    throw new Error(`https://${INDEXNOW_HOST}/indexnow-key.txt returned ${live.status}${liveKey ? ' with a different key' : ''}; deploy the key first`)
  }

  const xml = await (await fetch(`https://${INDEXNOW_HOST}/sitemap.xml`)).text()
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim())
  console.log(`${urls.length} URLs in sitemap`)
  if (!APPLY) {
    console.log(urls.join('\n'))
    console.log('\nDry run. Re-run with --apply to submit.')
    return
  }
  const status = await submitToIndexNow(urls)
  // 200 = accepted, 202 = accepted while the key is still being verified.
  console.log(`IndexNow responded HTTP ${status}`)
  if (status !== 200 && status !== 202) process.exitCode = 1
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
