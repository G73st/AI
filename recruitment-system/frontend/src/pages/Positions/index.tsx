import { useEffect, useState } from 'react'
import { Table, Card, Button, Modal, Form, Input, Select, Tag, Space, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { positionApi } from '../../api/positions'
import { projectApi } from '../../api/projects'

const { TextArea } = Input

export default function Positions() {
  const [data, setData] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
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
      const [positionsRes, projectsRes] = await Promise.all([
        positionApi.list(),
        projectApi.list(),
      ])
      setData(positionsRes.data || [])
      setProjects(projectsRes.data || [])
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
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await positionApi.delete(id)
      message.success('删除成功')
      loadData()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingId) {
        await positionApi.update(editingId, values)
        message.success('更新成功')
      } else {
        await positionApi.create(values)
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
      title: '岗位名称',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: any) => (
        <a onClick={() => navigate(`/positions/${record.id}`)}>{title}</a>
      ),
    },
    {
      title: '所属项目',
      dataIndex: 'project_id',
      key: 'project_id',
      render: (projectId: string) => {
        const project = projects.find((p) => p.id === projectId)
        return project?.name || '-'
      },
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
      render: (status: string) => {
        const map: Record<string, { color: string; text: string }> = {
          open: { color: 'green', text: '开放' },
          paused: { color: 'orange', text: '暂停' },
          closed: { color: 'red', text: '关闭' },
        }
        const item = map[status] || { color: 'default', text: status }
        return <Tag color={item.color}>{item.text}</Tag>
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">岗位管理</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          创建岗位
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
        title={editingId ? '编辑岗位' : '创建岗位'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            name="project_id"
            label="所属项目"
            rules={[{ required: true, message: '请选择所属项目' }]}
          >
            <Select placeholder="请选择项目">
              {projects.map((p) => (
                <Select.Option key={p.id} value={p.id}>
                  {p.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="title"
            label="岗位名称"
            rules={[{ required: true, message: '请输入岗位名称' }]}
          >
            <Input placeholder="请输入岗位名称" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="department" label="部门">
              <Input placeholder="请输入部门" />
            </Form.Item>

            <Form.Item name="headcount" label="需求人数" initialValue={1}>
              <Input type="number" placeholder="请输入人数" />
            </Form.Item>
          </div>

          <Form.Item name="status" label="状态" initialValue="open">
            <Select>
              <Select.Option value="open">开放</Select.Option>
              <Select.Option value="paused">暂停</Select.Option>
              <Select.Option value="closed">关闭</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="jd_text" label="岗位职责">
            <TextArea rows={4} placeholder="请输入岗位职责" />
          </Form.Item>

          <Form.Item name="requirements" label="任职要求">
            <TextArea rows={4} placeholder="请输入任职要求" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
