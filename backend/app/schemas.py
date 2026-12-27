from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime

class ExplainRequest(BaseModel):
    word: str = Field(min_length=1, max_length=80)

class SaveVocabularyRequest(BaseModel):
    word: str = Field(min_length=1, max_length=80)
    explanation: str = Field(min_length=1)

class VocabularyItem(BaseModel):
    id: str
    word: str
    explanation: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
