import { revalidateTag } from 'next/cache'
import { notifyIndexNow } from './indexnow'

/**
 * Cache tag for CMS-backed page data: the /catalog and Diwali hub queries,
 * every content page's product list (src/lib/storefrontData.ts) and the
 * About / Contact / FAQ globals. Content pages are ISR, so revalidating the
 * tag also marks every page that read it stale.
 */
export const CATALOG_TAG = 'catalog'

/**
 * Mark the cached catalogue data stale after a CMS change. Called from
 * collection hooks, which also run in CLI scripts where there is no Next
 * request context: revalidateTag throws there, and that is fine to ignore
 * (the cache also expires on its own timer).
 */
export function revalidateCatalog(): void {
  try {
    revalidateTag(CATALOG_TAG, { expire: 0 })
  } catch {
    /* outside a Next request (import script, worker) */
  }
}

/** Pages whose content is the product catalogue itself. */
const CATALOG_PATHS = ['/catalog', '/diwali-corporate-gifts']

/**
 * A product or category changed: refresh the cached pages, then tell IndexNow
 * about the catalogue pages (production deployment only, throttled).
 */
export function catalogChanged(): void {
  revalidateCatalog()
  notifyIndexNow(CATALOG_PATHS)
}

/** A page global (About / Contact / FAQ) changed. */
export function pageGlobalChanged(path: string): void {
  revalidateCatalog()
  notifyIndexNow([path])
}
