from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ScoreDetail(BaseModel):
    score: float
    evidence: List[str] = []


class AIRatingBase(BaseModel):
    pass


class AIRatingCreate(AIRatingBase):
    interview_id: str


class AIRatingUpdate(BaseModel):
    human_confirmed: Optional[bool] = None
    human_score: Optional[float] = None
    human_feedback: Optional[str] = None


class AIRatingResponse(BaseModel):
    id: str
    interview_id: str
    overall_score: Optional[float] = None
    technical_score: Optional[float] = None
    technical_evidence: List[str] = []
    communication_score: Optional[float] = None
    communication_evidence: List[str] = []
    problem_solving_score: Optional[float] = None
    problem_solving_evidence: List[str] = []
    culture_fit_score: Optional[float] = None
    culture_fit_evidence: List[str] = []
    strengths: List[str] = []
    weaknesses: List[str] = []
    risks: List[str] = []
    recommendation: Optional[str] = None
    recommendation_reason: Optional[str] = None
    human_confirmed: bool = False
    human_score: Optional[float] = None
    human_feedback: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
