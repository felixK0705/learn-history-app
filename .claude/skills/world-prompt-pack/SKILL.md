---
name: world-prompt-pack
description: 做「會自己運作的 3D 世界」：俯視的城市、機場、港口、工廠、園區等營運場景，車輛和人員自動循環，旁邊有即時儀表板，成品是單一 HTML（Three.js）。使用者說想做營運儀表板、會動的城市或場館、策略遊戲感的 3D 場景、單一 HTML 的 3D 世界，或提到 World Prompt Pack、Gateflow 這類世界名稱時使用。要第一人稱走進去逛、或只做單一物件時不要用這個，改用 3d-diorama-prompts。
---

# World Prompt Pack：會動的 3D 營運世界

把一個地點做成俯視的「活的世界」：東西自己動、點了鏡頭會跟、旁邊有儀表板。做法來自 World Prompt Pack（@sanjai.builds），每個世界都是同樣 5 段的一段 prompt，成品是一個 HTML 檔。

回覆用繁體中文、臺灣用語。

## 語言規則
- **輸出 prompt 給使用者時，prompt 本身也要是繁體中文**：把英文原文（現成世界或填好的模板）完整翻成繁體中文、臺灣用語再輸出，不要給英文版，也不要中英並列。
- 翻譯要完整對應原文，不能省略或濃縮任何物件、步驟、面板項目。
- 保留不翻的部分：5 個段落標籤（WORLD、LIFE、INTERACTION、DASHBOARD、EXTRAS）、世界名稱（如 Gateflow）、色碼、Three.js、CDN、KPI 等技術名詞。
- 關鍵句不能譯丟：「所有東西互相讓路，絕不重疊」。
- 直接建檔（不輸出 prompt）時，內部依英文原文執行即可。

## 5 段結構

| 段落 | 內容 |
|---|---|
| WORLD | 有什麼：地標、建築、車輛，全部用程式碼生成，加一個強調色 |
| LIFE | 什麼會自己動、無限循環。關鍵句：everything gives way, nothing overlaps |
| INTERACTION | 平移、旋轉、縮放；點任何物件，鏡頭滑過去並跟隨 |
| DASHBOARD | 毛玻璃面板：頂列、3 張 KPI 卡、追蹤器、即時資料表，資料要像真的 |
| EXTRAS | 季節、天氣、日夜 |

## 步驟

### 1. 決定用現成的還是自訂
- 主題符合下面 17 個現成世界之一：讀 `references/worlds.md`，取出那一段 prompt，整段照用，不要改寫。
- 其他主題：用下方「空白模板」填空。

現成世界：01 Gateflow 機場、02 Orbitline 太空港、03 Berthwise 貨櫃港、04 Boundary 板球場、05 Dabba 外送城市、06 Railgrid 捷運、07 Gridleaf 風光電場、08 Coreline AI 資料中心、09 Leafline 茶園、10 Pulseway 醫院、11 Apex 賽車場、12 Redline 火星基地、13 Summit 滑雪場、14 Parkline 主題樂園、15 Fieldmind 智慧農場、16 Siren 緊急應變城市、17 Voltline 電動車工廠。

### 2. 自訂世界時怎麼填空
只有主題是必填。其餘空格使用者沒說，就靠真實世界的知識自己補，不要逐項發問；主題太模糊（例如「做一個城市」）才問一次，問清楚是什麼城市、在運作什麼。

填的時候：
- 模板的固定文字一字不改，只替換 `{{ }}`。
- 地標和車輛寫成具體名詞並帶特徵（看 `references/worlds.md` 的寫法，例如「catering trucks whose box lifts to the door」），不要只寫「buildings, cars」。
- LIFE 的主循環要一步一步寫出來，這是世界看起來「活著」的來源。
- 追蹤器的 6 個步驟要對應主循環。
- 資料單位用該行業真的在用的（噸、TEU、kW、分鐘）。
- 不要出現真實品牌、真人姓名；用虛構名稱。

### 3. 執行
- 在 Claude Code 裡：直接依照這段 prompt 建出單一 HTML 檔，存在目前的專案資料夾，並告訴使用者檔名。使用者只說「給我 prompt」時，就只輸出繁體中文版的 prompt（放在一個 code block，見「語言規則」），不要建檔。
- 建完後自己在瀏覽器開啟檢查一次：畫面有東西、物件在動、點選後鏡頭會跟、面板有資料、主控台沒有錯誤。有問題先修再回報。

### 4. 收尾時提供的追問
成品交出後，附上這 4 句可以直接貼的追問，翻成繁體中文再給使用者（下方是原文）。使用者提到對應問題時直接照做：

```
Add a cinematic mode where the camera slowly glides between the most interesting areas.
```
```
Some vehicles still overlap at junctions. Fix the give-way logic so they queue instead.
```
```
Add a sandstorm weather mode with orange haze, low visibility and blowing particles.
```
```
Make it run smoothly on a mid-range phone. Use instancing and cut draw calls.
```

第 3 句的天氣可以換成適合該世界的模式。

## 空白模板

```
Build a single-file interactive web app (HTML, CSS and JS) using Three.js from a CDN: a live 3D {{WHAT IT RUNS}} dashboard called "{{NAME}}" that feels like a strategy game.
WORLD: a low-poly isometric {{PLACE}} built entirely in code, no external models. {{8 to 12 landmarks, buildings and vehicles}}. Clean toy-like clay look, soft shadows, one accent colour ({{HEX}}) on {{BACKGROUND}}.
LIFE: {{the main loop, step by step}}. {{Other things that move}}. Everything gives way so nothing ever overlaps.
INTERACTION: drag to pan, right-drag to rotate, scroll or pinch to zoom. Click any {{OBJECTS}}: the camera glides to it and follows if it moves, a ring and label mark it, and a glass panel shows live stats. An area switcher flies between {{4 TO 5 AREAS}}.
DASHBOARD: frosted glass panels: top bar (logo, search, area switcher, weather menu, live clock, alerts, day/night toggle, user), 3 KPI cards ({{KPI 1}}, {{KPI 2}}, {{KPI 3}}), a right detail panel, a bottom-left {{PROCESS}} tracker ({{6 STEPS}}) and a tabbed table ({{3 TABS}}). Realistic data: {{UNITS}}.
EXTRAS: seasons ({{4 WEATHER MODES}}); animated day/night; works on mobile.
```

## 已知限制
- 一段 prompt 建完整個世界，場景越大越容易出現車輛在路口重疊或功能缺漏，這時用第 4 步的追問修，不要整個重做。
- 成品是風格化的虛構場景，不是真實城市的精確還原。
