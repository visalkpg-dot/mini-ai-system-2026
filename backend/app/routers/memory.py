
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List

from app.database import get_db
from app.dependencies import get_current_user

from app.models.user import User
from app.models.memory import Memory

from app.schemas.memory import (
    MemoryCreate,
    MemoryResponse,
    MemoryUpdate,
)


router = APIRouter(
    prefix="/api/memory",
    tags=["Memory"]
)


# Create Memory
@router.post(
    "/",
    response_model=MemoryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_memory(
    request: MemoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    content = request.content.strip()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Memory content cannot be empty"
        )

    memory = Memory(
        user_id=current_user.id,
        content=content,
        category=request.category
    )

    db.add(memory)
    db.commit()
    db.refresh(memory)

    return memory


# Get All Memories
@router.get(
    "/",
    response_model=List[MemoryResponse]
)
def get_memories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    memories = (
        db.query(Memory)
        .filter(Memory.user_id == current_user.id)
        .order_by(desc(Memory.created_at), desc(Memory.id))
        .all()
    )

    return memories


# Delete Memory
@router.delete("/{memory_id}")
def delete_memory(
    memory_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    memory = (
        db.query(Memory)
        .filter(
            Memory.id == memory_id,
            Memory.user_id == current_user.id
        )
        .first()
    )

    if not memory:
        raise HTTPException(
            status_code=404,
            detail="Memory not found"
        )

    db.delete(memory)
    db.commit()

    return {
        "message": "Memory deleted successfully"
    }



# Update Memory
@router.put(
    "/{memory_id}",
    response_model=MemoryResponse
)
def update_memory(
    memory_id: int,
    request: MemoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    memory = (
        db.query(Memory)
        .filter(
            Memory.id == memory_id,
            Memory.user_id == current_user.id
        )
        .first()
    )

    if not memory:
        raise HTTPException(
            status_code=404,
            detail="Memory not found"
        )

    content = request.content.strip()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Memory content cannot be empty"
        )

    memory.content = content
    memory.category = request.category

    try:
        db.commit()
        db.refresh(memory)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to update memory"
        )

    return memory