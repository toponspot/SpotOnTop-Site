import CATALOG from '../config/catalog.json';

/** The 52 catalogs (build package data/catalog.json): { code, slug, name, group }. Feeds the Book-a-spot dropdown and "traffic by interest". */
export const CATALOG_LIST = CATALOG;
export const catalogByCode = (code) => CATALOG.find((c) => c.code === code);
export const catalogBySlug = (slug) => CATALOG.find((c) => c.slug === slug);
/** Category badge (placeholder monogram; a designer can replace the file, same name). */
export const catalogIcon = (c) => (c ? `/icons/catalog/${c.code}_${c.slug}.svg` : '');

/** Grouped for a <select> with <optgroup>s, in catalog order. */
export function catalogGroups() {
  const groups = [];
  for (const c of CATALOG) {
    let g = groups.find((x) => x.label === c.group);
    if (!g) groups.push((g = { label: c.group, options: [] }));
    g.options.push({ value: c.code, label: c.name });
  }
  return groups;
}
