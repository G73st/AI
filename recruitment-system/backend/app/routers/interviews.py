from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session, joinedload
from typing import List
import uuid
import os

from app.database import get_db
from app.models.interview import Interview
from app.models.application import Application
from app.schemas.interview import InterviewCreate, InterviewUpdate, InterviewResponse
from app.config import settings

router = APIRouter(prefix="/interviews", tags=["面试管理"])


@router.get("", response_model=List[InterviewResponse])
def list_interviews(
    application_id: str = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    """获取面试列表"""
    query = db.query(Interview)
    if application_id:
        query = query.filter(Interview.application_id == application_id)
    if status:
        query = query.filter(Interview.status == status)
    return query.order_by(Interview.interview_date.desc()).all()


@router.post("", response_model=InterviewResponse)
def create_interview(interview: InterviewCreate, db: Session = Depends(get_db)):
    """创建面试记录"""
    # 验证申请存在
    application = db.query(Application).filter(Application.id == interview.application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="申请不存在")

    db_interview = Interview(
        id=str(uuid.uuid4()),
        **interview.model_dump()
    )
    db.add(db_interview)
    db.commit()
    db.refresh(db_interview)
    return db_interview


@router.get("/{interview_id}", response_model=InterviewResponse)
def get_interview(interview_id: str, db: Session = Depends(get_db)):
    """获取面试详情"""
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="面试不存在")
    return interview


@router.put("/{interview_id}", response_model=InterviewResponse)
def update_interview(
    interview_id: str,
    interview: InterviewUpdate,
    db: Session = Depends(get_db)
):
    """更新面试记录"""
    db_interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not db_interview:
        raise HTTPException(status_code=404, detail="面试不存在")

    update_data = interview.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_interview, key, value)

    db.commit()
    db.refresh(db_interview)
    return db_interview


@router.post("/{interview_id}/upload-audio")
async def upload_audio(interview_id: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    """上传面试录音"""
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="面试不存在")

    # 确保上传目录存在
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    # 生成唯一文件名
    file_ext = os.path.splitext(file.filename)[1] if file.filename else ".mp3"
    unique_filename = f"audio_{interview_id}{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)

    # 保存文件
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    # 更新面试记录
    interview.audio_file_url = f"/uploads/{unique_filename}"
    db.commit()

    return {
        "filename": unique_filename,
        "url": f"/uploads/{unique_filename}",
        "size": len(content)
    }
