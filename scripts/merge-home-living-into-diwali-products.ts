/**
 * Merges all products currently in "Home & Living" (id 9, slug home-living)
 * into the "Diwali Gifting > Products" subcategory (slug diwali-2026-products).
 * "Diwali Gifting > Products" is a display-only grouping (see
 * src/components/catalog/Sidebar.tsx) - the actual target is the flat
 * "Products" category itself.
 *
 * Uses the REST API - no local DB credentials needed. Writes log in as a
 * Payload admin via PAYLOAD_ADMIN_EMAIL / PAYLOAD_ADMIN_PASSWORD (see
 * scripts/lib/payloadAuth.ts); --dry needs no credentials.
 *
 * Usage:
 *   npx tsx scripts/merge-home-living-into-diwali-products.ts --dry
 *   npx tsx scripts/merge-home-living-into-diwali-products.ts
 */
import { authHeaders } from './lib/payloadAuth'

const BASE_URL = 'https://themintbox.in'
const SOURCE_SLUG = 'home-living'
const TARGET_SLUG = 'diwali-2026-products'
const DRY = process.argv.includes('--dry')

interface Category {
  id: number
  name: string
  slug: string
}

interface Product {
  id: number
  name: string
  category: number
}

async function findCategoryBySlug(slug: string): Promise<Category> {
  const res = await fetch(`${BASE_URL}/api/categories?where[slug][equals]=${slug}&limit=1`)
  if (!res.ok) throw new Error(`Category lookup failed for "${slug}": HTTP ${res.status}`)
  const data = await res.json()
  const doc = data.docs?.[0]
  if (!doc) throw new Error(`Category "${slug}" not found`)
  return doc
}

async function findProductsInCategory(categoryId: number): Promise<Product[]> {
  const res = await fetch(
    `${BASE_URL}/api/products?where[category][equals]=${categoryId}&limit=500&depth=0`,
  )
  if (!res.ok) throw new Error(`Product lookup failed for category ${categoryId}: HTTP ${res.status}`)
  const data = await res.json()
  return data.docs ?? []
}

async function moveProduct(id: number, categoryId: number) {
  const res = await fetch(`${BASE_URL}/api/products/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders(BASE_URL)) },
    body: JSON.stringify({ category: categoryId }),
  })
  if (!res.ok) {
    throw new Error(`Move failed for product id ${id}: HTTP ${res.status} - ${(await res.text()).slice(0, 300)}`)
  }
}

async function run() {
  console.log(`\nMerging "${SOURCE_SLUG}" products into "${TARGET_SLUG}"${DRY ? ' (DRY RUN)' : ''}\n`)

  const source = await findCategoryBySlug(SOURCE_SLUG)
  const target = await findCategoryBySlug(TARGET_SLUG)
  console.log(`  Source: "${source.name}" (id ${source.id})`)
  console.log(`  Target: "${target.name}" (id ${target.id})\n`)

  const products = await findProductsInCategory(source.id)
  console.log(`  Found ${products.length} product(s) in "${source.name}"\n`)

  let moved = 0
  let failed = 0
  for (const p of products) {
    if (DRY) {
      console.log(`  Would move: ${p.name} (id ${p.id})`)
      moved++
      continue
    }
    try {
      await moveProduct(p.id, target.id)
      console.log(`  Moved: ${p.name} (id ${p.id})`)
      moved++
    } catch (err) {
      console.error(`  FAILED: ${p.name} (id ${p.id}) - ${String(err)}`)
      failed++
    }
    await new Promise((r) => setTimeout(r, 150))
  }

  console.log(`\nDone. Moved ${moved}, failed ${failed}.`)
}

run().catch((err) => {
  console.error('Fatal:', err)
  process.exit(1)
})
