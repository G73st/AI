import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Tag, Space, Button } from 'antd'
import {
  ProjectOutlined,
  UserOutlined,
  TeamOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { projectApi } from '../../api/projects'
import { candidateApi } from '../../api/candidates'
import { interviewApi } from '../../api/interviews'

export default function Dashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    candidates: 0,
    interviews: 0,
    completed: 0,
  })
  const [recentInterviews, setRecentInterviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [projects, candidates, interviews] = await Promise.all([
        projectApi.list(),
        candidateApi.list(),
        interviewApi.list({ status: 'completed' }),
      ])

      setStats({
        projects: projects.data?.length || 0,
        candidates: candidates.data?.length || 0,
        interviews: interviews.data?.length || 0,
        completed: interviews.data?.length || 0,
      })

      // 获取最近的面试
      const allInterviews = await interviewApi.list()
      setRecentInterviews((allInterviews.data || []).slice(0, 5))
    } catch (error) {
      console.error('加载数据失败', error)
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    {
      title: '面试日期',
      dataIndex: 'interview_date',
      key: 'interview_date',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : '-',
    },
    {
      title: '面试官',
      dataIndex: 'interviewer_name',
      key: 'interviewer_name',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const map: Record<string, { color: string; text: string }> = {
          scheduled: { color: 'blue', text: '待面试' },
          completed: { color: 'green', text: '已完成' },
          cancelled: { color: 'red', text: '已取消' },
        }
        const item = map[status] || { color: 'default', text: status }
        return <Tag color={item.color}>{item.text}</Tag>
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Link to={`/interviews/${record.id}`}>
          <Button type="link" size="small">
            查看详情
          </Button>
        </Link>
      ),
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">工作台</h1>

      <Row gutter={[24, 24]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title={<span className="text-gray-500">招聘项目</span>}
              value={stats.projects}
              prefix={<ProjectOutlined className="text-primary-500 mr-2" />}
              valueStyle={{ color: '#4f46e5' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title={<span className="text-gray-500">候选人总数</span>}
              value={stats.candidates}
              prefix={<UserOutlined className="text-success mr-2" />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title={<span className="text-gray-500">面试安排</span>}
              value={stats.interviews}
              prefix={<CalendarOutlined className="text-warning mr-2" />}
              valueStyle={{ color: '#f59e0b' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title={<span className="text-gray-500">已完成面试</span>}
              value={stats.completed}
              prefix={<CheckCircleOutlined className="text-primary-600 mr-2" />}
              valueStyle={{ color: '#4f46e6' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card
            title="最近面试安排"
            extra={
              <Link to="/interviews">
                <Button type="link">
                  查看全部 <ArrowRightOutlined />
                </Button>
              </Link>
            }
            bordered={false}
          >
            <Table
              columns={columns}
              dataSource={recentInterviews}
              rowKey="id"
              pagination={false}
              loading={loading}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="快捷入口" bordered={false}>
            <Space direction="vertical" className="w-full" size="middle">
              <Link to="/projects">
                <Button type="default" block size="large" icon={<ProjectOutlined />}>
                  创建招聘项目
                </Button>
              </Link>
              <Link to="/candidates">
                <Button type="default" block size="large" icon={<UserOutlined />}>
                  添加候选人
                </Button>
              </Link>
              <Link to="/positions">
                <Button type="default" block size="large" icon={<TeamOutlined />}>
                  发布招聘岗位
                </Button>
              </Link>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
