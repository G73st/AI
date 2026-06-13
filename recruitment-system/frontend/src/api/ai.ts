import api from './index'

// AI 能力 API
export const aiApi = {
  rateInterview: (interviewId: string) =>
    api.post(`/ai/rate/${interviewId}`),

  getRating: (interviewId: string) =>
    api.get(`/ai/rating/${interviewId}`),

  confirmRating: (ratingId: string, data: any) =>
    api.put(`/ai/rating/${ratingId}/confirm`, data),

  matchCandidate: (candidateId: string, positionId: string) =>
    api.get(`/ai/match/${candidateId}/${positionId}`),
}
