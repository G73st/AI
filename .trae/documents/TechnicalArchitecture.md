# AI 招聘管理系统 - 技术架构文档

## 1. 架构设计

```mermaid
graph TB
    subgraph Frontend
        A[React 18 + TypeScript]
        B[TailwindCSS]
        C[React Router]
        D[Axios]
    end

    subgraph Backend
        E[Python FastAPI]
        F[SQLAlchemy ORM]
        G[Pydantic Models]
    end

    subgraph Data
        H[(PostgreSQL)]
        I[(pgvector)]
        J[(MinIO/本地文件)]
    end

    subgraph AI_Layer
        K[LLM 通义千问/DeepSeek]
        L[ASR 语音转写]
        M[Embedding 向量化]
    end

    A --> D
    D --> E
    E --> F
    F --> H
    H --> I
    E --> J
    K --> E
    L --> E
    M --> E
```

## 2. 技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 前端框架 | React 18 + TypeScript | 类型安全，开发体验好 |
| 构建工具 | Vite | 快速启动，热更新 |
| UI 组件库 | Ant Design 5 | 企业级组件，功能完善 |
| 样式方案 | TailwindCSS | 原子化 CSS，快速定制 |
| 路由管理 | React Router 6 | SPA 路由 |
| HTTP 客户端 | Axios | 请求拦截、统一错误处理 |
| 后端框架 | Python FastAPI | 高性能、类型安全、自动文档 |
| ORM | SQLAlchemy 2.0 | 数据库操作 |
| 数据验证 | Pydantic | 请求/响应数据验证 |
| 数据库 | PostgreSQL 15 + pgvector | 向量检索支持 AI 功能 |
| 文件存储 | MinIO（开发用本地存储） | 简历/录音文件 |
| LLM | 通义千问 / DeepSeek API | AI 解析与评级 |
| ASR | FunASR（本地部署） | 语音转文字 |
| 向量库 | pgvector | 简历语义检索 |

## 3. 项目结构

```
recruitment-system/
├── backend/                          # 后端项目
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI 入口
│   │   ├── config.py                # 配置管理
│   │   ├── database.py               # 数据库连接
│   │   ├── models/                   # SQLAlchemy 模型
│   │   │   ├── __init__.py
│   │   │   ├── project.py
│   │   │   ├── position.py
│   │   │   ├── candidate.py
│   │   │   ├── application.py
│   │   │   ├── interview.py
│   │   │   └── ai_rating.py
│   │   ├── schemas/                  # Pydantic 请求/响应模型
│   │   │   ├── __init__.py
│   │   │   ├── project.py
│   │   │   ├── position.py
│   │   │   ├── candidate.py
│   │   │   ├── application.py
│   │   │   ├── interview.py
│   │   │   └── ai_rating.py
│   │   ├── routers/                  # API 路由
│   │   │   ├── __init__.py
│   │   │   ├── projects.py
│   │   │   ├── positions.py
│   │   │   ├── candidates.py
│   │   │   ├── applications.py
│   │   │   ├── interviews.py
│   │   │   └── ai.py
│   │   ├── services/                  # 业务逻辑
│   │   │   ├── __init__.py
│   │   │   ├── ai_service.py          # AI 能力服务
│   │   │   └── file_service.py        # 文件处理服务
│   │   └── utils/
│   │       ├── __init__.py
│   │       └── security.py           # JWT 认证等
│   ├── tests/
│   ├── requirements.txt
│   └── alembic/                       # 数据库迁移
│
├── frontend/                          # 前端项目
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── api/                       # API 调用封装
│   │   │   ├── index.ts
│   │   │   ├── projects.ts
│   │   │   ├── positions.ts
│   │   │   ├── candidates.ts
│   │   │   ├── applications.ts
│   │   │   └── interviews.ts
│   │   ├── components/                # 通用组件
│   │   │   ├── Layout/
│   │   │   ├── Table/
│   │   │   └── Form/
│   │   ├── pages/                     # 页面
│   │   │   ├── Dashboard/             # 工作台首页
│   │   │   ├── Projects/              # 项目管理
│   │   │   ├── Positions/             # 岗位管理
│   │   │   ├── Candidates/            # 简历库
│   │   │   ├── Interviews/            # 面试管理
│   │   │   └── AIRatings/             # AI 评级
│   │   ├── stores/                    # 状态管理（Zustand）
│   │   ├── hooks/                     # 自定义 Hooks
│   │   ├── utils/                     # 工具函数
│   │   └── types/                     # TypeScript 类型
│   ├── public/
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
│
├── docker-compose.yml                # 一键部署配置
├── README.md
└── SPEC.md
```

## 4. 数据库模型

### 4.1 ER 图

```mermaid
erDiagram
    PROJECT ||--o{ POSITION : "contains"
    PROJECT ||--o{ PROJECT_MEMBER : "has"
    POSITION ||--o{ APPLICATION : "receives"
    CANDIDATE ||--o{ APPLICATION : "submits"
    APPLICATION ||--o{ INTERVIEW : "has"
    INTERVIEW ||--o| AI_RATING : "generates"

    PROJECT {
        uuid id PK
        string name
        string code
        uuid owner_id FK
        string status
        datetime created_at
        datetime updated_at
    }

    POSITION {
        uuid id PK
        uuid project_id FK
        string title
        text jd_text
        text requirements
        int headcount
        string status
        datetime created_at
        datetime updated_at
    }

    CANDIDATE {
        uuid id PK
        string name
        int age
        string phone
        string email
        string education
        int experience_years
        json certifications
        json skills
        string resume_file_url
        string source
        datetime created_at
        datetime updated_at
    }

    APPLICATION {
        uuid id PK
        uuid candidate_id FK
        uuid position_id FK
        string recommend_type
        int priority
        string status
        float overall_score
        date available_date
        datetime created_at
        datetime updated_at
    }

    INTERVIEW {
        uuid id PK
        uuid application_id FK
        string interviewer_name
        datetime interview_date
        string meeting_url
        string status
        text notes
        string audio_file_url
        text transcript
        datetime created_at
        datetime updated_at
    }

    AI_RATING {
        uuid id PK
        uuid interview_id FK
        float overall_score
        float technical_score
        float communication_score
        float problem_solving_score
        float culture_fit_score
        json strengths
        json weaknesses
        json risks
        string recommendation
        boolean human_confirmed
        float human_score
        datetime created_at
        datetime updated_at
    }
```

## 5. API 设计

### 5.1 API 基础规范

- Base URL: `/api/v1`
- 认证方式: JWT Bearer Token
- 请求格式: JSON
- 响应格式: `{ code, message, data }`

### 5.2 核心 API 列表

#### 项目管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /projects | 获取项目列表 |
| POST | /projects | 创建项目 |
| GET | /projects/{id} | 获取项目详情 |
| PUT | /projects/{id} | 更新项目 |
| DELETE | /projects/{id} | 删除项目 |

#### 岗位管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /positions | 获取岗位列表 |
| POST | /positions | 创建岗位 |
| GET | /positions/{id} | 获取岗位详情 |
| PUT | /positions/{id} | 更新岗位 |
| DELETE | /positions/{id} | 删除岗位 |
| GET | /positions/{id}/candidates | 获取岗位下的候选人 |

#### 简历管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /candidates | 获取候选人列表 |
| POST | /candidates | 创建候选人 |
| GET | /candidates/{id} | 获取候选人详情 |
| PUT | /candidates/{id} | 更新候选人 |
| DELETE | /candidates/{id} | 删除候选人 |
| POST | /candidates/{id}/parse | AI 解析简历 |
| GET | /candidates/{id}/match/{position_id} | 简历-JD 匹配打分 |

#### 申请管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /applications | 获取申请列表 |
| POST | /applications | 创建申请（投递岗位） |
| PUT | /applications/{id} | 更新申请状态 |

#### 面试管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /interviews | 获取面试列表 |
| POST | /interviews | 创建面试记录 |
| GET | /interviews/{id} | 获取面试详情 |
| PUT | /interviews/{id} | 更新面试记录 |
| POST | /interviews/{id}/transcribe | 录音转文字 |
| POST | /interviews/{id}/rate | AI 生成评级 |

### 5.3 API 响应示例

```typescript
// 成功响应
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "uuid",
    "name": "2024春季校招",
    "status": "active",
    // ...
  }
}

// 错误响应
{
  "code": 400,
  "message": "参数校验失败",
  "errors": [
    { "field": "name", "message": "项目名称不能为空" }
  ]
}
```

## 6. 部署架构

### 6.1 开发环境
- 后端：本地 Python FastAPI（端口 8000）
- 前端：Vite Dev Server（端口 5173）
- 数据库：Docker PostgreSQL

### 6.2 生产环境
- 前后端分离部署
- Nginx 反向代理
- PostgreSQL + pgvector
- MinIO 对象存储
- Docker Compose 一键部署

## 7. AI 能力详细设计

### 7.1 简历解析流程
```
1. 接收 PDF 文件
2. 使用 PyPDF2/ python-docx 提取文本
3. 调用 LLM API，Prompt 要求输出结构化 JSON
4. 解析 LLM 返回，更新候选人信息
```

### 7.2 面试评级 Prompt 模板
```
你是一个专业的面试评级助手。请根据以下信息生成面试评级报告：

【岗位要求】
{岗位JD内容}

【面试记录】
{面试文字记录}

请生成以下格式的 JSON 响应：
{
  "overall_score": 0-100,
  "technical_score": {"score": 0-10, "evidence": ["引用1", "引用2"]},
  "communication_score": {"score": 0-10, "evidence": [...]},
  "problem_solving_score": {"score": 0-10, "evidence": [...]},
  "culture_fit_score": {"score": 0-10, "evidence": [...]},
  "strengths": ["优势1", "优势2"],
  "weaknesses": ["不足1", "不足2"],
  "risks": ["风险点1", "风险点2"],
  "recommendation": "推荐进入下一轮/暂缓录用/待定",
  "reason": "推荐理由"
}
```
