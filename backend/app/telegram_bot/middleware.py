from collections.abc import Awaitable, Callable
from typing import Any

from aiogram import BaseMiddleware
from aiogram.types import TelegramObject
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import async_sessionmaker


class DependenciesMiddleware(BaseMiddleware):
    def __init__(self, session_pool: async_sessionmaker, redis: Redis):
        self.session_pool = session_pool
        self.redis = redis

    async def __call__(
        self,
        handler: Callable[[TelegramObject, dict[str, Any]], Awaitable[Any]],
        event: TelegramObject,
        data: dict[str, Any],
    ):
        data["redis"] = self.redis

        async with self.session_pool() as session:
            data["session"] = session
            return await handler(event, data)
