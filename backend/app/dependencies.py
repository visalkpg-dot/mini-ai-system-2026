
import jwt

from fastapi import Depends, HTTPException, Request
from jwt.exceptions import InvalidTokenError
from sqlalchemy.orm import Session
from fastapi.security import APIKeyCookie
from app.database import get_db
from app.models.user import User
from app.security import (
    JWT_SECRET_KEY,
    JWT_ALGORITHM,
    ACCESS_COOKIE_NAME,
)
cookie_scheme = APIKeyCookie(
    name=ACCESS_COOKIE_NAME,
    auto_error=False
)

def get_current_user(
    token: str | None = Depends(cookie_scheme),
    db: Session = Depends(get_db)
):
    if not token:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = int(payload.get("sub"))

    except (InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired access token"
        )

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=401,
            detail="User not found or inactive"
        )

    return user