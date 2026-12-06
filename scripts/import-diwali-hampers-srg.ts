/**
 * Import the 78 Diwali hampers (SRG 01-78) from "diwali catalogue 26 (1).pdf"
 * into the existing "Hampers & Boxes" subcategory (slug diwali-gift-boxes) under
 * Diwali Gifting. Product data lives in ./diwali-hampers-srg-data.ts.
 *
 * Images: ~/Downloads/MintBox-All-78-Diwali-Hampers/web/SRGxx.jpg (JPEG versions
 * of the PNG artwork in ../images), uploaded as media `diwali-hamper-srgxx.jpg`.
 *
 * Usage:
 *   npm run import-diwali-hampers-srg              # create products
 *   npm run import-diwali-hampers-srg -- --dry     # print what would happen, no writes
 *   npm run import-diwali-hampers-srg -- --update  # also update price/desc/image on existing
 *
 * Idempotent: products are matched by name, media by filename.
 */
import { getPayload } from 'payload'
import configPromise from '../payload.config'
import fs from 'fs'
import path from 'path'
import { SRG_HAMPERS, type SrgHamper } from './diwali-hampers-srg-data'

const IMAGES_DIR =
  process.env.SRG_IMAGES_DIR || '/Users/anandashok/Downloads/MintBox-All-78-Diwali-Hampers/web'
const CATEGORY_SLUG = 'diwali-gift-boxes'

const DRY = process.argv.includes('--dry')
const UPDATE = process.argv.includes('--update')

async function run() {
  if (SRG_HAMPERS.length !== 78) throw new Error(`Expected 78 hampers, got ${SRG_HAMPERS.length}`)
  const missing = SRG_HAMPERS.filter((h) => !fs.existsSync(path.join(IMAGES_DIR, `${h.code}.jpg`)))
  if (missing.length) throw new Error(`Missing images: ${missing.map((h) => h.code).join(', ')}`)

  const payload = await getPayload({ config: configPromise })
  console.log(`\n🪔 Importing ${SRG_HAMPERS.length} Diwali hampers${DRY ? ' (DRY RUN)' : ''}\n`)

  const cat = await payload.find({ collection: 'categories', where: { slug: { equals: CATEGORY_SLUG } } })
  if (!cat.docs.length) throw new Error(`Category "${CATEGORY_SLUG}" not found`)
  const categoryId = cat.docs[0].id as number

  // Append after whatever is already in the category.
  const last = await payload.find({
    collection: 'products', where: { category: { equals: categoryId } }, sort: '-order', limit: 1, depth: 0,
  })
  const orderStart = ((last.docs[0]?.order as number | undefined) ?? 0) + 1

  async function getOrUploadImage(h: SrgHamper): Promise<number | null> {
    const filename = `diwali-hamper-${h.code.toLowerCase()}.jpg`
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } } })
    if (existing.docs.length) return existing.docs[0].id as number
    if (DRY) return null
    const buffer = fs.readFileSync(path.join(IMAGES_DIR, `${h.code}.jpg`))
    const media = await payload.create({
      collection: 'media',
      data: { alt: `${h.name} - Diwali corporate gift hamper` },
      file: { data: buffer, mimetype: 'image/jpeg', name: filename, size: buffer.length },
    })
    return media.id as number
  }

  let created = 0, updated = 0, skipped = 0
  for (let i = 0; i < SRG_HAMPERS.length; i++) {
    const h = SRG_HAMPERS[i]
    const existing = await payload.find({ collection: 'products', where: { name: { equals: h.name } } })
    const data = {
      name: h.name,
      category: categoryId,
      price: h.price,
      description: h.desc,
      features: h.items.map((feature) => ({ feature })),
      moq: 10,
      customisable: true,
      inStock: true,
    }
    if (existing.docs.length) {
      if (!UPDATE) { console.log(`  ⏭  Exists: ${h.code} ${h.name}`); skipped++; continue }
      if (!DRY) {
        const imageId = await getOrUploadImage(h)
        await payload.update({
          collection: 'products', id: existing.docs[0].id as number,
          data: { ...data, ...(imageId ? { image: imageId } : {}) },
        })
      }
      console.log(`  🔄 Updated: ${h.code} ${h.name}`); updated++; continue
    }
    if (DRY) { console.log(`  ➕ Would create: ${h.code} ₹${h.price} ${h.name}`); created++; continue }
    const imageId = await getOrUploadImage(h)
    await payload.create({
      collection: 'products',
      data: { ...data, order: orderStart + i, ...(imageId ? { image: imageId } : {}) },
    })
    console.log(`  ✅ Created: ${h.code} ₹${h.price} ${h.name}`); created++
  }

  console.log(`\n🎉 Done. Created ${created}, updated ${updated}, skipped ${skipped}.`)
  process.exit(0)
}

run().catch((err) => { console.error('Failed:', err); process.exit(1) })
