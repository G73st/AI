import api from './index'

// 岗位管理 API
export const positionApi = {
  list: (params?: { project_id?: string; status?: string }) =>
    api.get('/positions', { params }),

  get: (id: string) =>
    api.get(`/positions/${id}`),

  create: (data: any) =>
    api.post('/positions', data),

  update: (id: string, data: any) =>
    api.put(`/positions/${id}`, data),

  delete: (id: string) =>
    api.delete(`/positions/${id}`),

  getCandidates: (id: string) =>
    api.get(`/positions/${id}/candidates`),
}
