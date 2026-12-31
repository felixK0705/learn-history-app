# Timelore

互動式世界歷史學習網站：轉動 3D 地球、點選國家，閱讀重大歷史時間線、美食、宗教與語言，並探索歷史人物關係圖與歷史建築 3D 模型。

## 功能

- **3D 地球**：拖曳旋轉、滾輪／雙指縮放、自動旋轉；國家標籤；隨機探索
- **國家面板**：時間線（可依時代篩選、搜尋）、宗教與語言比例圖、問候語朗讀、傳統美食
- **人物關係圖**：271 位人物、1062 條關係，可依時代與關係類型篩選、搜尋與聚焦
- **建築 3D**：22 座以 Blender 自製的立體模型
- **歷史故事、AI 助理、AI 人物查詢**：使用 Gemini，需在 Vercel 設定環境變數 `GEMINI_API_KEY`（可用 `GEMINI_MODEL` 換模型）
- **三種語言**：繁體中文、英文、日文
- **全站搜尋**：`Ctrl / ⌘ + K`

## 技術

React 19 · TypeScript · Vite · Tailwind CSS 4 · GSAP · globe.gl · React Three Fiber · Lucide icons

## 開發

```bash
npm install
npm run dev
```

```bash
npm run build
```

## 重新產生 3D 模型

模型由 `blender/` 中的 Python 腳本以 Blender（bpy）程式化建模並輸出 GLB 到 `public/models/`。

```bash
python -m venv .venv && .venv/bin/pip install bpy==5.3.0
```

```bash
.venv/bin/python blender/build.py
```

指定模型或輸出預覽圖：

```bash
.venv/bin/python blender/build.py eiffel taj-mahal --preview previews
```

## 資料

人物與建築資料在 `src/data/`，各國歷史與文化在 `public/data/`；英文、日文版放在各自的 `en/`、`ja/` 或 `i18n/`。
