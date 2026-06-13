import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Button, Table, Tag, Space, message, Breadcrumb } from 'antd'
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons'
import { projectApi } from '../../api/projects'
import { positionApi } from '../../api/positions'

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [project, setProject] = useState<any>(null)
  const [positions, setPositions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      loadData()
    }
  }, [id])

  const loadData = async () => {
    try {
      const [projectRes, positionsRes] = await Promise.all([
        projectApi.get(id!),
        positionApi.list({ project_id: id }),
      ])
      setProject(projectRes.data)
      setPositions(positionsRes.data || [])
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusTag = (status: string) => {
    const map: Record<string, { color: string; text: string }> = {
      active: { color: 'green', text: '进行中' },
      paused: { color: 'orange', text: '已暂停' },
      closed: { color: 'red', text: '已结束' },
      open: { color: 'green', text: '开放' },
      closed_position: { color: 'red', text: '已关闭' },
    }
    const item = map[status] || { color: 'default', text: status }
    return <Tag color={item.color}>{item.text}</Tag>
  }

  const positionColumns = [
    {
      title: '岗位名称',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: any) => (
        <a onClick={() => navigate(`/positions/${record.id}`)}>{title}</a>
      ),
    },
    {
      title: '部门',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: '需求人数',
      dataIndex: 'headcount',
      key: 'headcount',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
    },
  ]

  return (
    <div>
      <Breadcrumb
        className="mb-4"
        items={[
          { title: <a onClick={() => navigate('/projects')}>招聘项目</a> },
          { title: '项目详情' },
        ]}
      />

      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/projects')}
        className="mb-4"
      >
        返回
      </Button>

      {project && (
        <>
          <Card title="项目信息" className="mb-6" bordered={false}>
            <Descriptions column={2}>
              <Descriptions.Item label="项目名称">{project.name}</Descriptions.Item>
              <Descriptions.Item label="项目编号">{project.code || '-'}</Descriptions.Item>
              <Descriptions.Item label="状态">{getStatusTag(project.status)}</Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {new Date(project.created_at).toLocaleDateString()}
              </Descriptions.Item>
              <Descriptions.Item label="项目描述" span={2}>
                {project.description || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card
            title="岗位列表"
            bordered={false}
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate('/positions')}
              >
                添加岗位
              </Button>
            }
          >
            <Table
              columns={positionColumns}
              dataSource={positions}
              rowKey="id"
              loading={loading}
              pagination={false}
            />
          </Card>
        </>
      )}
    </div>
  )
}
