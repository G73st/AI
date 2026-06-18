from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
import uuid
import json

from app.database import get_db
from app.models.interview import Interview
from app.models.application import Application
from app.models.position import Position
from app.models.candidate import Candidate
from app.models.ai_rating import AIRating
from app.schemas.ai_rating import AIRatingResponse, AIRatingUpdate

router = APIRouter(prefix="/ai", tags=["AI 能力"])


# Mock AI 评级函数（实际使用时替换为真实的 LLM 调用）
async def generate_mock_rating(interview: Interview, position: Position, candidate: Candidate) -> dict:
    """模拟 AI 评级生成（实际项目中替换为真实 LLM 调用）"""
    # 这里返回模拟数据，实际应调用通义千问/DeepSeek API
    return {
        "overall_score": 75.5,
        "technical_score": 8,
        "technical_evidence": [
            "候选人对 Python 和 FastAPI 有深入了解",
            "能够清晰描述系统架构设计思路"
        ],
        "communication_score": 7.5,
        "communication_evidence": [
            "表达清晰，逻辑性强",
            "回答问题有条理"
        ],
        "problem_solving_score": 7,
        "problem_solving_evidence": [
            "能够分析问题并提出解决方案"
        ],
        "culture_fit_score": 8,
        "culture_fit_evidence": [
            "对团队协作有积极态度",
            "认同公司文化"
        ],
        "strengths": [
            "技术基础扎实",
            "有良好的沟通能力",
            "学习能力强"
        ],
        "weaknesses": [
            "项目经验相对较少",
            "某些技术深度还需加强"
        ],
        "risks": [
            "暂无明显风险"
        ],
        "recommendation": "推荐进入下一轮",
        "recommendation_reason": "候选人整体素质良好，符合岗位要求，建议进入下一轮面试。"
    }


@router.post("/rate/{interview_id}", response_model=AIRatingResponse)
async def rate_interview(interview_id: str, db: Session = Depends(get_db)):
    """AI 生成面试评级"""
    # 获取面试记录
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="面试不存在")

    # 获取关联的申请、岗位、候选人
    application = db.query(Application).filter(Application.id == interview.application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="申请不存在")

    position = db.query(Position).filter(Position.id == application.position_id).first()
    if not position:
        raise HTTPException(status_code=404, detail="岗位不存在")

    candidate = db.query(Candidate).filter(Candidate.id == application.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")

    # 检查是否已有评级
    existing_rating = db.query(AIRating).filter(AIRating.interview_id == interview_id).first()
    if existing_rating:
        raise HTTPException(status_code=400, detail="该面试已有评级")

    # 生成 AI 评级（Mock 版本）
    rating_data = await generate_mock_rating(interview, position, candidate)

    # 创建评级记录
    db_rating = AIRating(
        id=str(uuid.uuid4()),
        interview_id=interview_id,
        **rating_data
    )
    db.add(db_rating)
    db.commit()
    db.refresh(db_rating)

    return db_rating


@router.get("/rating/{interview_id}", response_model=AIRatingResponse)
def get_interview_rating(interview_id: str, db: Session = Depends(get_db)):
    """获取面试评级"""
    rating = db.query(AIRating).filter(AIRating.interview_id == interview_id).first()
    if not rating:
        raise HTTPException(status_code=404, detail="评级不存在")
    return rating


@router.put("/rating/{rating_id}/confirm", response_model=AIRatingResponse)
def confirm_rating(
    rating_id: str,
    rating: AIRatingUpdate,
    db: Session = Depends(get_db)
):
    """面试官确认 AI 评级"""
    db_rating = db.query(AIRating).filter(AIRating.id == rating_id).first()
    if not db_rating:
        raise HTTPException(status_code=404, detail="评级不存在")

    update_data = rating.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_rating, key, value)

    db.commit()
    db.refresh(db_rating)
    return db_rating


@router.get("/match/{candidate_id}/{position_id}")
async def match_candidate_position(candidate_id: str, position_id: str, db: Session = Depends(get_db)):
    """简历与岗位匹配度分析"""
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="候选人不存在")

    position = db.query(Position).filter(Position.id == position_id).first()
    if not position:
        raise HTTPException(status_code=404, detail="岗位不存在")

    # Mock 匹配分析（实际应调用 LLM）
    match_score = 78.5
    analysis = {
        "score": match_score,
        "education_match": True,
        "experience_match": True,
        "skills_match": ["Python", "FastAPI", "PostgreSQL"],
        "skills_missing": ["Kubernetes"],
        "analysis": f"候选人与岗位匹配度较高。候选人具备岗位要求的核心技能（Pyth" \
                    f"on、FastAPI），但缺少 Kubernetes 经验。总体工作年限符合要求。"
    }

    return analysis
