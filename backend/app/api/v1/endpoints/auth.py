from app.api.openapi_docs import (
    DELETE_REFRESH_COOKIE_HEADER,
    EXAMPLE_ACCESS_TOKEN,
    EXAMPLE_USER_RESPONSE,
    SET_REFRESH_COOKIE_HEADER,
    WWW_AUTHENTICATE_HEADER,
    detail_error,
    ok_examples,
)
from app.core.exceptions import ApplicationError
from app.core.security import delete_refresh_token, set_refresh_cookie
from app.modules.auth.dependencies import CurrentUser, get_auth_service
from app.modules.auth.schemas import (
    RegisterRequest,
    TelegramLinkResponse,
    TelegramStatusResponse,
    TokenResponse,
    UserResponse,
)
from app.modules.auth.service import AuthService
from fastapi import APIRouter, Cookie, Depends, Response, status
from fastapi.security import OAuth2PasswordRequestForm

router = APIRouter()


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Регистрация нового пользователя",
    description=(
        "Создаёт учётную запись и автоматически выполняет вход.\n\n"
        "Access-токен возвращается в теле ответа, refresh-токен — в HttpOnly-cookie `refresh_token`."
    ),
    responses={
        201: ok_examples(
            "Пользователь создан.",
            {"created": ("Успешная регистрация", EXAMPLE_USER_RESPONSE)},
            headers=SET_REFRESH_COOKIE_HEADER,
        ),
        409: detail_error(
            "Пользователь с таким email уже существует.",
            {
                "email_exists": (
                    "Email уже занят",
                    "Пользователь с таким email уже существует",
                )
            },
            headers=WWW_AUTHENTICATE_HEADER,
        ),
    },
)
async def register(
    response: Response,
    form_data: RegisterRequest,
    auth_service: AuthService = Depends(get_auth_service),
):
    created_user, access_token, refresh_token = await auth_service.register_user(
        form_data
    )
    set_refresh_cookie(response, refresh_token)
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


@router.post(
    "/login",
    status_code=status.HTTP_200_OK,
    response_model=TokenResponse,
    summary="Вход по email и паролю",
    description=(
        "Аутентифицирует пользователя и создаёт новую сессию.\n\n"
        "Ответ унифицирован: по сообщению об ошибке нельзя определить существование email в системе."
    ),
    responses={
        200: ok_examples(
            "Вход выполнен успешно.",
            {"ok": ("Успешный вход", EXAMPLE_USER_RESPONSE)},
            headers=SET_REFRESH_COOKIE_HEADER,
        ),
        401: detail_error(
            "Неверные учётные данные",
            {
                "bad_credentials": (
                    "Неверный email или пароль",
                    "Неверный email или пароль",
                ),
            },
            headers=WWW_AUTHENTICATE_HEADER,
        ),
    },
)
async def login_for_access_token(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(),
    auth_service: AuthService = Depends(get_auth_service),
):
    user, access_token, refresh_token = await auth_service.authenticate_user(form_data)
    set_refresh_cookie(response, refresh_token)
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


@router.post(
    "/refresh",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
    summary="Обновление пары токенов",
    description=(
        "Выдаёт новый access-токен и ротирует refresh-токен текущей сессии.\n\n"
        "Токен извлекается автоматически из cookie `refresh_token`."
    ),
    responses={
        200: ok_examples(
            "Токены обновлены.",
            {
                "ok": (
                    "Новый access-токен",
                    {"access_token": EXAMPLE_ACCESS_TOKEN, "token_type": "bearer"},
                )
            },
            headers=SET_REFRESH_COOKIE_HEADER,
        ),
        401: detail_error(
            "Refresh-токен отсутствует или недействителен.",
            {
                "no_cookie": ("Cookie не передана", "Refresh token отсутствует"),
                "invalid_token": ("Токен недействителен", "Неверный refresh token"),
            },
        ),
    },
)
async def refresh_token(
    response: Response,
    refresh_token: str = Cookie(
        None, description="Текущий refresh-токен (cookie `refresh_token`)."
    ),
    auth_service: AuthService = Depends(get_auth_service),
):
    if not refresh_token:
        raise ApplicationError(detail="Refresh token отсутствует", status_code=401)
    access_token, new_refresh_token = await auth_service.rotate_refresh_token(
        refresh_token
    )
    set_refresh_cookie(response, new_refresh_token)
    return TokenResponse(access_token=access_token)


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Выход из системы",
    description="Завершает текущую сессию (отзывает refresh-токен) и удаляет авторизационную cookie.",
    responses={
        204: {
            "description": "Сессия завершена, cookie удалена. Операция идемпотентна.",
            "headers": DELETE_REFRESH_COOKIE_HEADER,
        },
    },
)
async def logout(
    response: Response,
    refresh_token: str = Cookie(None, description="Refresh-токен текущей сессии."),
    auth_service: AuthService = Depends(get_auth_service),
) -> None:
    if refresh_token:
        await auth_service.logout(refresh_token)
    delete_refresh_token(response)


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Получение информации о текущем пользователе",
    responses={
        200: ok_examples(
            "Информация о текущем пользователе получена.",
            {"ok": ("Информация о текущем пользователе", EXAMPLE_USER_RESPONSE)},
        ),
    },
)
async def get_me(current_user: CurrentUser):
    return current_user


@router.post(
    "/telegram/connect",
    summary="Создание ссылки для подключения Telegram-аккаунта",
    response_model=TelegramLinkResponse,
)
async def create_telegram_connect_link(
    current_user: CurrentUser, service: AuthService = Depends(get_auth_service)
):
    return await service.create_connect_link(current_user.id)


@router.get("/telegram/status", response_model=TelegramStatusResponse)
async def get_telegram_link_status(
    current_user: CurrentUser,
) -> TelegramStatusResponse:
    is_linked = current_user.telegram_chat_id is not None

    return TelegramStatusResponse(
        is_linked=is_linked,
        chat_id=current_user.telegram_chat_id,
    )


@router.delete("/telegram/disconnect", status_code=status.HTTP_204_NO_CONTENT)
async def disconnect_telegram(
    current_user: CurrentUser,
    auth_service: AuthService = Depends(get_auth_service),
) -> None:
    await auth_service.disconnect_telegram(current_user.id)
