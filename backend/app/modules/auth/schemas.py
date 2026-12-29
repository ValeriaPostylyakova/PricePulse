from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class BaseUser(BaseModel):
    id: UUID
    email: EmailStr


class RegisterRequest(BaseModel):
    email: EmailStr = Field()
    password: str = Field(min_length=8, max_length=64)


class TokenResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    telegram_chat_id: int | None = None


class TelegramLinkResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    url: str
    expires_in: int


class TelegramStatusResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    is_linked: bool
    chat_id: int | None
