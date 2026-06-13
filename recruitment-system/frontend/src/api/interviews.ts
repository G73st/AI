import api from './index'

// 面试管理 API
export const interviewApi = {
  list: (params?: { application_id?: string; status?: string }) =>
    api.get('/interviews', { params }),

  get: (id: string) =>
    api.get(`/interviews/${id}`),

  create: (data: any) =>
    api.post('/interviews', data),

  update: (id: string, data: any) =>
    api.put(`/interviews/${id}`, data),

  uploadAudio: (id: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post(`/interviews/${id}/upload-audio`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
