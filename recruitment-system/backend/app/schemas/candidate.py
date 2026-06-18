from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime


class CandidateBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    education: Optional[str] = None
    school: Optional[str] = None
    major: Optional[str] = None
    experience_years: int = 0
    current_company: Optional[str] = None
    current_position: Optional[str] = None
    certifications: List[str] = []
    skills: List[str] = []
    source: Optional[str] = None
    remark: Optional[str] = None


class CandidateCreate(CandidateBase):
    pass


class CandidateUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    education: Optional[str] = None
    school: Optional[str] = None
    major: Optional[str] = None
    experience_years: Optional[int] = None
    current_company: Optional[str] = None
    current_position: Optional[str] = None
    certifications: Optional[List[str]] = None
    skills: Optional[List[str]] = None
    source: Optional[str] = None
    remark: Optional[str] = None


class CandidateResponse(CandidateBase):
    id: str
    resume_file_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
