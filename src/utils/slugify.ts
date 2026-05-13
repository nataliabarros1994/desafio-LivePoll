/**
 * URL-safe slug from any string.
 *
 * Strips diacritics, lowercases, collapses non-alphanumerics into single
 * dashes, and trims leading/trailing dashes.
 */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
