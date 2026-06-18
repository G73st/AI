from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.database import get_db
from app.models.position import Position
from app.models.candidate import Candidate
from app.models.application import Application
from app.schemas.position import PositionCreate, PositionUpdate, PositionResponse

router = APIRouter(prefix="/positions", tags=["岗位管理"])


@router.get("", response_model=List[PositionResponse])
def list_positions(
    project_id: str = None,
    status: str = None,
    db: Session = Depends(get_db)
):
    """获取岗位列表"""
    query = db.query(Position)
    if project_id:
        query = query.filter(Position.project_id == project_id)
    if status:
        query = query.filter(Position.status == status)
    return query.order_by(Position.created_at.desc()).all()


@router.post("", response_model=PositionResponse)
def create_position(position: PositionCreate, db: Session = Depends(get_db)):
    """创建岗位"""
    db_position = Position(
        id=str(uuid.uuid4()),
        **position.model_dump()
    )
    db.add(db_position)
    db.commit()
    db.refresh(db_position)
    return db_position


@router.get("/{position_id}", response_model=PositionResponse)
def get_position(position_id: str, db: Session = Depends(get_db)):
    """获取岗位详情"""
    position = db.query(Position).filter(Position.id == position_id).first()
    if not position:
        raise HTTPException(status_code=404, detail="岗位不存在")
    return position


@router.put("/{position_id}", response_model=PositionResponse)
def update_position(
    position_id: str,
    position: PositionUpdate,
    db: Session = Depends(get_db)
):
    """更新岗位"""
    db_position = db.query(Position).filter(Position.id == position_id).first()
    if not db_position:
        raise HTTPException(status_code=404, detail="岗位不存在")

    update_data = position.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_position, key, value)

    db.commit()
    db.refresh(db_position)
    return db_position


@router.delete("/{position_id}")
def delete_position(position_id: str, db: Session = Depends(get_db)):
    """删除岗位"""
    position = db.query(Position).filter(Position.id == position_id).first()
    if not position:
        raise HTTPException(status_code=404, detail="岗位不存在")

    db.delete(position)
    db.commit()
    return {"message": "岗位已删除"}


@router.get("/{position_id}/candidates")
def get_position_candidates(
    position_id: str,
    db: Session = Depends(get_db)
):
    """获取岗位下的候选人列表"""
    position = db.query(Position).filter(Position.id == position_id).first()
    if not position:
        raise HTTPException(status_code=404, detail="岗位不存在")

    # 查询该岗位的所有申请及其候选人
    applications = db.query(Application).filter(
        Application.position_id == position_id
    ).all()

    result = []
    for app in applications:
        candidate = db.query(Candidate).filter(Candidate.id == app.candidate_id).first()
        if candidate:
            result.append({
                "application": app,
                "candidate": candidate
            })

    return result
