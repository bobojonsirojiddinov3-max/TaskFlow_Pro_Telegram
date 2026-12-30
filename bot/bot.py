import asyncio
import json
import logging
import os
from aiogram import Bot, Dispatcher, F, types
from aiogram.filters import CommandStart
from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup, WebAppInfo
from dotenv import load_dotenv

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
WEBAPP_URL = os.getenv("WEBAPP_URL", "").strip()

if not BOT_TOKEN:
    raise RuntimeError("BOT_TOKEN дар файли .env муайян нашудааст!")

if not WEBAPP_URL.startswith("https://"):
    raise RuntimeError("WEBAPP_URL бояд ҳатман бо https:// оғоз шавад!")

logging.basicConfig(level=logging.INFO)
bot = Bot(token=BOT_TOKEN)
dp = Dispatcher()


@dp.message(CommandStart())
async def cmd_start(message: types.Message):
    keyboard = InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(
                    text="🚀 Кушодани TaskFlow Pro",
                    web_app=WebAppInfo(url=WEBAPP_URL),
                )
            ]
        ]
    )
    await message.answer(
        f"Салом, {message.from_user.first_name}!\n"
        "Барои идоракунии вазифаҳо ва таймери тамаркуз, барномаро кушоед:",
        reply_markup=keyboard,
    )


@dp.message(F.web_app_data)
async def handle_webapp_data(message: types.Message):
    try:
        data = json.loads(message.web_app_data.data)
        total = data.get("total", 0)
        completed = data.get("completed", 0)
        pending = data.get("pending", 0)
        await message.answer(
            f"📊 Ҳисобот қабул шуд:\n"
            f"• Ҳамагӣ вазифаҳо: {total}\n"
            f"• Иҷрошуда: {completed}\n"
            f"• Боқимонда: {pending}"
        )
    except Exception as exc:
        logging.error("Хатогӣ ҳангоми коркарди web_app_data: %s", exc)
        await message.answer("Маълумот аз Mini App қабул шуд.")


async def main():
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
