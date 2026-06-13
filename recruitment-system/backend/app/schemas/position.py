from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class PositionBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    department: Optional[str] = Field(None, max_length=100)
    location: Optional[str] = Field(None, max_length=100)
    jd_text: Optional[str] = None
    requirements: Optional[str] = None
    headcount: int = 1
    salary_range: Optional[str] = None
    status: str = "open"


class PositionCreate(PositionBase):
    project_id: str


class PositionUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    department: Optional[str] = Field(None, max_length=100)
    location: Optional[str] = Field(None, max_length=100)
    jd_text: Optional[str] = None
    requirements: Optional[str] = None
    headcount: Optional[int] = None
    salary_range: Optional[str] = None
    status: Optional[str] = None


class PositionResponse(PositionBase):
    id: str
    project_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
