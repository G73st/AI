import api from './index'

// 项目管理 API
export const projectApi = {
  list: (params?: { status?: string }) =>
    api.get('/projects', { params }),

  get: (id: string) =>
    api.get(`/projects/${id}`),

  create: (data: any) =>
    api.post('/projects', data),

  update: (id: string, data: any) =>
    api.put(`/projects/${id}`, data),

  delete: (id: string) =>
    api.delete(`/projects/${id}`),
}
