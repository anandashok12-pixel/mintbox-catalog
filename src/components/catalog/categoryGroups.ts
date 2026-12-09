/**
 * Display-only category groups for /catalog (sidebar heading with indented
 * children). There is no parent field in the data model: a self-referencing
 * relationship field was tried and broke schema push against production
 * Postgres (2026-09-26, column never created, took down the whole Payload
 * API), so the grouping lives here as slug lists instead.
 *
 * Each group needs a parent category record (it supplies the heading's name
 * and emoji and holds no products) and at least one child category.
 * Groups render first, in this order, ahead of every ungrouped category.
 */
export interface CategoryGroup {
  parentSlug: string
  childSlugs: string[]
}

export const CATEGORY_GROUPS: CategoryGroup[] = [
  { parentSlug: 'new-year-gifting', childSlugs: ['new-year-gift-hampers'] },
  { parentSlug: 'diwali-gifting', childSlugs: ['diwali-gift-boxes', 'diwali-2026-products'] },
]

export const GROUP_PARENT_SLUGS = new Set(CATEGORY_GROUPS.map((g) => g.parentSlug))
const GROUPED_SLUGS = new Set(CATEGORY_GROUPS.flatMap((g) => [g.parentSlug, ...g.childSlugs]))

interface SluggedCategory {
  slug: string
}

/**
 * Put grouped categories first (group order, then child order) and keep the
 * rest in their incoming order (the CMS `order` field). The catalogue grid,
 * the mobile chip strip and the sidebar all use this, so they always agree.
 */
export function orderCategoriesForCatalog<T extends SluggedCategory>(categories: T[]): T[] {
  const bySlug = new Map(categories.map((c) => [c.slug, c]))
  const grouped: T[] = []
  for (const group of CATEGORY_GROUPS) {
    const parent = bySlug.get(group.parentSlug)
    if (parent) grouped.push(parent)
    for (const slug of group.childSlugs) {
      const child = bySlug.get(slug)
      if (child) grouped.push(child)
    }
  }
  return [...grouped, ...categories.filter((c) => !GROUPED_SLUGS.has(c.slug))]
}

/** Sidebar structure: groups with their present children, then the rest. */
export function groupCategoriesForSidebar<T extends SluggedCategory>(
  categories: T[],
): { groups: { parent: T; children: T[] }[]; rest: T[] } {
  const bySlug = new Map(categories.map((c) => [c.slug, c]))
  const groups: { parent: T; children: T[] }[] = []
  for (const group of CATEGORY_GROUPS) {
    const parent = bySlug.get(group.parentSlug)
    const children = group.childSlugs.map((s) => bySlug.get(s)).filter((c): c is T => Boolean(c))
    if (parent && children.length > 0) groups.push({ parent, children })
  }
  return { groups, rest: categories.filter((c) => !GROUPED_SLUGS.has(c.slug)) }
}
