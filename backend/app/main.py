from contextlib import asynccontextmanager

from app.api.v1.endpoints.auth import router as auth_router
from app.core.config import settings
from app.core.exceptions import ApplicationError
from app.infrastructure.redis import redis_async_client
from fastapi import (
    APIRouter,
    FastAPI,
    Request,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

rabbitmq_assets = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    await redis_async_client.ping()

    yield
    await redis_async_client.close()


app = FastAPI(
    title="PricePulse API",
    description=(""),
    version="1.0.0",
    lifespan=lifespan,
    debug=settings.DEBUG,
    openapi_tags=[
        {"name": "Health", "description": "Проверка доступности HTTP-приложения."},
    ],
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)


api_v1_router = APIRouter(prefix="/api/v1")

app.include_router(api_v1_router)
api_v1_router.include_router(auth_router, prefix="/auth", tags=["auth"])


@app.get(
    "/health",
    tags=["Health"],
    summary="Проверка работоспособности",
    description="Liveness-проверка HTTP-приложения; не проверяет доступность внешних зависимостей.",
)
async def healthcheck():
    return {"status": "ok"}


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(ApplicationError)
async def application_error_handler(request: Request, exc: ApplicationError):
    return JSONResponse(
        status_code=exc.status_code, content={"detail": exc.detail}, headers=exc.headers
    )
