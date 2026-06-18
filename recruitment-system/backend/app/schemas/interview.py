from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class InterviewBase(BaseModel):
    application_id: str
    interviewer_name: Optional[str] = None
    interview_round: str = "first"
    interview_date: Optional[datetime] = None
    meeting_url: Optional[str] = None
    duration_minutes: Optional[int] = None
    status: str = "scheduled"
    notes: Optional[str] = None


class InterviewCreate(InterviewBase):
    pass


class InterviewUpdate(BaseModel):
    interviewer_name: Optional[str] = None
    interview_round: Optional[str] = None
    interview_date: Optional[datetime] = None
    meeting_url: Optional[str] = None
    duration_minutes: Optional[int] = None
    status: Optional[str] = None
    notes: Optional[str] = None
    audio_file_url: Optional[str] = None
    transcript: Optional[str] = None


class InterviewResponse(InterviewBase):
    id: str
    audio_file_url: Optional[str] = None
    transcript: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
