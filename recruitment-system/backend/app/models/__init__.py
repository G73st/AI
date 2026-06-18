# 模型包初始化
from app.models.project import Project
from app.models.position import Position
from app.models.candidate import Candidate
from app.models.application import Application
from app.models.interview import Interview
from app.models.ai_rating import AIRating

__all__ = ["Project", "Position", "Candidate", "Application", "Interview", "AIRating"]
