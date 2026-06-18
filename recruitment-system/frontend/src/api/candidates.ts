import api from './index'

// 候选人 API
export const candidateApi = {
  list: (params?: { name?: string; phone?: string; education?: string }) =>
    api.get('/candidates', { params }),

  get: (id: string) =>
    api.get(`/candidates/${id}`),

  create: (data: any) =>
    api.post('/candidates', data),

  update: (id: string, data: any) =>
    api.put(`/candidates/${id}`, data),

  delete: (id: string) =>
    api.delete(`/candidates/${id}`),

  uploadResume: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/candidates/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
