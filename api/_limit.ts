// AI 端點的使用限制：擋掉別的網站與大量呼叫，避免 Gemini 額度被外人用光。
// 次數記在執行個體的記憶體裡：同一端點開了多個執行個體，或重新啟動時，會各自重新計算，
// 所以這是第一道防線；真正的總量上限仍要在 Google 主控台設定每日配額。
import type { IncomingMessage } from "node:http";

/** 同一個 IP 每分鐘、每天的次數，以及單一執行個體每天的總次數 */
export const LIMITS = { perMinute: 10, perDay: 100, totalPerDay: 1000 };
/** 請求內容上限（位元組）；前端只送最近 20 則訊息，正常使用不會超過 */
export const MAX_BODY_BYTES = 256 * 1024;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
type Usage = { minuteStart: number; minute: number; dayStart: number; day: number };
const usage = new Map<string, Usage>();
const total = { start: 0, count: 0 };

/** x-real-ip 由 Vercel 寫入，使用者無法偽造。IPv6 以 /64 為單位，換尾碼也算同一人 */
function clientKey(req: IncomingMessage): string {
  const raw = req.headers["x-real-ip"];
  const ip = (Array.isArray(raw) ? raw[0] : raw)?.trim() || req.socket?.remoteAddress || "unknown";
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail = ""] = ip.split("::");
  const h = head ? head.split(":") : [];
  const t = tail ? tail.split(":") : [];
  const full = ip.includes("::") ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t] : h;
  return full.slice(0, 4).map((x) => parseInt(x, 16).toString(16)).join(":");
}

/** 記一次使用；超過上限時回傳還要等幾秒，沒超過回傳 0 */
export function takeUsage(req: IncomingMessage, now = Date.now()): number {
  if (now - total.start >= DAY) {
    total.start = now;
    total.count = 0;
  }
  if (total.count >= LIMITS.totalPerDay) return Math.ceil((total.start + DAY - now) / 1000);

  const key = clientKey(req);
  let u = usage.get(key);
  if (!u || now - u.dayStart >= DAY) {
    // 清掉過期紀錄；同一天內的筆數不會超過 totalPerDay 的兩倍，記憶體不會無限增加
    for (const [k, v] of usage) if (now - v.dayStart >= DAY) usage.delete(k);
    u = { minuteStart: now, minute: 0, dayStart: now, day: 0 };
    usage.set(key, u);
  }
  if (now - u.minuteStart >= MINUTE) {
    u.minuteStart = now;
    u.minute = 0;
  }
  if (u.day >= LIMITS.perDay) return Math.ceil((u.dayStart + DAY - now) / 1000);
  if (u.minute >= LIMITS.perMinute) return Math.ceil((u.minuteStart + MINUTE - now) / 1000);
  u.minute++;
  u.day++;
  total.count++;
  return 0;
}

/** 瀏覽器送 POST 一定會帶 Origin；必須和網站自己的網址相同 */
export function isSameOrigin(req: IncomingMessage): boolean {
  try {
    return new URL(req.headers.origin ?? "").host === req.headers.host;
  } catch {
    return false;
  }
}
