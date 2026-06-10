import logging
from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


class AppError(Exception):
    def __init__(
        self,
        status_code: int,
        code: str,
        message: str,
        details: dict | None = None,
        headers: dict | None = None,
    ):
        self.status_code = status_code
        self.code = code
        self.message = message
        self.details = details or {}
        self.headers = headers or {}
        super().__init__(self.message)


class UserNotFoundException(AppError):
    def __init__(self, user_id: int | None = None):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            code="USER_NOT_FOUND",
            message="User not found",
            details={"user_id": user_id} if user_id is not None else {},
        )


class TaskNotFoundException(AppError):
    def __init__(self, task_id: int):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            code="TASK_NOT_FOUND",
            message="Task not found",
            details={"task_id": task_id},
        )


class UnauthorizedAccessException(AppError):
    def __init__(self, message: str = "Not authorized to access this resource"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            code="UNAUTHORIZED_ACCESS",
            message=message,
        )


class AuthenticationError(AppError):
    def __init__(self, message: str = "Could not validate credentials"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="AUTHENTICATION_ERROR",
            message=message,
            headers={"WWW-Authenticate": "Bearer"},
        )


class InvalidCredentialsError(AppError):
    def __init__(self, message: str = "Incorrect username or password"):
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            code="INVALID_CREDENTIALS",
            message=message,
        )


def error_payload(code: str, message: str, details: Any = None) -> dict[str, Any]:
    return {"error": {"code": code, "message": message, "details": details}}


async def app_error_handler(request: Request, exc: AppError):
    logger = logging.getLogger(__name__)
    logger.error(
        "app_error",
        extra={
            "code": exc.code,
            "path": str(request.url.path),
            "status_code": exc.status_code,
        },
    )
    return JSONResponse(
        status_code=exc.status_code,
        content=error_payload(exc.code, exc.message, exc.details or None),
        headers=exc.headers or None,
    )


async def http_exception_handler(request: Request, exc: HTTPException):
    logger = logging.getLogger(__name__)
    logger.warning(
        "http_exception",
        extra={"status_code": exc.status_code, "path": str(request.url.path)},
    )
    detail = exc.detail if isinstance(exc.detail, str) else str(exc.detail)
    return JSONResponse(
        status_code=exc.status_code,
        content=error_payload(f"HTTP_{exc.status_code}", detail),
        headers=getattr(exc, "headers", None),
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger = logging.getLogger(__name__)
    logger.warning("validation_error", extra={"path": str(request.url.path)})
    return JSONResponse(
        status_code=422,
        content=error_payload("VALIDATION_ERROR", "Invalid input", exc.errors()),
    )


async def unhandled_exception_handler(request: Request, exc: Exception):
    logger = logging.getLogger(__name__)
    logger.exception("unhandled_exception", extra={"path": str(request.url.path)})
    return JSONResponse(
        status_code=500,
        content=error_payload("INTERNAL_SERVER_ERROR", "Internal server error"),
    )


def register_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, app_error_handler)
    app.add_exception_handler(HTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(Exception, unhandled_exception_handler)
