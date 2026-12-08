"""Translator API request shapes."""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field

MAX_MESSAGE_CHARS = 20_000


class TranslateRequest(BaseModel):
    source: str = Field(min_length=1, max_length=MAX_MESSAGE_CHARS)
    target: str = Field(min_length=2, max_length=32)
    sourceType: Optional[str] = Field(default=None, max_length=32)
    fix: bool = Field(default=False, description="Correct the source's validation errors while translating.")


class RepairRequest(BaseModel):
    source: str = Field(min_length=1, max_length=MAX_MESSAGE_CHARS)
    sourceType: Optional[str] = Field(default=None, max_length=32)
    rejectReason: Optional[str] = Field(default=None, max_length=200, description="Optional reject reason code or text, e.g. 'AC01'.")
