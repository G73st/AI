from sqlalchemy import Column, String, DateTime, Text, Integer, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Position(Base):
    """招聘岗位"""
    __tablename__ = "positions"

    id = Column(String(36), primary_key=True, index=True)
    project_id = Column(String(36), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False, index=True)
    department = Column(String(100), nullable=True)
    location = Column(String(100), nullable=True)
    jd_text = Column(Text, nullable=True)  # 岗位职责
    requirements = Column(Text, nullable=True)  # 任职要求
    headcount = Column(Integer, default=1)
    salary_range = Column(String(100), nullable=True)
    status = Column(String(20), default="open")  # open/paused/closed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    project = relationship("Project", back_populates="positions")
    applications = relationship("Application", back_populates="position", cascade="all, delete-orphan")
