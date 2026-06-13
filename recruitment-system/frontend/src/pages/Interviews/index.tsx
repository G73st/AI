import { useEffect, useState } from 'react'
import { Table, Card, Button, Modal, Form, Input, Select, DatePicker, Tag, Space, message } from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { interviewApi } from '../../api/interviews'
import { applicationApi } from '../../api/applications'
import dayjs from 'dayjs'

export default function Interviews() {
  const [data, setData] = useState<any[]>([])
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form] = Form.useForm()
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [interviewsRes, applicationsRes] = await Promise.all([
        interviewApi.list(),
        applicationApi.list(),
      ])
      setData(interviewsRes.data || [])
      setApplications(applicationsRes.data || [])
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingId(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record: any) => {
    setEditingId(record.id)
    form.setFieldsValue({
      ...record,
      interview_date: record.interview_date ? dayjs(record.interview_date) : null,
    })
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const submitData = {
        ...values,
        interview_date: values.interview_date?.toISOString(),
      }

      if (editingId) {
        await interviewApi.update(editingId, submitData)
        message.success('更新成功')
      } else {
        await interviewApi.create(submitData)
        message.success('创建成功')
      }
      setModalVisible(false)
      loadData()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const columns = [
    {
      title: '面试日期',
      dataIndex: 'interview_date',
      key: 'interview_date',
      render: (date: string) => (date ? new Date(date).toLocaleString() : '-'),
    },
    {
      title: '面试官',
      dataIndex: 'interviewer_name',
      key: 'interviewer_name',
    },
    {
      title: '面试轮次',
      dataIndex: 'interview_round',
      key: 'interview_round',
      render: (round: string) => {
        const map: Record<string, string> = {
          first: '初试',
          second: '复试',
          final: '终面',
        }
        return map[round] || round
      },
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
      title: '会议链接',
      dataIndex: 'meeting_url',
      key: 'meeting_url',
      ellipsis: true,
      render: (url: string) =>
        url ? (
          <a href={url} target="_blank" rel="noopener noreferrer">
            加入会议
          </a>
        ) : (
          '-'
        ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button type="link" onClick={() => navigate(`/interviews/${record.id}`)}>
            查看详情
          </Button>
        </Space>
      ),
    },
  ]

  const applicationOptions = applications.map((app: any) => {
    const label = `候选人ID: ${app.candidate_id} - 岗位ID: ${app.position_id}`
    return (
      <Select.Option key={app.id} value={app.id}>
        {label}
      </Select.Option>
    )
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">面试管理</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          创建面试
        </Button>
      </div>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingId ? '编辑面试' : '创建面试'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="application_id"
            label="关联申请"
            rules={[{ required: true, message: '请选择关联申请' }]}
          >
            <Select placeholder="请选择关联的申请记录">{applicationOptions}</Select>
          </Form.Item>

          <Form.Item name="interviewer_name" label="面试官">
            <Input placeholder="请输入面试官姓名" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="interview_round" label="面试轮次" initialValue="first">
              <Select>
                <Select.Option value="first">初试</Select.Option>
                <Select.Option value="second">复试</Select.Option>
                <Select.Option value="final">终面</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="interview_date" label="面试日期">
              <DatePicker showTime className="w-full" />
            </Form.Item>
          </div>

          <Form.Item name="meeting_url" label="会议链接">
            <Input placeholder="请输入会议链接" />
          </Form.Item>

          <Form.Item name="duration_minutes" label="预计时长（分钟）">
            <Input type="number" placeholder="请输入预计时长" />
          </Form.Item>

          <Form.Item name="status" label="状态" initialValue="scheduled">
            <Select>
              <Select.Option value="scheduled">待面试</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
              <Select.Option value="cancelled">已取消</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="notes" label="备注">
            <Input.TextArea rows={4} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
