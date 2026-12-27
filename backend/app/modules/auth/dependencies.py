from typing import TYPE_CHECKING, Annotated

from app.core.security import (
    decode_access_token,
    oauth2_scheme,
    unauthorized,
)
from app.infrastructure.database import get_async_session
from app.infrastructure.redis import get_async_redis_client
from app.modules.auth.models import User
from app.modules.auth.repository import AuthRepository
from app.modules.auth.service import AuthService
from fastapi import Depends
from jwt.exceptions import InvalidTokenError
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession


async def get_auth_repository(
    db: Annotated[AsyncSession, Depends(get_async_session)],
) -> AuthRepository:
    return AuthRepository(db)


def get_auth_service(
    repository: AuthRepository = Depends(get_auth_repository),
    redis_client: Redis = Depends(get_async_redis_client),
) -> AuthService:
    return AuthService(repository, redis_client)


async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    auth_repo: Annotated[AuthRepository, Depends(get_auth_repository)],
) -> User:
    try:
        payload = decode_access_token(token)
        user_id = payload["sub"]
    except (InvalidTokenError, KeyError, TypeError):
        raise unauthorized()

    user = await auth_repo.get_user_by_id(user_id)

    if user is None:
        raise unauthorized()

    return user


if TYPE_CHECKING:
    from modules.auth.models import User

CurrentUser = Annotated[
    "User",
    Depends(get_current_user),
]
