/**
 * One-time script: downloads each of the 20 tech/lifestyle products' vendor
 * product photo (per Anand's explicit go-ahead on 2026-09-27 - he confirmed
 * MintBox already has vendor permission as a reseller) and attaches it as
 * that product's `image` in Payload, via the same public REST API pattern as
 * scripts/import-diwali-2026-via-rest.ts. Bundles (The Traveller/Desk Set/
 * First Day Kit) are skipped - they're MintBox's own kits, not a single
 * vendor SKU, so there's no one product photo to attach.
 *
 * Source URLs are kept only in this script (never in the public data file or
 * the product description), matching the "internal only" rule for vendor
 * sourcing info.
 *
 * Usage:
 *   npx tsx scripts/attach-vendor-images.ts --dry
 *   npx tsx scripts/attach-vendor-images.ts
 */
import { authHeaders } from './lib/payloadAuth'

const BASE_URL = 'https://themintbox.in'
const DRY = process.argv.includes('--dry')

const VENDOR_IMAGES: { name: string; sourceUrl: string }[] = [
  { name: 'Stuffcool Nomad Pro 140W Travel Charger', sourceUrl: 'https://www.stuffcool.com/cdn/shop/files/NomadPro140.jpg?v=1764329954&width=2048' },
  { name: 'DailyObjects Pivot Meridian Convertible Briefpack', sourceUrl: 'https://images.dailyobjects.com/marche/product-images/1202/pivot-meridian-convertible-briefpack-basalt-images/Pivot-Meridian-Convertible-Briefpack-Basalt.png?tr=cm-pad_resize,v-4,bg-FFFFFF,w-1200,h-1200' },
  { name: 'Native Union Fold Laptop Stand', sourceUrl: 'https://coveritup.com/cdn/shop/files/0017_FoldLaptopStand_LS_sandstone_3.png?v=1768038851&width=2048' },
  { name: 'Portronics Harmony II Speaker', sourceUrl: 'https://www.portronics.com/cdn/shop/files/HarmonyII-1.jpg?v=1727179010' },
  { name: 'Mivi Nex 800 Soundbar', sourceUrl: 'https://cdn.shopify.com/s/files/1/0828/1391/1317/files/Explore_every_details_Desktop_1_copy_43fb9c97-03d6-48c4-89b3-bc7ab1d84a6a.webp?v=1758880201&width=1200' },
  { name: 'DailyObjects Array Desk Organiser', sourceUrl: 'https://images.dailyobjects.com/marche/product-images/1702/slate-array-desk-organiser-images/Slate-Array-desk-Organiser.png?tr=cm-pad_resize,v-4,bg-FFFFFF,w-1200,h-1200' },
  { name: 'MOFT Laptop Carry Sleeve', sourceUrl: 'https://coveritup.com/cdn/shop/files/beachwhite_4.png?v=1784964912&width=2048' },
  { name: 'Native Union W.F.A Crossbody Pouch', sourceUrl: 'https://coveritup.com/cdn/shop/files/MG_2146s.jpg?v=1767865609&width=2048' },
  { name: 'Stuffcool Giga Max 25000mAh Laptop Power Bank', sourceUrl: 'https://www.stuffcool.com/cdn/shop/files/GigaMax.jpg?v=1756789605&width=2048' },
  { name: 'Portronics Talk One Conference Speakerphone', sourceUrl: 'https://www.portronics.com/cdn/shop/products/1_809b6b2a-de56-48a2-87ac-0ee19dbe604e.jpg?v=1647440035' },
  { name: 'PhotoTag Smart Tracker', sourceUrl: 'https://coveritup.com/cdn/shop/files/123_56fc2c1d-88e1-4106-8976-687de89f931e.png?v=1787745920&width=2048' },
  { name: 'DailyObjects Loop Aluminium Power Bank', sourceUrl: 'https://images.dailyobjects.com/marche/product-images/1809/loop-universal-aluminium-power-bank-10000-mah-black-images/Black-DailyObjects-Loop-Universal-Battery-Pack-10000.png?tr=cm-pad_resize,v-4,bg-FFFFFF,w-1200,h-1200' },
  { name: 'Stuffcool Zeno 100 Desktop Charging Station', sourceUrl: 'https://www.stuffcool.com/cdn/shop/files/ShopifyThumbnail-Zeno100.jpg?v=1771500156&width=2048' },
  { name: 'Mivi SuperPods Immersio Pro', sourceUrl: 'https://cdn.shopify.com/s/files/1/0828/1391/1317/files/EED_D_1.webp?v=1780899702&width=1200' },
  { name: 'DailyObjects Pivot Taiga Backpack', sourceUrl: 'https://images.dailyobjects.com/marche/product-images/1201/pivot-taiga-backpack-basalt-images/Pivot-Taiga-Backpack-Basalt-vw.png?tr=cm-pad_resize,v-4,bg-FFFFFF,w-1200,h-1200' },
  { name: 'DailyObjects Marshal Tech Kit Organiser', sourceUrl: 'https://images.dailyobjects.com/marche/product-images/1703/marshal-tech-kit-organiser-leatherite-blue-images/Marshal-Tech-Kit-Organiser-Blue.png?tr=cm-pad_resize,v-4,bg-FFFFFF,w-1200,h-1200' },
  { name: 'DailyObjects Align A5 Hardcover Notebook', sourceUrl: 'https://images.dailyobjects.com/marche/product-images/1705/black-align-a5-hardcover-notebook-2-0-images/Black-Hand-Drawn-Series-Journal-2-0-vw.png?tr=cm-pad_resize,v-4,bg-FFFFFF,w-1200,h-1200' },
  { name: 'DailyObjects Turf Vegan Leather Desk Mat', sourceUrl: 'https://images.dailyobjects.com/marche/product-images/1702/turf-vegan-leather-desk-mat-black-images/Turf-Vegan-Leather-Desk-Mat-black.png?tr=cm-pad_resize,v-4,bg-FFFFFF,w-1200,h-1200' },
  { name: 'Portronics TriCharge Ultra 3-in-1 Wireless Charger', sourceUrl: 'https://www.portronics.com/cdn/shop/files/Artboard1_8a3a25c8-d5ff-4f27-adee-98ebb9ace217.png?v=1788163013' },
  { name: 'DailyObjects Lounge Passport Wallet', sourceUrl: 'https://images.dailyobjects.com/marche/icons/new-arrival/passport-wallet1.jpg?tr=cm-pad_crop,v-4,w-1200,h-800' },
]

function extFromContentType(ct: string | null): string {
  if (!ct) return 'jpg'
  if (ct.includes('png')) return 'png'
  if (ct.includes('webp')) return 'webp'
  return 'jpg'
}

async function findProduct(name: string): Promise<{ id: number; hasImage: boolean } | null> {
  const res = await fetch(`${BASE_URL}/api/products?where[name][equals]=${encodeURIComponent(name)}&limit=1`)
  if (!res.ok) throw new Error(`Failed to look up "${name}": HTTP ${res.status}`)
  const data = await res.json()
  const doc = data.docs?.[0]
  if (!doc) return null
  return { id: doc.id, hasImage: !!doc.image }
}

async function downloadImage(url: string): Promise<{ buffer: Buffer; contentType: string }> {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' } })
  if (!res.ok) throw new Error(`Download failed: HTTP ${res.status} for ${url}`)
  const contentType = res.headers.get('content-type')
  const arrayBuffer = await res.arrayBuffer()
  return { buffer: Buffer.from(arrayBuffer), contentType: contentType || 'image/jpeg' }
}

async function uploadMedia(buffer: Buffer, contentType: string, filename: string, alt: string): Promise<number> {
  const form = new FormData()
  form.append('file', new Blob([new Uint8Array(buffer)], { type: contentType }), filename)
  form.append('_payload', JSON.stringify({ alt }))
  const res = await fetch(`${BASE_URL}/api/media`, { method: 'POST', headers: await authHeaders(BASE_URL), body: form })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Media upload failed for ${filename}: HTTP ${res.status} - ${text.slice(0, 300)}`)
  }
  const data = await res.json()
  return data.doc.id
}

async function attachImage(productId: number, mediaId: number) {
  const res = await fetch(`${BASE_URL}/api/products/${productId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders(BASE_URL)) },
    body: JSON.stringify({ image: mediaId }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Attach failed for product ${productId}: HTTP ${res.status} - ${text.slice(0, 300)}`)
  }
}

async function run() {
  console.log(`\nAttaching vendor product photos to ${VENDOR_IMAGES.length} products${DRY ? ' (DRY RUN)' : ''}\n`)
  let done = 0, skipped = 0, failed = 0

  for (const { name, sourceUrl } of VENDOR_IMAGES) {
    try {
      const product = await findProduct(name)
      if (!product) {
        console.log(`  NOT FOUND, skipping: ${name}`)
        skipped++
        continue
      }
      if (product.hasImage) {
        console.log(`  Already has an image, skipping: ${name}`)
        skipped++
        continue
      }
      if (DRY) {
        console.log(`  Would download + attach: ${name} <- ${sourceUrl}`)
        done++
        continue
      }
      const { buffer, contentType } = await downloadImage(sourceUrl)
      const ext = extFromContentType(contentType)
      const filename = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.${ext}`
      const mediaId = await uploadMedia(buffer, contentType, filename, `${name} - MintBox corporate gift`)
      await attachImage(product.id, mediaId)
      console.log(`  Attached: ${name} (${buffer.length} bytes, media id ${mediaId})`)
      done++
    } catch (err) {
      console.error(`  FAILED: ${name} - ${String(err)}`)
      failed++
    }
    await new Promise((r) => setTimeout(r, 200))
  }

  console.log(`\nDone. Attached ${done}, skipped ${skipped}, failed ${failed}.`)
  if (failed > 0) process.exitCode = 1
}

run().catch((err) => {
  console.error('Fatal:', err)
  process.exit(1)
})
