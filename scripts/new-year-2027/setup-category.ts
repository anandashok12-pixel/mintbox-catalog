/**
 * Create the New Year 2027 categories used by the /catalog sidebar group
 * (see src/components/catalog/categoryGroups.ts):
 *   - "New Year Gifting" (new-year-gifting): display-only parent heading, no products
 *   - "New Year Hampers" (new-year-gift-hampers): holds the 40 hampers
 *
 * Idempotent: each category is looked up by slug and only created if missing.
 * Existing categories are never modified.
 *
 * Usage:
 *   npm run new-year-setup-category              # dry run (default)
 *   npm run new-year-setup-category -- --apply   # create what is missing
 *
 * .env.local points at the production database.
 */
import { getPayload } from 'payload'
import configPromise from '../../payload.config'
import fs from 'fs'
import path from 'path'

const DIR = path.resolve(__dirname)
const APPLY = process.argv.includes('--apply')

type CategoryInput = { name: string; slug: string; emoji: string; order: number; description: string }

async function run() {
  const pack = JSON.parse(fs.readFileSync(path.join(DIR, 'new-year-hampers.json'), 'utf8'))
  const child = pack.category as Omit<CategoryInput, 'order'>

  const categories: CategoryInput[] = [
    {
      name: 'New Year Gifting',
      slug: 'new-year-gifting',
      emoji: '🎆',
      order: 0,
      description: 'Corporate New Year gifting: curated hampers for employees and clients.',
    },
    { ...child, order: 0 },
  ]

  for (const c of categories) {
    for (const field of [c.name, c.description]) {
      if (/[–—]/.test(field)) throw new Error(`Dash character in category "${c.slug}"`)
    }
  }

  const payload = await getPayload({ config: configPromise })
  console.log(`\nNew Year categories${APPLY ? '' : ' (DRY RUN)'}\n`)

  for (const c of categories) {
    const found = await payload.find({ collection: 'categories', where: { slug: { equals: c.slug } }, limit: 1, depth: 0 })
    if (found.docs.length) {
      console.log(`  exists   #${found.docs[0].id} ${c.slug}`)
      continue
    }
    if (!APPLY) {
      console.log(`  would create ${c.slug} (${c.name})`)
      continue
    }
    const doc = await payload.create({ collection: 'categories', data: c })
    console.log(`  created  #${doc.id} ${c.slug}`)
  }
  process.exit(0)
}

run().catch((err) => {
  console.error('Failed:', err)
  process.exit(1)
})
