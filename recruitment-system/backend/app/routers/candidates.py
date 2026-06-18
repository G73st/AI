from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import uuid
import os

from app.database import get_db
from app.models.candidate import Candidate
from app.schemas.candidate import CandidateCreate, CandidateUpdate, CandidateResponse
from app.config import settings

router = APIRouter(prefix="/candidates", tags=["简历管理"])


@router.get("", response_model=List[CandidateResponse])
def list_candidates(
    name: str = None,
    phone: str = None,
    education: str = None,
    skills: str = None,
    db: Session = Depends(get_db)
):
    """获取候选人列表"""
    query = db.query(Candidate)
    if name:
        query = query.filter(Candidate.name.contains(name))
    if phone:
        query = query.filter(Candidate.phone == phone)
    if education:
        query = query.filter(Candidate.education == education)
    return query.order_by(Candidate.created_at.desc()).all()


@router.post("", response_model=CandidateResponse)
def create_candidate(candidate: CandidateCreate, db: Session = Depends(get_db)):
    """创建候选人"""
    db_candidate = Candidate(
        id=str(uuid.uuid4()),
        **candidate.model_dump()
    )
    db.add(db_candidate)
    db.commit()
    db.refresh(db_candidate)
    return db_candidate


@router.get("/{candidate_id}", response_model=CandidateResponse)
def get_candidate(candidate_id: str, db: Session = Depends(get_db)):
    """获取候选人详情"""
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")
    return candidate


@router.put("/{candidate_id}", response_model=CandidateResponse)
def update_candidate(
    candidate_id: str,
    candidate: CandidateUpdate,
    db: Session = Depends(get_db)
):
    """更新候选人"""
    db_candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not db_candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")

    update_data = candidate.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_candidate, key, value)

    db.commit()
    db.refresh(db_candidate)
    return db_candidate


@router.delete("/{candidate_id}")
def delete_candidate(candidate_id: str, db: Session = Depends(get_db)):
    """删除候选人"""
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")

    db.delete(candidate)
    db.commit()
    return {"message": "候选人已删除"}


@router.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    """上传简历文件"""
    # 确保上传目录存在
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    # 生成唯一文件名
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)

    # 保存文件
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    return {
        "filename": unique_filename,
        "url": f"/uploads/{unique_filename}",
        "size": len(content)
    }
