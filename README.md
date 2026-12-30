# TaskFlow Pro — Telegram Mini App (React + Vite + Aiogram 3)

## Сохтори лоиҳа
- `src/` — Коди пурраи React + Vite Telegram Mini App (тақвими вазифаҳо, Pomodoro таймер, Telegram SDK + Haptic Feedback)
- `public/` — Файлҳои статикӣ ва `manifest.json`
- `bot/` — Backend / Telegram Bot бо Python (`aiogram 3`) барои кушодани Mini App ва қабули маълумот
- `netlify.toml` — Танзимоти омода барои Netlify

## 1. Насб ва санҷиши Frontend (React + Vite)
```bash
npm install
npm run dev
```
Барои сохтани версияи ниҳоӣ:
```bash
npm run build
```

## 2. Гузоштан ба GitHub ва Netlify
1. Лоиҳаро ба репозиторияи нави GitHub бор кунед.
2. Ба Netlify ворид шуда, **Add new site -> Import an existing project** -ро интихоб кунед.
3. Build command: `npm run build`, Publish directory: `dist`.
4. Пас аз нашр, пайванди `https://...netlify.app` -ро нусхабардорӣ кунед.

## 3. Пайваст кардан ба Telegram Bot
1. Дар папкаи `bot/` файли `.env.example` -ро ба `.env` нусхабардорӣ кунед.
2. `BOT_TOKEN` (аз @BotFather) ва `WEBAPP_URL` (пайванди HTTPS-и Netlify) -ро ворид кунед.
3. Китобхонаҳоро насб карда, ботро фаъол созед:
```bash
cd bot
pip install -r requirements.txt
python bot.py
```
# TaskFlow_Pro_Telegram
