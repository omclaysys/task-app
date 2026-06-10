from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from backend.auth import authenticate_user, create_access_token, get_current_user
from backend.database import get_db
from backend.exceptions import InvalidCredentialsError
from backend.schemas import Token, UserLogin, UserPublic, UserRegister
from backend.services import UserService, get_user_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register", status_code=status.HTTP_201_CREATED, response_model=UserPublic
)
async def register(
    data: UserRegister,
    service: UserService = Depends(get_user_service),
):
    return await service.create(data)


@router.post("/login", response_model=Token)
async def login(data: UserLogin, db: AsyncSession = Depends(get_db)):
    user = await authenticate_user(db, data.username, data.password)
    if not user:
        raise InvalidCredentialsError("Incorrect username or password")
    access_token = create_access_token(user.id, user.username)
    return Token(access_token=access_token)


@router.get("/me", response_model=UserPublic)
async def me(current_user: UserPublic = Depends(get_current_user)):
    return current_user
