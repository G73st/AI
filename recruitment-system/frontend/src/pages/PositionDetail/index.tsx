import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Button, Table, Tag, Space, Breadcrumb, message } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { positionApi } from '../../api/positions'
import { projectApi } from '../../api/projects'

export default function PositionDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [position, setPosition] = useState<any>(null)
  const [project, setProject] = useState<any>(null)
  const [candidates, setCandidates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      loadData()
    }
  }, [id])

  const loadData = async () => {
    try {
      const [positionRes, candidatesRes] = await Promise.all([
        positionApi.get(id!),
        positionApi.getCandidates(id!),
      ])
      setPosition(positionRes.data)

      if (positionRes.data.project_id) {
        const projectRes = await projectApi.get(positionRes.data.project_id)
        setProject(projectRes.data)
      }

      setCandidates(candidatesRes.data || [])
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusTag = (status: string) => {
    const map: Record<string, { color: string; text: string }> = {
      pending: { color: 'blue', text: '待初筛' },
      screening: { color: 'processing', text: '筛选中' },
      interviewing: { color: 'orange', text: '面试中' },
      passed: { color: 'green', text: '通过' },
      rejected: { color: 'red', text: '不通过' },
      hold: { color: 'default', text: '待定' },
    }
    return <Tag color={map[status]?.color || 'default'}>{map[status]?.text || status}</Tag>
  }

  const columns = [
    {
      title: '候选人',
      key: 'candidate',
      render: (_: any, record: any) => (
        <div>
          <a
            onClick={() => navigate(`/candidates/${record.candidate.id}`)}
            className="font-medium"
          >
            {record.candidate.name}
          </a>
          <div className="text-gray-500 text-sm">{record.candidate.phone}</div>
        </div>
      ),
    },
    {
      title: '推荐类型',
      dataIndex: 'recommend_type',
      key: 'recommend_type',
      render: (type: string) => (
        <Tag color={type === 'primary' ? 'green' : 'orange'}>
          {type === 'primary' ? '首推' : '次选'}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
    {
      title: '综合得分',
      dataIndex: 'overall_score',
      key: 'overall_score',
      render: (score: number) => score ? score.toFixed(1) : '-',
    },
  ]

  return (
    <div>
      <Breadcrumb
        className="mb-4"
        items={[
          { title: <a onClick={() => navigate('/positions')}>岗位管理</a> },
          { title: '岗位详情' },
        ]}
      />

      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/positions')}
        className="mb-4"
      >
        返回
      </Button>

      {position && (
        <>
          <Card title="岗位信息" className="mb-6" bordered={false}>
            <Descriptions column={2}>
              <Descriptions.Item label="岗位名称">{position.title}</Descriptions.Item>
              <Descriptions.Item label="所属项目">{project?.name || '-'}</Descriptions.Item>
              <Descriptions.Item label="部门">{position.department || '-'}</Descriptions.Item>
              <Descriptions.Item label="需求人数">{position.headcount} 人</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={position.status === 'open' ? 'green' : 'red'}>
                  {position.status === 'open' ? '开放' : '关闭'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="薪资范围">{position.salary_range || '-'}</Descriptions.Item>
              <Descriptions.Item label="岗位职责" span={2}>
                {position.jd_text || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="任职要求" span={2}>
                {position.requirements || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title={`候选人列表 (${candidates.length})`} bordered={false}>
            <Table
              columns={columns}
              dataSource={candidates}
              rowKey={(record: any) => record.application.id}
              loading={loading}
              pagination={false}
            />
          </Card>
        </>
      )}
    </div>
  )
}
