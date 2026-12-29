// POST /api/chat  { messages: [{ role, content }], context?: string } → { answer }
import { generate, HttpError, postHandler, str, SYSTEM_PROMPT, type GeminiContent } from "./_gemini.js";

/** 一次送給模型的對話總字數上限 */
const MAX_CHARS = 16_000;

export default postHandler(async (body) => {
  const raw = Array.isArray(body.messages) ? body.messages : [];
  const contents: GeminiContent[] = raw
    .slice(-20)
    .map((m) => {
      const msg = (m ?? {}) as { role?: unknown; content?: unknown };
      const text = str(msg.content, 4000);
      return { role: msg.role === "assistant" || msg.role === "model" ? "model" : "user", parts: [{ text }] } as GeminiContent;
    })
    .filter((c) => c.parts[0].text);
  // 對話太長時從最舊的訊息開始捨棄（最新一則一定保留）
  let chars = contents.reduce((n, c) => n + c.parts[0].text.length, 0);
  while (contents.length > 1 && chars > MAX_CHARS) chars -= contents.shift()!.parts[0].text.length;
  // Gemini 要求對話從 user 開始
  while (contents.length && contents[0].role !== "user") contents.shift();
  if (!contents.length || contents[contents.length - 1].role !== "user") throw new HttpError(400, "請輸入問題");

  const context = str(body.context, 1500);
  const system = context ? `${SYSTEM_PROMPT}\n\n目前情境（使用者在網站上的位置）：${context}。若問題與此情境相關，請結合它回答。` : SYSTEM_PROMPT;
  const answer = await generate({ system, contents, lang: body.lang });
  return { answer };
});
