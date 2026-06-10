from fastapi import APIRouter, Depends, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from backend.auth import get_current_user
from backend.database import get_db
from backend.schemas import (
    TaskCreate,
    TaskUpdate,
    TaskPublic,
    TaskListParams,
    UserPublic,
)
from backend.services import TaskService

router = APIRouter(prefix="/tasks", tags=["tasks"])


def get_task_service(
    current_user: UserPublic = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> TaskService:
    return TaskService(db, current_user)


@router.post("", status_code=status.HTTP_201_CREATED, response_model=TaskPublic)
async def create_task(
    data: TaskCreate,
    service: TaskService = Depends(get_task_service),
):
    return await service.create(data)


@router.get("", response_model=list[TaskPublic])
async def list_tasks(
    status: str | None = Query(
        default=None, pattern="^(Pending|In Progress|Completed)$"
    ),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    sort: str = Query(default="desc", pattern="^(asc|desc)$"),
    service: TaskService = Depends(get_task_service),
):
    params = TaskListParams(status=status, limit=limit, offset=offset, sort=sort)
    return await service.list(params)


@router.get("/{task_id}", response_model=TaskPublic)
async def get_task(
    task_id: int,
    service: TaskService = Depends(get_task_service),
):
    return await service.get(task_id)


@router.put("/{task_id}", response_model=TaskPublic)
async def update_task(
    task_id: int,
    data: TaskUpdate,
    service: TaskService = Depends(get_task_service),
):
    return await service.update(task_id, data)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: int,
    service: TaskService = Depends(get_task_service),
):
    await service.delete(task_id)
