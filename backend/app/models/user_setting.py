
from sqlalchemy import (
    Column, Integer, String, Float, DateTime, ForeignKey
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database import Base


class UserSetting(Base):
    __tablename__ = "user_settings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    default_model_id = Column(
        Integer,
        ForeignKey("ai_models.id"),
        nullable=True
    )

    temperature = Column(Float, default=0.7)
    max_tokens = Column(Integer, default=2048)

    theme = Column(String(20), default="dark")
    language = Column(String(20), default="en")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    user = relationship("User", back_populates="settings")
    default_model = relationship("AIModel")
