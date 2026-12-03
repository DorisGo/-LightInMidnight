# 🌙 Light In Midnight

> A quiet place to leave traces of life.
>
> 通过记录感知自己的存在

Light In Midnight 记录你与书、电影、音乐、地点和日常的每一次相遇，
再用日历、相册和星图，让你在回望时看见自己。

---

## Screenshots

当前上线版本的手机尺寸截图，使用项目自带的示例记录展示。

<table>
<tr>
<td align="center">
<img src="docs/screenshots/home.png" alt="Light In Midnight · 钟盘首页" width="260"/><br/>
钟盘首页
</td>
<td align="center">
<img src="docs/screenshots/add-trace.png" alt="Light In Midnight · 快速记录与图片上传" width="260"/><br/>
快速记录与图片上传
</td>
<td align="center">
<img src="docs/screenshots/calendar.png" alt="Light In Midnight · 月历回看" width="260"/><br/>
月历回看
</td>
</tr>
<tr>
<td align="center">
<img src="docs/screenshots/week.png" alt="Light In Midnight · 周相册" width="260"/><br/>
周相册
</td>
<td align="center">
<img src="docs/screenshots/year.png" alt="Light In Midnight · 年度星图" width="260"/><br/>
年度星图
</td>
<td align="center">
<img src="docs/screenshots/settings.png" alt="Light In Midnight · 外观设置" width="260"/><br/>
外观设置
</td>
</tr>
<tr>
<td align="center">
<a href="docs/screenshots/annual-collection.png"><img src="docs/screenshots/annual-collection.png" alt="Light In Midnight · 年度收藏封面网格" width="260"/></a><br/>
年度收藏
</td>
<td align="center">
<a href="docs/screenshots/annual-poster.png"><img src="docs/screenshots/annual-poster.png" alt="Light In Midnight · 年度书单导出海报，含总数与完成月份" width="260"/></a><br/>
年度海报导出
</td>
</tr>
</table>

---

## Features

### ✨ Traces, not entries
Every record is a **trace** — one encounter between you and the world.
Some last a moment: a film, an album, an evening walk.
Some last a while: a book, a series. Those are kept as a span, from the day it began to the day it ended — still with it, finished, or simply set aside.

### 🔍 Covers, found for you
Type a title and Light In Midnight looks it up across books, films, series and music at once, bringing back the cover, author or director, and year. Nothing found? It stays a trace in your own words.

### 🗓 Four ways to look back

| View | 像什么 |
|------|--------|
| **Calendar** | 一个月的日历。当天遇见的封面落在格子里；书是一条细线，选中后展开成带书名的色带 |
| **Week** | 一本相册。日期安静地靠在左边，封面像书架上的书一样排在右边 |
| **Month** | 按日期排列的列表 |
| **Year** | 一张星图。一年是一个圆，瞬间是星星，读过的书是内圈的弧线，同一个月的星星连成星座 |

### 📚 Annual collections & posters

Open **Home → 年度收藏** to browse an entire year's books, films/series, and music.
All categories use a minimal cover grid: portrait covers for books and films, square covers for music. Pages and exported posters contain factual record information only, with no quotes or decorative slogans.


- Choose a year and hide individual works before exporting; the preview and downloaded PNG are identical.
- Open **视图** in the top-right corner to adjust cover size, or use **一屏显示** to fit the complete category into the viewport for screenshots. The overview shows completion months under book covers. View size does not change the fixed four-column PNG layout.
- Books and lasting film/series records count in their **completion year**; ongoing/paused records are excluded. Single-day legacy records count on their encounter date. Music counts on its encounter date.
- Repeated encounters with the same catalog ID merge into one work. Manual records merge by normalized title and subtitle; different catalog editions remain separate.
- PNGs include totals. Book captions use lowercase completion-month abbreviations (jan–dec) in place of item numbers; film and music captions show titles without sequence numbers. Collections above 48 works split into numbered pages, preserving every selected work. Uploaded images work offline; missing/unavailable covers become title cards.
- NeoDB covers are loaded through a bounded, image-only `/api/cover` endpoint so they can be embedded in PNGs. Vercel deploys the endpoint; Vite dev/preview use the same handler. Static-only hosts need an equivalent endpoint for remote-cover exports.

Design previews are in [`docs/mockups`](docs/mockups), using example data only.

### Language

Open **Settings → 语言** to switch between **中文** and **English**. The preference is saved on this device. Interface text, dates and poster labels follow the selected language; record titles, notes and catalog metadata retain their original text.

### 🕯 Paper & Night
Three palettes — **Candle** (default), **Indigo** and **Amber** — each in two moods:
**Paper** for the day, **Night** for the dark.
In Paper, the year can glow like a night sky or be printed like an old ink star atlas.

### 🎨 Shape Preferences
Choose how each kind of trace appears on the canvas.

### 🖼 Your own images, even offline
Add an image from your device when a cover is missing or the network is unavailable. Uploaded images are stored locally in IndexedDB and remain available after reopening the app.

### 💾 Yours, on your device
Trace details are saved in your browser (LocalStorage), and uploaded images in IndexedDB. The PWA caches the app for offline use after an initial online visit. No account, no feed, no followers.

---

## Philosophy

Your traces are not achievements.

They are simply moments that became part of your life.

## Why Light In Midnight?

Most apps encourage us to quantify life.

Reading streaks.

Movie counts.

Daily check-ins.

Light In Midnight chooses another way.

It isn't about productivity.

It is about quietly leaving traces of the books, movies, music, places, and moments that became part of our lives.

Because recording makes us feel our existence.

---

## Getting Started

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

Two design playgrounds live alongside the app:

- `/lab` — compare Paper and Night across every palette
- `/lab/add` — try the new input-first way of leaving a trace

---

## Offline image checks

The browser tests cover choosing a photo before entering a title, offline saving and reopening, replacing an image, and recovering from a storage failure.

With Google Chrome installed, prepare the WebKit test browser and run:

```bash
npx playwright install webkit
npm run test:offline
```

WebKit checks complement device testing; they do not replace testing the iOS photo picker on a physical device. Photos stored only in iCloud must first be downloaded to the device before they can be selected offline.

---

## Demo data

Open `/annual?demo=1` or use **Settings → 示例数据 → 进入演示模式**. This creates a separate example collection with 24 catalog works and 28 encounters, including completed, ongoing and paused books, past-year records, and a repeat film viewing. Dates vary when regenerated; catalog titles and covers stay matched.

The top banner exits demo mode. Edits and deletions in demo mode use a separate storage key and do not modify personal records. Settings also provides **重新生成日期**. Demo mode survives reloads within the same tab.

## Annual collection checks

```bash
npm run test:annual
```

This runs date/deduplication and cover-endpoint unit checks, builds the app, and tests annual browsing, selection, local image export while offline, multi-page PNG downloads, and narrow layouts in Chromium and WebKit. Run `npx playwright test` after building to include the existing offline image regression checks.

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 19 + Vite |
| Routing | React Router |
| State | Context API |
| Styling | Plain CSS with theme tokens |
| Data | LocalStorage (records) + IndexedDB (uploaded images) |
| Offline | PWA / Service Worker |
| Catalog & covers | [NeoDB](https://neodb.social) public API |

---

## Project Structure

```
src
├── components
│   ├── add          # input-first quick add sheet
│   ├── canvas       # trace symbols on the home canvas
│   ├── home         # home page, add flow, trace preview
│   ├── settings     # appearance and shape preferences
│   ├── timeline     # calendar, week album, year star map
│   └── trace        # trace form, cover search, thumbnails
├── context          # traces, appearance, shape preferences
├── lab              # design playgrounds (/lab, /lab/add)
├── lib              # calendar, star map, catalog, placement
├── models           # trace and appearance data models
└── pages
docs                 # product vision and philosophy
```

---

## Future

- A home canvas that grows with every trace
- Month as a wall of covers
- Cloud sync
- Full data backup and restore
- Search

---

Book, film and music data courtesy of [NeoDB](https://neodb.social).
