import uuid
from sqlalchemy import Column, String
from sqlalchemy.orm import relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    username = Column(String(50), unique=True, nullable=False, index=True)

    name = Column(String(100), nullable=False)

    email = Column(String(255), unique=True, nullable=False, index=True)

    password = Column(String, nullable=False)

    chats = relationship(
        "Chat",
        back_populates="user",
        cascade="all, delete-orphan"
    )