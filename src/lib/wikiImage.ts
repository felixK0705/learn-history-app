// 維基百科配圖：前端直接呼叫 MediaWiki API（origin=* 允許跨來源）
type Page = { index?: number; thumbnail?: { source: string; width: number } };
const cache = new Map<string, Promise<string | null>>();

/** 搜尋條目，取第一個有代表圖（非 SVG、寬度足夠）的縮圖 */
function search(wiki: "en" | "zh", query: string, limit: number, size: number, minWidth: number): Promise<string | null> {
  const q = query.trim();
  if (!q) return Promise.resolve(null);
  const url =
    `https://${wiki}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=0&gsrlimit=${limit}` +
    `&gsrsearch=${encodeURIComponent(q)}&prop=pageimages&piprop=thumbnail&pithumbsize=${size}`;
  let p = cache.get(url);
  if (!p) {
    p = fetch(url, { signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { query?: { pages?: Record<string, Page> } }) => {
        const pages = Object.values(d.query?.pages ?? {}).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
        return pages.find(({ thumbnail: t }) => t && !/\.svg/i.test(t.source) && t.width >= minWidth)?.thumbnail?.source ?? null;
      })
      .catch(() => {
        cache.delete(url); // 連線失敗不留快取，下次再試
        return null;
      });
    cache.set(url, p);
  }
  return p;
}

/** 故事配圖：英文維基百科的大圖 */
export const findImage = (query: string) => search("en", query, 6, 1600, 500);
/** 人物肖像：中文維基百科條目代表圖 */
export const findPortrait = (name: string) => search("zh", name, 1, 240, 0);

/** 一次查詢多位人物的中文維基百科代表圖（以條目名稱精確比對，比搜尋準確，也只需一次請求） */
export async function findPortraits(names: string[]): Promise<Record<string, string>> {
  const uniq = [...new Set(names.map((n) => n.trim()).filter(Boolean))].slice(0, 50);
  if (!uniq.length) return {};
  const url =
    "https://zh.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=240" +
    `&titles=${encodeURIComponent(uniq.join("|"))}`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
    if (!r.ok) return {};
    const d: {
      query?: {
        normalized?: { from: string; to: string }[];
        redirects?: { from: string; to: string }[];
        pages?: Record<string, { title: string; thumbnail?: { source: string } }>;
      };
    } = await r.json();
    const byTitle = new Map(Object.values(d.query?.pages ?? {}).map((p) => [p.title, p.thumbnail?.source]));
    const norm = new Map((d.query?.normalized ?? []).map((x) => [x.from, x.to]));
    const redir = new Map((d.query?.redirects ?? []).map((x) => [x.from, x.to]));
    const out: Record<string, string> = {};
    for (const n of uniq) {
      let t = norm.get(n) ?? n;
      t = redir.get(t) ?? t;
      const src = byTitle.get(t);
      if (src && !/\.svg/i.test(src)) out[n] = src;
    }
    return out;
  } catch {
    return {};
  }
}
