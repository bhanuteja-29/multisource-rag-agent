import uuid
from datetime import datetime,UTC

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlalchemy.orm import relationship

from database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    chat_id = Column(
        String(36),
        ForeignKey("chats.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    filename = Column(
        String(255),
        nullable=False
    )

    uploaded_at = Column(
        DateTime,
        default=datetime.now(UTC),
        nullable=False
    )

    chat = relationship(
        "Chat",
        back_populates="documents"
    )