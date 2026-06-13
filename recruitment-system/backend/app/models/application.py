from sqlalchemy import Column, String, DateTime, Float, Integer, ForeignKey, Date
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Application(Base):
    """候选人投递申请（关联表）"""
    __tablename__ = "applications"

    id = Column(String(36), primary_key=True, index=True)
    candidate_id = Column(String(36), ForeignKey("candidates.id", ondelete="CASCADE"), nullable=False)
    position_id = Column(String(36), ForeignKey("positions.id", ondelete="CASCADE"), nullable=False)
    recommend_type = Column(String(20), default="primary")  # primary(首推)/secondary(次选)
    priority = Column(Integer, default=5)  # 优先级 1-10
    status = Column(String(30), default="pending")  # pending/screening/interviewing/passed/rejected/hold
    overall_score = Column(Float, nullable=True)  # 综合得分
    interview_score = Column(Float, nullable=True)  # 面试得分
    available_date = Column(Date, nullable=True)  # 可到岗日期
    referral_source = Column(String(100), nullable=True)  # 推荐来源
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    candidate = relationship("Candidate", back_populates="applications")
    position = relationship("Position", back_populates="applications")
    interviews = relationship("Interview", back_populates="application", cascade="all, delete-orphan")
