from pydantic import BaseModel, Field


class ChatRenameRequest(BaseModel):
    """
    Request body for PATCH /chats/{chat_id}.
    Validates that the new title is not blank and within a sane length.
    """
    title: str = Field(..., min_length=1, max_length=255)
