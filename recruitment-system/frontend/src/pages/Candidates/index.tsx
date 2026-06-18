import { useEffect, useState } from 'react'
import { Table, Card, Button, Modal, Form, Input, Select, Tag, Space, message, Upload } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { candidateApi } from '../../api/candidates'
import type { UploadProps } from 'antd'

const { TextArea } = Input

export default function Candidates() {
  const [data, setData] = useState<any[]>([])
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
      const res = await candidateApi.list()
      setData(res.data || [])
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
      await candidateApi.delete(id)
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
        await candidateApi.update(editingId, values)
        message.success('更新成功')
      } else {
        await candidateApi.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      loadData()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const uploadProps: UploadProps = {
    name: 'file',
    action: '/api/v1/candidates/upload',
    onSuccess: (res: any) => {
      message.success('简历上传成功')
    },
    onError: () => {
      message.error('上传失败')
    },
  }

  const columns = [
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: any) => (
        <a onClick={() => navigate(`/candidates/${record.id}`)}>{name}</a>
      ),
    },
    {
      title: '手机',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '学历',
      dataIndex: 'education',
      key: 'education',
    },
    {
      title: '工作年限',
      dataIndex: 'experience_years',
      key: 'experience_years',
      render: (years: number) => `${years} 年`,
    },
    {
      title: '当前公司',
      dataIndex: 'current_company',
      key: 'current_company',
      ellipsis: true,
    },
    {
      title: '技能',
      dataIndex: 'skills',
      key: 'skills',
      render: (skills: string[]) =>
        skills?.slice(0, 3).map((skill, i) => (
          <Tag key={i} className="mr-1">
            {skill}
          </Tag>
        )),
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
        <h1 className="text-2xl font-bold">简历库</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加候选人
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
        title={editingId ? '编辑候选人' : '添加候选人'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
      >
        <Form form={form} layout="vertical" className="mt-4">
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="name"
              label="姓名"
              rules={[{ required: true, message: '请输入姓名' }]}
            >
              <Input placeholder="请输入姓名" />
            </Form.Item>

            <Form.Item name="phone" label="手机号">
              <Input placeholder="请输入手机号" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="email" label="邮箱">
              <Input placeholder="请输入邮箱" />
            </Form.Item>

            <Form.Item name="age" label="年龄">
              <Input type="number" placeholder="请输入年龄" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="education" label="学历">
              <Select placeholder="请选择学历" allowClear>
                <Select.Option value="初中">初中</Select.Option>
                <Select.Option value="高中">高中</Select.Option>
                <Select.Option value="大专">大专</Select.Option>
                <Select.Option value="本科">本科</Select.Option>
                <Select.Option value="硕士">硕士</Select.Option>
                <Select.Option value="博士">博士</Select.Option>
              </Select>
            </Form.Item>

            <Form.Item name="experience_years" label="工作年限">
              <Input type="number" placeholder="请输入工作年限" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="current_company" label="当前公司">
              <Input placeholder="请输入当前公司" />
            </Form.Item>

            <Form.Item name="current_position" label="当前职位">
              <Input placeholder="请输入当前职位" />
            </Form.Item>
          </div>

          <Form.Item name="source" label="简历来源">
            <Input placeholder="请输入简历来源" />
          </Form.Item>

          <Form.Item name="remark" label="备注">
            <TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
