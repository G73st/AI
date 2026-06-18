import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Descriptions,
  Button,
  Breadcrumb,
  message,
  Tag,
  Space,
  Modal,
  Input,
  Upload,
  Spin,
  Rate,
  Divider,
} from 'antd'
import {
  ArrowLeftOutlined,
  PlayCircleOutlined,
  RobotOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons'
import { interviewApi } from '../../api/interviews'
import { aiApi } from '../../api/ai'
import type { UploadProps } from 'antd'

const { TextArea } = Input

export default function InterviewDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [interview, setInterview] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState<any>(null)
  const [ratingLoading, setRatingLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)

  useEffect(() => {
    if (id) {
      loadData()
    }
  }, [id])

  const loadData = async () => {
    try {
      const res = await interviewApi.get(id!)
      setInterview(res.data)

      // 获取 AI 评级
      try {
        const ratingRes = await aiApi.getRating(id!)
        setRating(ratingRes.data)
      } catch (e) {
        // 没有评级
      }
    } catch (error) {
      message.error('加载数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateRating = async () => {
    setRatingLoading(true)
    try {
      const res = await aiApi.rateInterview(id!)
      setRating(res.data)
      message.success('AI 评级生成成功')
    } catch (error) {
      message.error('生成失败')
    } finally {
      setRatingLoading(false)
    }
  }

  const handleConfirmRating = async (humanScore: number, feedback: string) => {
    try {
      await aiApi.confirmRating(rating.id, {
        human_confirmed: true,
        human_score: humanScore,
        human_feedback: feedback,
      })
      message.success('确认成功')
      loadData()
      setModalVisible(false)
    } catch (error) {
      message.error('确认失败')
    }
  }

  const uploadProps: UploadProps = {
    name: 'file',
    action: `/api/v1/interviews/${id}/upload-audio`,
    onSuccess: () => {
      message.success('上传成功')
      loadData()
    },
    onError: () => {
      message.error('上传失败')
    },
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      <Breadcrumb
        className="mb-4"
        items={[
          { title: <a onClick={() => navigate('/interviews')}>面试管理</a> },
          { title: '面试详情' },
        ]}
      />

      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/interviews')} className="mb-4">
        返回
      </Button>

      {interview && (
        <>
          <Card title="面试信息" className="mb-6" bordered={false}>
            <Descriptions column={2}>
              <Descriptions.Item label="面试官">{interview.interviewer_name || '-'}</Descriptions.Item>
              <Descriptions.Item label="面试轮次">
                <Tag>
                  {interview.interview_round === 'first'
                    ? '初试'
                    : interview.interview_round === 'second'
                      ? '复试'
                      : '终面'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="面试日期">
                {interview.interview_date
                  ? new Date(interview.interview_date).toLocaleString()
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={interview.status === 'completed' ? 'green' : 'blue'}>
                  {interview.status === 'completed' ? '已完成' : '待面试'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="会议链接">
                {interview.meeting_url ? (
                  <a href={interview.meeting_url} target="_blank" rel="noopener noreferrer">
                    加入会议
                  </a>
                ) : (
                  '-'
                )}
              </Descriptions.Item>
              <Descriptions.Item label="面试时长">
                {interview.duration_minutes ? `${interview.duration_minutes} 分钟` : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="面试备注" span={2}>
                {interview.notes || '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="面试材料" className="mb-6" bordered={false}>
            <Space direction="vertical" className="w-full">
              <div>
                <span className="font-medium mr-2">录音文件：</span>
                {interview.audio_file_url ? (
                  <a href={interview.audio_file_url} target="_blank" rel="noopener noreferrer">
                    <Button icon={<PlayCircleOutlined />}>播放录音</Button>
                  </a>
                ) : (
                  <Upload {...uploadProps}>
                    <Button icon={<Upload.Dragger />}>上传录音</Button>
                  </Upload>
                )}
              </div>

              <div>
                <span className="font-medium mr-2">面试记录：</span>
                <TextArea
                  rows={6}
                  placeholder="请输入或粘贴面试文字记录"
                  value={interview.transcript || ''}
                  onChange={(e) => {
                    setInterview({ ...interview, transcript: e.target.value })
                  }}
                  onBlur={async () => {
                    await interviewApi.update(id!, { transcript: interview.transcript })
                  }}
                />
              </div>
            </Space>
          </Card>

          <Card
            title={
              <Space>
                <RobotOutlined />
                <span>AI 面试评级</span>
              </Space>
            }
            bordered={false}
            extra={
              !rating && (
                <Button
                  type="primary"
                  icon={<RobotOutlined />}
                  onClick={handleGenerateRating}
                  loading={ratingLoading}
                >
                  生成 AI 评级
                </Button>
              )
            }
          >
            {rating ? (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-xl font-bold">
                    综合得分：{rating.overall_score?.toFixed(1) || '-'}
                  </div>
                  {rating.human_confirmed ? (
                    <Tag icon={<CheckCircleOutlined />} color="green">
                      已人工确认
                    </Tag>
                  ) : (
                    <Button onClick={() => setModalVisible(true)}>人工确认</Button>
                  )}
                </div>

                <Divider />

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <div className="font-medium mb-2">技术能力</div>
                    <Rate disabled value={rating.technical_score || 0} />
                    <div className="text-gray-500 text-sm mt-1">
                      {rating.technical_evidence?.map((e: string, i: number) => (
                        <div key={i}>• {e}</div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-medium mb-2">沟通表达</div>
                    <Rate disabled value={rating.communication_score || 0} />
                    <div className="text-gray-500 text-sm mt-1">
                      {rating.communication_evidence?.map((e: string, i: number) => (
                        <div key={i}>• {e}</div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-medium mb-2">问题解决</div>
                    <Rate disabled value={rating.problem_solving_score || 0} />
                    <div className="text-gray-500 text-sm mt-1">
                      {rating.problem_solving_evidence?.map((e: string, i: number) => (
                        <div key={i}>• {e}</div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-medium mb-2">文化匹配</div>
                    <Rate disabled value={rating.culture_fit_score || 0} />
                    <div className="text-gray-500 text-sm mt-1">
                      {rating.culture_fit_evidence?.map((e: string, i: number) => (
                        <div key={i}>• {e}</div>
                      ))}
                    </div>
                  </div>
                </div>

                <Divider />

                <div className="mb-4">
                  <div className="font-medium mb-2 text-green-600">优势</div>
                  <ul className="list-disc pl-5 text-gray-700">
                    {rating.strengths?.map((s: string, i: number) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="mb-4">
                  <div className="font-medium mb-2 text-orange-600">不足</div>
                  <ul className="list-disc pl-5 text-gray-700">
                    {rating.weaknesses?.map((w: string, i: number) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>

                {rating.risks?.length > 0 && (
                  <div className="mb-4">
                    <div className="font-medium mb-2 text-red-600">风险点</div>
                    <ul className="list-disc pl-5 text-gray-700">
                      {rating.risks?.map((r: string, i: number) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <Divider />

                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="font-medium text-blue-800 mb-2">推荐意见</div>
                  <Tag color={rating.recommendation?.includes('推荐') ? 'green' : 'orange'}>
                    {rating.recommendation}
                  </Tag>
                  <div className="text-gray-600 mt-2">{rating.recommendation_reason}</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <RobotOutlined className="text-4xl mb-4" />
                <div>暂无 AI 评级</div>
                <div className="text-sm mt-1">点击上方按钮生成 AI 评级</div>
              </div>
            )}
          </Card>
        </>
      )}

      <Modal
        title="人工确认评级"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <div className="py-4">
          <div className="mb-4">
            <span className="font-medium mr-2">最终评分：</span>
            <Rate />
          </div>
          <TextArea rows={4} placeholder="请输入人工反馈" />
          <Button type="primary" block className="mt-4">
            确认
          </Button>
        </div>
      </Modal>
    </div>
  )
}
