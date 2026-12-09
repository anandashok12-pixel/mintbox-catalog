/**
 * Move 23 existing hampers from "Hampers & Boxes" (diwali-gift-boxes) into
 * "New Year Hampers" (new-year-gift-hampers), then re-number `order` for every
 * product in New Year Hampers by price (cheapest first, ties by name).
 * Requested by Anand, 2026-12-09.
 *
 * Only `category` and `order` change. Before writing, the current category
 * and order of every touched product are saved to
 * scripts/supplier-data/new-year-move-rollback-<date>.json.
 *
 * Usage:
 *   npm run new-year-move-hampers              # dry run (default)
 *   npm run new-year-move-hampers -- --apply   # write
 *
 * Idempotent: products already in New Year Hampers are left in place, and the
 * re-numbering only writes products whose order changes.
 */
import { getPayload } from 'payload'
import configPromise from '../../payload.config'
import fs from 'fs'
import path from 'path'

const APPLY = process.argv.includes('--apply')
const FROM_SLUG = 'diwali-gift-boxes'
const TO_SLUG = 'new-year-gift-hampers'

// id -> expected name (guards against an id pointing at the wrong product)
const MOVES: [number, string][] = [
  [852, 'Desk Classics Hamper'],
  [847, 'Ivory Memories Hamper'],
  [846, 'Cork & Candlelight Hamper'],
  [845, 'Ivory Connections Hamper'],
  [843, 'Bamboo Abundance Hamper'],
  [842, 'Natural Rhythm Hamper'],
  [826, 'Bamboo Desk Set'],
  [830, 'Travel Edit Hamper'],
  [837, 'Natural Indulgence Hamper'],
  [823, 'On The Go Hamper'],
  [822, 'Desk Companion Hamper'],
  [815, 'Cork Collection'],
  [787, 'Desk Architect'],
  [811, 'Little Escapes Hamper'],
  [781, 'Leather Desk Collection'],
  [775, 'Morning Brew Kit'],
  [767, 'Coffee Gourmet'],
  [747, 'Desk Starter'],
  [514, 'Useful Festive Kit - Jute Bag Set'],
  [479, 'Premium Tech Hamper - Laptop Stand, Mug & Tech Cleaner'],
  [478, 'Premium Tech Collection (7-in-1)'],
  [471, '3-in-1 Drinkware Combo'],
  [465, 'Modern Collection - Desk & Drinkware Set'],
]

async function categoryId(payload: Awaited<ReturnType<typeof getPayload>>, slug: string): Promise<number> {
  const res = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  if (!res.docs.length) throw new Error(`Category "${slug}" not found`)
  return res.docs[0].id as number
}

const catIdOf = (c: unknown): number =>
  typeof c === 'object' && c ? (c as { id: number }).id : (c as number)

const catOf = (p: object): number =>
  catIdOf((p as { category?: unknown }).category)

async function run() {
  const payload = await getPayload({ config: configPromise })
  const fromId = await categoryId(payload, FROM_SLUG)
  const toId = await categoryId(payload, TO_SLUG)
  console.log(`\nMove ${MOVES.length} hampers #${fromId} -> #${toId}${APPLY ? '' : ' (DRY RUN)'}\n`)

  // Validate every product before writing anything.
  const docs = []
  for (const [id, name] of MOVES) {
    const doc = await payload.findByID({ collection: 'products', id, depth: 0 })
    if (doc.name !== name) throw new Error(`#${id} is "${doc.name}", expected "${name}"`)
    const cat = catOf(doc)
    if (cat !== fromId && cat !== toId) throw new Error(`#${id} ${name} is in category #${cat}, expected #${fromId} or #${toId}`)
    docs.push(doc)
  }

  // Final order for the whole target category, by price.
  const target = await payload.find({
    collection: 'products', where: { category: { equals: toId } }, pagination: false, depth: 0,
  })
  const byId = new Map(target.docs.map((d) => [d.id as number, d]))
  for (const d of docs) byId.set(d.id as number, d)
  const sorted = [...byId.values()].sort(
    (a, b) => (a.price as number) - (b.price as number) || String(a.name).localeCompare(String(b.name)),
  )

  const rollback = sorted.map((d) => ({ id: d.id, name: d.name, category: catOf(d), order: d.order ?? null }))
  if (APPLY) {
    const file = path.resolve(__dirname, `../supplier-data/new-year-move-rollback-${new Date().toISOString().slice(0, 10)}.json`)
    if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(rollback, null, 2) + '\n')
    console.log(`  rollback: ${path.relative(process.cwd(), file)}`)
  }

  let moved = 0, reordered = 0
  const moveIds = new Set(MOVES.map(([id]) => id))
  for (let i = 0; i < sorted.length; i++) {
    const d = sorted[i]
    const order = i + 1
    const needsMove = moveIds.has(d.id as number) && catOf(d) !== toId
    const needsOrder = d.order !== order
    if (!needsMove && !needsOrder) continue
    const tag = `${needsMove ? 'move+order' : 'order'}`.padEnd(10)
    console.log(`  ${APPLY ? '' : 'would '}${tag} #${d.id} order ${d.order ?? '-'} -> ${order}  Rs ${d.price}  ${d.name}`)
    if (APPLY) {
      await payload.update({
        collection: 'products', id: d.id as number,
        data: needsMove ? { category: toId, order } : { order },
      })
    }
    if (needsMove) moved++
    else reordered++
  }

  console.log(`\nNew Year Hampers will hold ${sorted.length} products. Moved ${moved}, re-ordered ${reordered}.`)
  process.exit(0)
}

run().catch((err) => {
  console.error('Failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
