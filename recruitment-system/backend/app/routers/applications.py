from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
import uuid

from app.database import get_db
from app.models.application import Application
from app.models.candidate import Candidate
from app.models.position import Position
from app.schemas.application import ApplicationCreate, ApplicationUpdate, ApplicationResponse

router = APIRouter(prefix="/applications", tags=["申请管理"])


@router.get("", response_model=List[ApplicationResponse])
def list_applications(
    candidate_id: str = None,
    position_id: str = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    """获取申请列表"""
    query = db.query(Application)
    if candidate_id:
        query = query.filter(Application.candidate_id == candidate_id)
    if position_id:
        query = query.filter(Application.position_id == position_id)
    if status:
        query = query.filter(Application.status == status)
    return query.order_by(Application.created_at.desc()).all()


@router.post("", response_model=ApplicationResponse)
def create_application(application: ApplicationCreate, db: Session = Depends(get_db)):
    """创建申请"""
    # 验证候选人和岗位存在
    candidate = db.query(Candidate).filter(Candidate.id == application.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")

    position = db.query(Position).filter(Position.id == application.position_id).first()
    if not position:
        raise HTTPException(status_code=404, detail="岗位不存在")

    db_application = Application(
        id=str(uuid.uuid4()),
        **application.model_dump()
    )
    db.add(db_application)
    db.commit()
    db.refresh(db_application)
    return db_application


@router.get("/{application_id}", response_model=ApplicationResponse)
def get_application(application_id: str, db: Session = Depends(get_db)):
    """获取申请详情"""
    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="申请不存在")
    return application


@router.put("/{application_id}", response_model=ApplicationResponse)
def update_application(
    application_id: str,
    application: ApplicationUpdate,
    db: Session = Depends(get_db)
):
    """更新申请"""
    db_application = db.query(Application).filter(Application.id == application_id).first()
    if not db_application:
        raise HTTPException(status_code=404, detail="申请不存在")

    update_data = application.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_application, key, value)

    db.commit()
    db.refresh(db_application)
    return db_application
