from sqlalchemy import Column, String, DateTime, Text, Integer, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Interview(Base):
    """面试记录"""
    __tablename__ = "interviews"

    id = Column(String(36), primary_key=True, index=True)
    application_id = Column(String(36), ForeignKey("applications.id", ondelete="CASCADE"), nullable=False)
    interviewer_name = Column(String(100), nullable=True)
    interview_round = Column(String(20), default="first")  # first/second/final
    interview_date = Column(DateTime, nullable=True)
    meeting_url = Column(String(500), nullable=True)  # 会议链接
    duration_minutes = Column(Integer, nullable=True)  # 面试时长
    status = Column(String(20), default="scheduled")  # scheduled/completed/cancelled
    notes = Column(Text, nullable=True)  # 面试记录/备注
    audio_file_url = Column(String(500), nullable=True)  # 录音文件
    transcript = Column(Text, nullable=True)  # 转写文字
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    application = relationship("Application", back_populates="interviews")
    ai_rating = relationship("AIRating", back_populates="interview", uselist=False, cascade="all, delete-orphan")
