/**
 * Temporarily hides the 6 hamper products whose catalogue image generation
 * (output/imagegen/mintbox-hampers/) hit the usage limit before completing,
 * so they don't show the emoji-fallback placeholder on the live catalog.
 * Sets inStock: false (every catalog page filters on inStock: true), which
 * is reversible once the images are generated and attached.
 *
 * Usage:
 *   npx tsx scripts/hide-pending-image-hampers.ts --dry
 *   npx tsx scripts/hide-pending-image-hampers.ts
 */
import { authHeaders } from './lib/payloadAuth'

const BASE_URL = 'https://themintbox.in'
const DRY = process.argv.includes('--dry')

const NAMES = [
  'Heritage Brass & Gold',
  'Laptop Life',
  'Road Warrior',
  'CXO Briefpack',
  'Power User',
  'Home Theatre Diwali',
]

async function findProduct(name: string): Promise<{ id: number; inStock: boolean } | null> {
  const res = await fetch(`${BASE_URL}/api/products?where[name][equals]=${encodeURIComponent(name)}&limit=1`)
  if (!res.ok) throw new Error(`Failed to look up "${name}": HTTP ${res.status}`)
  const data = await res.json()
  const doc = data.docs?.[0]
  if (!doc) return null
  return { id: doc.id, inStock: !!doc.inStock }
}

async function setInStock(id: number, inStock: boolean) {
  const res = await fetch(`${BASE_URL}/api/products/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders(BASE_URL)) },
    body: JSON.stringify({ inStock }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Update failed for product ${id}: HTTP ${res.status} - ${text.slice(0, 300)}`)
  }
}

async function run() {
  console.log(`\nHiding ${NAMES.length} products pending catalogue images${DRY ? ' (DRY RUN)' : ''}\n`)
  let done = 0, skipped = 0, failed = 0

  for (const name of NAMES) {
    try {
      const product = await findProduct(name)
      if (!product) {
        console.log(`  NOT FOUND, skipping: ${name}`)
        skipped++
        continue
      }
      if (!product.inStock) {
        console.log(`  Already hidden, skipping: ${name}`)
        skipped++
        continue
      }
      if (DRY) {
        console.log(`  Would hide: ${name} (id ${product.id})`)
        done++
        continue
      }
      await setInStock(product.id, false)
      console.log(`  Hidden: ${name} (id ${product.id})`)
      done++
    } catch (err) {
      console.error(`  FAILED: ${name} - ${String(err)}`)
      failed++
    }
    await new Promise((r) => setTimeout(r, 150))
  }

  console.log(`\nDone. Hidden ${done}, skipped ${skipped}, failed ${failed}.`)
  if (failed > 0) process.exitCode = 1
}

run().catch((err) => {
  console.error('Fatal:', err)
  process.exit(1)
})
