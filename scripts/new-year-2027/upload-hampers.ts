/**
 * Upload the 40 New Year 2027 hampers in ./new-year-hampers.json into the
 * "New Year Hampers" category (slug new-year-gift-hampers). Run
 * ./setup-category.ts --apply first. Follows scripts/import-loyka-christmas.ts:
 * Payload Local API, so the Media hooks (Blob storage, card thumbnail) and the
 * Products hooks (catalogue revalidation) run as normal.
 *
 * Images: ./images/<file> (not committed; from "MintBox New Year Upload Pack.zip").
 * Media is uploaded under the same filename and reused if it already exists.
 *
 * Usage:
 *   npm run new-year-upload-hampers                       # dry run (default)
 *   npm run new-year-upload-hampers -- --apply            # write
 *   npm run new-year-upload-hampers -- --only=8,3         # subset by "ref"
 *
 * Idempotent: a product with the same name in the category is updated in
 * place, so repeat runs always leave exactly one product per hamper.
 * Only Payload fields are sent: "internal", "ref", "sourceImage" and
 * "imageAmended" stay local.
 *
 * .env.local points at the production database.
 */
import { getPayload } from 'payload'
import configPromise from '../../payload.config'
import fs from 'fs'
import path from 'path'

const DIR = path.resolve(__dirname)
const CATEGORY_SLUG = 'new-year-gift-hampers'
const EXPECTED = 40

const APPLY = process.argv.includes('--apply')
const onlyArg = process.argv.find((a) => a.startsWith('--only='))
const ONLY = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',').map((s) => Number(s.trim()))) : null

type Hamper = {
  ref: number
  name: string
  price: number
  description: string
  features: string[]
  imageFile: string
  imageAlt: string
  order: number
}

type LogRow = {
  ref: number
  order: number
  name: string
  price: number
  action: 'created' | 'updated' | 'would create' | 'would update' | 'failed'
  productId: number | null
  mediaId: number | null
  mediaAction: 'uploaded' | 'reused' | 'would upload' | 'would reuse' | null
  error?: string
}

const DASH = /[–—]/

function validate(all: Hamper[]): void {
  const errors: string[] = []
  if (all.length !== EXPECTED) errors.push(`Expected ${EXPECTED} hampers, found ${all.length}`)
  const names = new Map<string, number>()
  for (const h of all) {
    const key = h.name.trim().toLowerCase()
    if (names.has(key)) errors.push(`Duplicate name "${h.name}" (refs ${names.get(key)} and ${h.ref})`)
    names.set(key, h.ref)
    if (!Number.isInteger(h.price) || h.price <= 0) errors.push(`ref ${h.ref}: price must be a positive integer (${h.price})`)
    if (!Number.isInteger(h.order)) errors.push(`ref ${h.ref}: order must be an integer`)
    if (!h.description?.trim()) errors.push(`ref ${h.ref}: empty description`)
    if (!Array.isArray(h.features) || h.features.length === 0) errors.push(`ref ${h.ref}: no features`)
    for (const text of [h.name, h.description, h.imageAlt, ...(h.features ?? [])]) {
      if (DASH.test(text)) errors.push(`ref ${h.ref}: em or en dash in "${text.slice(0, 60)}"`)
    }
    const file = path.join(DIR, h.imageFile)
    if (!fs.existsSync(file)) {
      errors.push(`ref ${h.ref}: missing image ${h.imageFile}`)
    } else {
      const head = Buffer.alloc(3)
      const fd = fs.openSync(file, 'r')
      fs.readSync(fd, head, 0, 3, 0)
      fs.closeSync(fd)
      if (!(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) errors.push(`ref ${h.ref}: ${h.imageFile} is not a JPEG`)
    }
  }
  if (errors.length) throw new Error(`Validation failed:\n  - ${errors.join('\n  - ')}`)
}

async function run() {
  const pack = JSON.parse(fs.readFileSync(path.join(DIR, 'new-year-hampers.json'), 'utf8'))
  const all = pack.hampers as Hamper[]
  validate(all)
  const hampers = (ONLY ? all.filter((h) => ONLY.has(h.ref)) : all).sort((a, b) => a.order - b.order)
  if (ONLY && hampers.length !== ONLY.size) throw new Error(`--only matched ${hampers.length} of ${ONLY.size} refs`)

  const payload = await getPayload({ config: configPromise })
  const cat = await payload.find({ collection: 'categories', where: { slug: { equals: CATEGORY_SLUG } }, limit: 1, depth: 0 })
  if (!cat.docs.length && APPLY) throw new Error(`Category "${CATEGORY_SLUG}" not found: run setup-category.ts --apply first`)
  if (!cat.docs.length) console.log(`  Note: category "${CATEGORY_SLUG}" does not exist yet; every product shows as "would create".`)
  // -1 matches no product, so a dry run before the category exists still works.
  const categoryId = (cat.docs[0]?.id as number | undefined) ?? -1

  console.log(`\nNew Year hampers -> category #${categoryId}${APPLY ? '' : ' (DRY RUN)'}: ${hampers.length} entries\n`)

  const log: LogRow[] = []
  for (const h of hampers) {
    const filename = path.basename(h.imageFile)
    const row: LogRow = {
      ref: h.ref, order: h.order, name: h.name, price: h.price,
      action: 'failed', productId: null, mediaId: null, mediaAction: null,
    }
    try {
      // Media: reuse by filename, else upload.
      const existingMedia = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
      if (existingMedia.docs.length) {
        row.mediaId = existingMedia.docs[0].id as number
        row.mediaAction = APPLY ? 'reused' : 'would reuse'
      } else if (APPLY) {
        const buffer = fs.readFileSync(path.join(DIR, h.imageFile))
        const media = await payload.create({
          collection: 'media',
          data: { alt: h.imageAlt },
          file: { data: buffer, mimetype: 'image/jpeg', name: filename, size: buffer.length },
        })
        row.mediaId = media.id as number
        row.mediaAction = 'uploaded'
      } else {
        row.mediaAction = 'would upload'
      }

      const data = {
        name: h.name,
        category: categoryId,
        price: h.price,
        description: h.description,
        features: h.features.map((feature) => ({ feature })),
        moq: 10,
        customisable: true,
        inStock: true,
        emoji: null,
        order: h.order,
        ...(row.mediaId ? { image: row.mediaId } : {}),
      }

      const existing = await payload.find({
        collection: 'products',
        where: { and: [{ name: { equals: h.name } }, { category: { equals: categoryId } }] },
        limit: 2,
        depth: 0,
      })
      if (existing.docs.length > 1) throw new Error(`${existing.docs.length} products named "${h.name}" already in the category`)

      if (existing.docs.length) {
        row.productId = existing.docs[0].id as number
        if (APPLY) {
          await payload.update({ collection: 'products', id: row.productId, data })
          row.action = 'updated'
        } else {
          row.action = 'would update'
        }
      } else if (APPLY) {
        const doc = await payload.create({ collection: 'products', data })
        row.productId = doc.id as number
        row.action = 'created'
      } else {
        row.action = 'would create'
      }
    } catch (err) {
      row.error = err instanceof Error ? err.message : String(err)
    }
    log.push(row)
    if (APPLY) {
      console.log(`  ${row.action.padEnd(8)} order ${String(h.order).padStart(2)}  product #${row.productId ?? '-'}  media #${row.mediaId ?? '-'} (${row.mediaAction})  ${h.name}${row.error ? `  ERROR: ${row.error}` : ''}`)
    }
  }

  if (!APPLY) {
    console.table(
      hampers.map((h, i) => ({
        order: h.order,
        name: h.name,
        price: h.price,
        features: h.features.length,
        image: path.basename(h.imageFile),
        product: log[i].action,
        media: log[i].mediaAction,
        ...(log[i].error ? { error: log[i].error } : {}),
      })),
    )
  }

  const failed = log.filter((r) => r.action === 'failed')
  const summary = {
    runAt: new Date().toISOString(),
    mode: APPLY ? 'apply' : 'dry-run',
    categoryId,
    counts: log.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.action]: (acc[r.action] ?? 0) + 1 }), {}),
    results: log,
  }
  if (APPLY) fs.writeFileSync(path.join(DIR, 'upload-log.json'), JSON.stringify(summary, null, 2) + '\n')
  console.log(`\n${JSON.stringify(summary.counts)}${APPLY ? ' (log: scripts/new-year-2027/upload-log.json)' : ''}`)
  process.exit(failed.length ? 1 : 0)
}

run().catch((err) => {
  console.error('Failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
