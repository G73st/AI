from sqlalchemy import Column, String, DateTime, Text, Integer
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Project(Base):
    """招聘项目"""
    __tablename__ = "projects"

    id = Column(String(36), primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    code = Column(String(50), unique=True, index=True)
    description = Column(Text, nullable=True)
    owner_id = Column(String(36), nullable=True)
    status = Column(String(20), default="active")  # active/paused/closed
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    positions = relationship("Position", back_populates="project", cascade="all, delete-orphan")
