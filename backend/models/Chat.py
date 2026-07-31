import uuid
from datetime import datetime,UTC

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from database import Base


class Chat(Base):
    __tablename__ = "chats"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    user_id = Column(
    String(36),
    ForeignKey("users.id", ondelete="CASCADE"),
    nullable=False,
    index=True
    )

    title = Column(String(255), nullable=False)

    created_at = Column(
        DateTime,
        default=datetime.now(UTC),
        nullable=False
    )

    updated_at = Column(
        DateTime,
        default=datetime.now(UTC),
        onupdate=datetime.now(UTC),
        nullable=False,
        index=True
    )

    user = relationship(
    "User",
    back_populates="chats",
    )

    messages = relationship(
        "Message",
        back_populates="chat",
        cascade="all, delete-orphan"
    )

    documents = relationship(
        "Document",
        back_populates="chat",
        cascade="all, delete-orphan"
    )