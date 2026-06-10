from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from backend.auth import hash_password
from backend.database import engine, Base, async_session_factory
from backend.logging_config import configure_logging
from backend.middleware import LoggingMiddleware
from backend.models import UserModel
from backend.routers.auth import router as auth_router
from backend.routers.tasks import router as tasks_router
from backend.exceptions import register_exception_handlers


@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed one demo user if none exists
    async with async_session_factory() as session:
        result = await session.execute(select(UserModel).limit(1))
        if result.scalar_one_or_none() is None:
            demo = UserModel(
                username="demo",
                email="demo@example.com",
                password_hash=hash_password("demo123"),
            )
            session.add(demo)
            await session.commit()

    yield


app = FastAPI(title="Task Management API", version="0.1.0", lifespan=lifespan)

# Logging first (will become inner)
app.add_middleware(LoggingMiddleware)

# CORS must be added LAST so it is the outermost middleware.
# This ensures preflight OPTIONS requests are handled before any other middleware,
# routers, or exception handlers can turn them into 405 or strip headers.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(tasks_router)
register_exception_handlers(app)


@app.get("/health")
async def health_check():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True, log_config=None)
