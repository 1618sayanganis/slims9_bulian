export const TABLES = ["gmd", "publishers", "authors", "subjects", "locations", "members", "books", "articles"] as const;
export type BackupTable = typeof TABLES[number];
export function allowedRole(roles: { role: string }[]) {
  return roles.some(({ role }) => role === "super_admin" || role === "admin");
}
export function mediaFields(table: BackupTable): string[] {
  return table === "members" ? ["photo_url"] : table === "books" ? ["cover_url"] : table === "articles" ? ["featured_image", "content"] : [];
}
export function nextWatermark(startedAt: string) {
  return new Date(new Date(startedAt).getTime() - 5 * 60 * 1000).toISOString();
}
export function storageObject(url: string, origin: string) {
  const parsed = new URL(url);
  if (parsed.origin !== new URL(origin).origin) return null;
  const match = parsed.pathname.match(/^\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+)$/);
  return match ? { bucket: decodeURIComponent(match[1]), path: decodeURIComponent(match[2]) } : null;
}
export function mediaUrls(value: string, html: boolean): string[] {
  if (!html) return value ? [value] : [];
  return [...new Set([...value.matchAll(/<(?:img|source|video|audio)\b[^>]*\b(?:src|poster)=["']([^"']+)["']/gi)].map(match => match[1]))];
}