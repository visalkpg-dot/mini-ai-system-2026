
from pydantic import BaseModel, Field
from datetime import datetime


class ChatRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=10000
    )

    conversation_id: int | None = None


# Memory Suggestion
class MemorySuggestion(BaseModel):
    content: str
    category: str | None = None


class ChatResponse(BaseModel):
    conversation_id: int | None = None
    user_message: str
    assistant_message: str

    memory_suggestions: list[MemorySuggestion] = Field(
        default_factory=list
    )


class MessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ConversationResponse(BaseModel):
    id: int
    title: str
    model_id: int | None
    created_at: datetime
    updated_at: datetime | None

    model_config = {"from_attributes": True}


class ConversationDetailResponse(ConversationResponse):
    messages: list[MessageResponse] = Field(default_factory=list)
