# AI 招聘管理系统

AI 辅助招聘管理及面试系统，解决岗位多、简历多、管理混乱的核心痛点。

## 核心功能

- **招聘项目管理**：以项目维度组织招聘工作
- **岗位管理**：支持多岗位发布、JD 编辑
- **简历库**：候选人信息结构化管理、支持简历上传
- **面试管理**：面试安排、录音/文字记录
- **AI 辅助评级**：基于面试记录自动生成评级报告

## 技术栈

**后端**
- Python 3.11 + FastAPI
- SQLAlchemy ORM
- SQLite（开发）/ PostgreSQL（生产）

**前端**
- React 18 + TypeScript
- Vite
- Ant Design 5
- TailwindCSS

## 快速开始

### 前置要求

- Python 3.11+
- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
# 后端
cd backend
pip install -r requirements.txt

# 前端
cd frontend
npm install
```

### 启动服务

```bash
# 后端（端口 8000）
cd backend
uvicorn app.main:app --reload

# 前端（端口 5173）
cd frontend
npm run dev
```

访问 http://localhost:5173

### Docker 部署

```bash
docker-compose up -d
```

## 项目结构

```
recruitment-system/
├── backend/
│   ├── app/
│   │   ├── models/       # 数据库模型
│   │   ├── schemas/      # Pydantic 模型
│   │   ├── routers/      # API 路由
│   │   ├── services/     # 业务逻辑
│   │   └── main.py       # 应用入口
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/          # API 调用封装
│   │   ├── components/  # 通用组件
│   │   ├── pages/       # 页面组件
│   │   └── App.tsx      # 应用入口
│   └── package.json
│
└── docker-compose.yml
```

## API 文档

启动后端后访问：http://localhost:8000/docs

## License

MIT
