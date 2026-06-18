from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date


class ApplicationBase(BaseModel):
    candidate_id: str
    position_id: str
    recommend_type: str = "primary"
    priority: int = 5
    status: str = "pending"
    available_date: Optional[date] = None
    referral_source: Optional[str] = None


class ApplicationCreate(ApplicationBase):
    pass


class ApplicationUpdate(BaseModel):
    recommend_type: Optional[str] = None
    priority: Optional[int] = None
    status: Optional[str] = None
    overall_score: Optional[float] = None
    interview_score: Optional[float] = None
    available_date: Optional[date] = None
    referral_source: Optional[str] = None


class ApplicationResponse(ApplicationBase):
    id: str
    overall_score: Optional[float] = None
    interview_score: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
