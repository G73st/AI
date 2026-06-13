import api from './index'

// 申请管理 API
export const applicationApi = {
  list: (params?: { candidate_id?: string; position_id?: string; status?: string }) =>
    api.get('/applications', { params }),

  get: (id: string) =>
    api.get(`/applications/${id}`),

  create: (data: any) =>
    api.post('/applications', data),

  update: (id: string, data: any) =>
    api.put(`/applications/${id}`, data),
}
