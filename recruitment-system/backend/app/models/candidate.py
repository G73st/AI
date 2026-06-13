from sqlalchemy import Column, String, DateTime, Text, Integer, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Candidate(Base):
    """候选人/简历"""
    __tablename__ = "candidates"

    id = Column(String(36), primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    age = Column(Integer, nullable=True)
    gender = Column(String(10), nullable=True)
    phone = Column(String(20), nullable=True, index=True)
    email = Column(String(100), nullable=True, index=True)
    education = Column(String(50), nullable=True)  # 学历
    school = Column(String(200), nullable=True)  # 毕业院校
    major = Column(String(100), nullable=True)  # 专业
    experience_years = Column(Integer, default=0)  # 工作年限
    current_company = Column(String(200), nullable=True)  # 当前公司
    current_position = Column(String(200), nullable=True)  # 当前职位
    certifications = Column(JSON, default=list)  # 证书资质
    skills = Column(JSON, default=list)  # 技能栈
    resume_file_url = Column(String(500), nullable=True)  # 简历文件路径
    source = Column(String(50), nullable=True)  # 简历来源
    remark = Column(Text, nullable=True)  # 备注
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    applications = relationship("Application", back_populates="candidate", cascade="all, delete-orphan")
