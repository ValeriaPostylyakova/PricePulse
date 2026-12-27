import re
from uuid import UUID

from aiogram import Router
from aiogram.filters import CommandObject, CommandStart
from aiogram.types import Message
from app.modules.auth.repository import AuthRepository
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

router = Router()

TOKEN_PATTERN = re.compile(r"^[A-Za-z0-9_-]{16,128}$")


@router.message(CommandStart(deep_link=True))
async def cmd_start_deep_link(
    message: Message,
    command: CommandObject,
    redis: Redis,
    session: AsyncSession,
) -> None:
    if message.from_user is None:
        return

    token = command.args or ""
    if not TOKEN_PATTERN.match(token):
        await message.answer("Некорректная ссылка для привязки.")
        return

    raw_user_id = await redis.getdel(f"auth:user:tg:link:{token}")
    if not raw_user_id:
        await message.answer(
            "Ссылка устарела или уже использована. Запроси новую на сайте."
        )
        return

    user_id = UUID(str(raw_user_id))
    chat_id = message.from_user.id

    auth_repository = AuthRepository(session)
    existing = await auth_repository.get_user_telegram_chat_id(chat_id=chat_id)

    if existing and existing.id != user_id:
        await message.answer(
            "Этот Telegram уже привязан к другому аккаунту. Сначала отвяжи его там."
        )
        return

    await auth_repository.update_telegram_chat_id(chat_id=chat_id, user_id=user_id)
    await session.commit()

    await message.answer("Telegram успешно привязан! Сюда будут приходить уведомления.")
