from sqlalchemy import Column, String, DateTime, Float, Boolean, JSON, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class AIRating(Base):
    """AI 面试评级"""
    __tablename__ = "ai_ratings"

    id = Column(String(36), primary_key=True, index=True)
    interview_id = Column(String(36), ForeignKey("interviews.id", ondelete="CASCADE"), nullable=False, unique=True)

    # 综合评分
    overall_score = Column(Float, nullable=True)  # 0-100

    # 分项评分 (1-10)
    technical_score = Column(Float, nullable=True)
    technical_evidence = Column(JSON, default=list)  # 证据引用

    communication_score = Column(Float, nullable=True)
    communication_evidence = Column(JSON, default=list)

    problem_solving_score = Column(Float, nullable=True)
    problem_solving_evidence = Column(JSON, default=list)

    culture_fit_score = Column(Float, nullable=True)
    culture_fit_evidence = Column(JSON, default=list)

    # AI 分析结果
    strengths = Column(JSON, default=list)  # 优势
    weaknesses = Column(JSON, default=list)  # 不足
    risks = Column(JSON, default=list)  # 风险点
    recommendation = Column(String(50), nullable=True)  # 推荐/不推荐/待定
    recommendation_reason = Column(Text, nullable=True)  # 推荐理由

    # 人工确认
    human_confirmed = Column(Boolean, default=False)
    human_score = Column(Float, nullable=True)  # 人工确认的最终分数
    human_feedback = Column(Text, nullable=True)  # 人工反馈

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    interview = relationship("Interview", back_populates="ai_rating")
