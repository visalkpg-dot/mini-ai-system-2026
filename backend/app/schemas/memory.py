
from pydantic import BaseModel, ConfigDict
from datetime import datetime


class MemoryCreate(BaseModel):
    content: str
    category: str | None = None


# Update Memory
class MemoryUpdate(BaseModel):
    content: str
    category: str | None = None


class MemoryResponse(BaseModel):
    id: int
    user_id: int
    content: str
    category: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
