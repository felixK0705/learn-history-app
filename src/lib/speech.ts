// 以瀏覽器內建語音朗讀問候語
const langCodes: [RegExp, string][] = [
  // 名稱含有其他語言用字的要排在前面（泰米爾、加泰隆尼亞 ≠ 泰語）
  [/[坦泰]米爾/, "ta-IN"],
  [/泰盧固/, "te-IN"],
  [/加泰隆尼亞/, "ca-ES"],
  [/庫德/, "ku-TR"],
  [/白俄羅斯/, "be-BY"],
  [/(?<!南非)荷蘭語/, "nl-NL"],
  [/台語|臺語|閩南/, "nan-TW"],
  [/客家/, "hak-TW"],
  [/粵/, "zh-HK"],
  [/華語|中文|漢語|普通話|國語/, "zh-TW"],
  [/日/, "ja-JP"],
  [/韓/, "ko-KR"],
  [/印地/, "hi-IN"],
  [/泰語/, "th-TH"],
  [/越南/, "vi-VN"],
  [/高棉/, "km-KH"],
  [/印尼/, "id-ID"],
  [/土耳其/, "tr-TR"],
  [/波斯/, "fa-IR"],
  [/阿拉伯/, "ar-SA"],
  [/蒙古/, "mn-MN"],
  [/英/, "en-GB"],
  [/法語/, "fr-FR"],
  [/(?<![信門])德語/, "de-DE"],
  [/義大利/, "it-IT"],
  [/希臘/, "el-GR"],
  [/西班牙/, "es-ES"],
  [/俄/, "ru-RU"],
  [/葡萄牙/, "pt-BR"],
  [/阿姆哈拉/, "am-ET"],
  [/南非荷蘭|阿非利卡/, "af-ZA"],
  [/祖魯/, "zu-ZA"],
  [/孟加拉/, "bn-IN"],
];

export function langCodeFor(name: string): string | null {
  for (const [re, code] of langCodes) if (re.test(name)) return code;
  return null;
}

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, lang: string) {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.9;
  // 先找地區也相同的語音（例如粵語 zh-HK），沒有才用同語言的
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((v) => v.lang.replace("_", "-") === lang) ?? voices.find((v) => v.lang.split(/[-_]/)[0] === lang.split("-")[0]);
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}
