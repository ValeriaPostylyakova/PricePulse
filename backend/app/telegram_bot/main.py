# app/bot/main.py
import asyncio
import logging

from aiogram import Bot, Dispatcher
from app.core.config import settings
from app.infrastructure.database import (
    async_session_maker,
)
from app.telegram_bot.handlers.start import router as start_router
from app.telegram_bot.middleware import DependenciesMiddleware
from redis.asyncio import Redis


async def main() -> None:
    logging.basicConfig(level=logging.INFO)

    bot = Bot(token=settings.TELEGRAM_BOT_API_KEY)
    dp = Dispatcher()

    redis = Redis.from_url(settings.REDIS_URL, decode_responses=True)

    dp.message.middleware(DependenciesMiddleware(async_session_maker, redis))

    dp.include_router(start_router)

    try:
        await bot.delete_webhook(drop_pending_updates=True)
        await dp.start_polling(bot)
    finally:
        await redis.aclose()
        await bot.session.close()


if __name__ == "__main__":
    asyncio.run(main())
