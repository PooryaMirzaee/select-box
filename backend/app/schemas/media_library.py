from datetime import datetime

from pydantic import BaseModel, Field


class MediaAssetOut(BaseModel):
    id: int
    storage_key: str
    filename: str
    mime_type: str
    alt_text: str | None = None
    byte_size: int | None = None
    url: str
    created_at: datetime | None = None

    model_config = {"from_attributes": True}


class MediaAssetAltIn(BaseModel):
    alt_text: str | None = Field(default=None, max_length=255)
