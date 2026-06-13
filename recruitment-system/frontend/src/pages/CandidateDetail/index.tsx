import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Descriptions,
  Button,
  Table,
  Tag,
  Breadcrumb,
  message,
  Modal,
  Select,
  Space,
} from 'antd'
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons'
import { candidateApi } from '../../api/candidates'
import { applicationApi } from '../../api/applications'
import { positionApi } from '../../api/positions'

export default function CandidateDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [candidate, setCandidate] = useState<any>(null)
  const [applications, setApplications] = useState<any[]>([])
  const [positions, setPositions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)

  useEffect(() => {
    if (id) {
      loadData()
    }
  }, [id])

  const loadData = async () => {
    try {
      const [candidateRes, applicationsRes, positionsRes] = await Promise.all([
        candidateApi.get(id!),
        applicationApi.list({ candidate_id: id }),
        positionApi.list({ status: 'open' }),
      ])
      setCandidate(candidateRes.data)
      setApplications(applicationsRes.data || [])
      setPositions(positionsRes.data || [])
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleAddApplication = async (positionId: string) => {
    try {
      await applicationApi.create({
        candidate_id: id,
        position_id: positionId,
      })
      message.success('投递成功')
      setModalVisible(false)
      loadData()
    } catch (error) {
      message.error('投递失败')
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
      title: '岗位',
      key: 'position',
      render: (_: any, record: any) => {
        const position = positions.find((p: any) => p.id === record.position_id)
        return position?.title || '-'
      },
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
      render: (score: number) => (score ? score.toFixed(1) : '-'),
    },
    {
      title: '投递时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
  ]

  return (
    <div>
      <Breadcrumb
        className="mb-4"
        items={[
          { title: <a onClick={() => navigate('/candidates')}>简历库</a> },
          { title: '候选人详情' },
        ]}
      />

      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/candidates')} className="mb-4">
        返回
      </Button>

      {candidate && (
        <>
          <Card title="基本信息" className="mb-6" bordered={false}>
            <Descriptions column={3}>
              <Descriptions.Item label="姓名">{candidate.name}</Descriptions.Item>
              <Descriptions.Item label="手机">{candidate.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="邮箱">{candidate.email || '-'}</Descriptions.Item>
              <Descriptions.Item label="年龄">{candidate.age || '-'}</Descriptions.Item>
              <Descriptions.Item label="学历">{candidate.education || '-'}</Descriptions.Item>
              <Descriptions.Item label="工作年限">{candidate.experience_years} 年</Descriptions.Item>
              <Descriptions.Item label="当前公司">{candidate.current_company || '-'}</Descriptions.Item>
              <Descriptions.Item label="当前职位">{candidate.current_position || '-'}</Descriptions.Item>
              <Descriptions.Item label="简历来源">{candidate.source || '-'}</Descriptions.Item>
              <Descriptions.Item label="技能" span={3}>
                {candidate.skills?.map((skill: string, i: number) => (
                  <Tag key={i} className="mr-1">
                    {skill}
                  </Tag>
                )) || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="备注" span={3}>
                {candidate.remark || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card
            title={`投递记录 (${applications.length})`}
            bordered={false}
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setModalVisible(true)}
              >
                投递岗位
              </Button>
            }
          >
            <Table
              columns={columns}
              dataSource={applications}
              rowKey="id"
              loading={loading}
              pagination={false}
            />
          </Card>
        </>
      )}

      <Modal
        title="选择投递岗位"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Space direction="vertical" className="w-full" size="middle">
          {positions.map((position: any) => (
            <Button
              key={position.id}
              block
              onClick={() => handleAddApplication(position.id)}
            >
              {position.title}
            </Button>
          ))}
        </Space>
      </Modal>
    </div>
  )
}
