
from datetime import datetime, timezone
from typing import List
import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.database import get_db
from app.dependencies import get_current_user

from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.memory import Memory

from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    ConversationResponse,
    ConversationDetailResponse
)

from app.ai.gemini import (
    generate_ai_response,
    extract_memories,
    detect_memory_updates,
)


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/chat",
    tags=["Chat"]
)


# Guest Chat
@router.post("/guest", response_model=ChatResponse)
async def guest_chat(request: ChatRequest):

    try:
        assistant_message = await generate_ai_response(
            request.message
        )

    except Exception:
        logger.exception("Gemini API error in Guest Chat")

        raise HTTPException(
            status_code=502,
            detail="AI service is temporarily unavailable"
        )

    return ChatResponse(
        conversation_id=None,
        user_message=request.message,
        assistant_message=assistant_message
    )



# Authenticated User Chat
@router.post("", response_model=ChatResponse)
async def user_chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Find existing conversation or create new one
    if request.conversation_id is not None:

        conversation = db.query(Conversation).filter(
            Conversation.id == request.conversation_id,
            Conversation.user_id == current_user.id
        ).first()

        if not conversation:
            raise HTTPException(
                status_code=404,
                detail="Conversation not found"
            )

    else:
        conversation = Conversation(
            user_id=current_user.id,
            title=request.message.strip()[:50]
        )

        db.add(conversation)
        db.flush()

    # Get previous messages from this conversation
    previous_messages = (
        db.query(Message)
        .filter(
            Message.conversation_id == conversation.id
        )
        .order_by(
            desc(Message.created_at),
            desc(Message.id)
        )
        .limit(50)
        .all()
    )

    previous_messages.reverse()

    # Convert database messages into Gemini history
    history = []

    for item in previous_messages:
        history.append({
            "role": "model" if item.role == "assistant" else "user",
            "content": item.content
        })

    # Get saved memories for current user
    memory_rows = (
        db.query(Memory)
        .filter(Memory.user_id == current_user.id)
        .order_by(
            desc(Memory.created_at),
            desc(Memory.id)
        )
        .limit(20)
        .all()
    )

    memories = [
        item.content
        for item in memory_rows
    ]

    # Generate AI response
    try:
        assistant_message = await generate_ai_response(
            message=request.message,
            history=history,
            memories=memories
        )

    except Exception:
        db.rollback()

        logger.exception("Gemini API error in User Chat")

        raise HTTPException(
            status_code=502,
            detail="AI service is temporarily unavailable"
        )

    # Extract new memories automatically
    
    # Prepare existing memories for Gemini
    existing_memories = [
        {
            "id": item.id,
            "content": item.content,
            "category": item.category
        }
        for item in memory_rows
    ]

    # Detect memory create/update actions
    try:
        memory_actions = await detect_memory_updates(
            user_message=request.message,
            existing_memories=existing_memories
        )

        for action in memory_actions:

            # Create new memory
            if action["action"] == "create":

                content = action["content"].strip()

                if not content:
                    continue

                # Prevent exact duplicate memories
                duplicate = (
                    db.query(Memory)
                    .filter(
                        Memory.user_id == current_user.id,
                        Memory.content.ilike(content)
                    )
                    .first()
                )

                if duplicate:
                    continue

                new_memory = Memory(
                    user_id=current_user.id,
                    content=content,
                    category=action.get("category")
                )

                db.add(new_memory)

            # Update existing memory
            elif action["action"] == "update":

                memory_id = action["memory_id"]

                # IMPORTANT:
                # Only update memory belonging to current user
                memory = (
                    db.query(Memory)
                    .filter(
                        Memory.id == memory_id,
                        Memory.user_id == current_user.id
                    )
                    .first()
                )

                if not memory:
                    logger.warning(
                        "Memory update rejected: memory not found "
                        "or not owned by current user"
                    )
                    continue

                content = action["content"].strip()

                if not content:
                    continue

                memory.content = content
                memory.category = action.get("category")

    except Exception:
        # Memory processing failure should not stop normal chat
        logger.exception("Automatic Memory processing failed")

    # Save user message
    user_message = Message(
        conversation_id=conversation.id,
        role="user",
        content=request.message
    )

    # Save assistant message
    ai_message = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=assistant_message
    )

    db.add(user_message)
    db.add(ai_message)

    # Update conversation activity time
    conversation.updated_at = datetime.now(timezone.utc)

    # Commit chat and memories together
    try:
        db.commit()
        db.refresh(conversation)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to save chat"
        )

    return ChatResponse(
        conversation_id=conversation.id,
        user_message=request.message,
        assistant_message=assistant_message
    )

# Get all conversations of current user
@router.get(
    "/conversations",
    response_model=List[ConversationResponse]
)
def get_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    conversations = (
        db.query(Conversation)
        .filter(Conversation.user_id == current_user.id)
        .order_by(desc(Conversation.updated_at))
        .all()
    )

    return conversations


# Get one conversation with all messages
@router.get(
    "/conversations/{conversation_id}",
    response_model=ConversationDetailResponse
)
def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    conversation = (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
        .first()
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    conversation.messages.sort(
        key=lambda message: (
            message.created_at,
            message.id
        )
    )

    return conversation


# Delete one conversation
@router.delete("/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    conversation = (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
        .first()
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    try:
        db.delete(conversation)
        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to delete conversation"
        )

    return {
        "message": "Conversation deleted successfully"
    }
