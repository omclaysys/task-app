import logging
from datetime import datetime, timezone

from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database import get_db
from backend.exceptions import (
    TaskNotFoundException,
)
from backend.models import UserModel, TaskModel
from backend.schemas import (
    UserPublic,
    UserRegister,
    TaskCreate,
    TaskUpdate,
    TaskPublic,
    TaskListParams,
)

logger = logging.getLogger(__name__)


class UserService:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, data: UserRegister) -> UserPublic:
        from backend.auth import hash_password

        user = UserModel(
            username=data.username,
            email=str(data.email),
            password_hash=hash_password(data.password),
        )
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)
        logger.info(
            "user_created", extra={"user_id": user.id, "username": user.username}
        )
        return UserPublic.model_validate(user)

    async def get_by_username(self, username: str) -> UserModel | None:
        result = await self.session.execute(
            select(UserModel).where(UserModel.username == username)
        )
        return result.scalar_one_or_none()


class TaskService:
    def __init__(self, session: AsyncSession, current_user: UserPublic):
        self.session = session
        self.current_user = current_user

    async def create(self, data: TaskCreate) -> TaskPublic:
        task = TaskModel(
            title=data.title,
            description=data.description,
            status="Pending",
            owner_id=self.current_user.id,
        )
        self.session.add(task)
        await self.session.commit()
        await self.session.refresh(task)
        logger.info(
            "task_created", extra={"task_id": task.id, "owner_id": self.current_user.id}
        )
        return TaskPublic.model_validate(task)

    async def list(self, params: TaskListParams) -> list[TaskPublic]:
        stmt = select(TaskModel).where(TaskModel.owner_id == self.current_user.id)

        if params.status:
            stmt = stmt.where(TaskModel.status == params.status)

        order = (
            TaskModel.created_at.desc()
            if params.sort == "desc"
            else TaskModel.created_at.asc()
        )
        stmt = stmt.order_by(order).limit(params.limit).offset(params.offset)

        result = await self.session.execute(stmt)
        tasks = result.scalars().all()
        return [TaskPublic.model_validate(t) for t in tasks]

    async def get(self, task_id: int) -> TaskPublic:
        result = await self.session.execute(
            select(TaskModel).where(
                TaskModel.id == task_id, TaskModel.owner_id == self.current_user.id
            )
        )
        task = result.scalar_one_or_none()
        if task is None:
            raise TaskNotFoundException(task_id)
        return TaskPublic.model_validate(task)

    async def update(self, task_id: int, data: TaskUpdate) -> TaskPublic:
        result = await self.session.execute(
            select(TaskModel).where(
                TaskModel.id == task_id, TaskModel.owner_id == self.current_user.id
            )
        )
        task = result.scalar_one_or_none()
        if task is None:
            raise TaskNotFoundException(task_id)

        if data.title is not None:
            task.title = data.title
        if data.description is not None:
            task.description = data.description
        if data.status is not None:
            task.status = data.status

        task.updated_at = datetime.now(timezone.utc)
        await self.session.commit()
        await self.session.refresh(task)
        logger.info(
            "task_updated", extra={"task_id": task.id, "owner_id": self.current_user.id}
        )
        return TaskPublic.model_validate(task)

    async def delete(self, task_id: int) -> None:
        result = await self.session.execute(
            select(TaskModel).where(
                TaskModel.id == task_id, TaskModel.owner_id == self.current_user.id
            )
        )
        task = result.scalar_one_or_none()
        if task is None:
            raise TaskNotFoundException(task_id)

        await self.session.delete(task)
        await self.session.commit()
        logger.info(
            "task_deleted", extra={"task_id": task_id, "owner_id": self.current_user.id}
        )


def get_user_service(db: AsyncSession = Depends(get_db)) -> UserService:
    return UserService(db)
