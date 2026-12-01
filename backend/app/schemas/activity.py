from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict

ActivityCategory = Literal["auth", "user", "book", "course", "ai_index"]
ActivityStatus = Literal["info", "success", "failed"]


class ActivityLogChildRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    actor_label: str | None = None
    category: ActivityCategory
    action: str
    title: str
    status: ActivityStatus
    details: dict[str, Any] | list[Any] | None = None
    created_at: datetime


class ActivityLogRead(ActivityLogChildRead):
    children: list[ActivityLogChildRead] = []


class ActivityLogPage(BaseModel):
    items: list[ActivityLogRead]
    total: int
    page: int
    page_size: int