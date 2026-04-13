import { apiGet, apiPost, apiDelete } from '@/services/api/client'
import { TravelHistoryResponse } from '../types'
import { CreateTravelRequest, CreateTravelResponse, CountryResponse } from '../types/travelCreate'
import { ActiveTravelResponse } from '../types/travel'

export const travelApi = {
  // 여행 생성
  createTravel: async (data: CreateTravelRequest): Promise<CreateTravelResponse> => {
    return apiPost<CreateTravelResponse, CreateTravelRequest>('/business/travels', data)
  },

  //여행 가능 국가 조회
  getCountries: async (): Promise<CountryResponse[]> => {
    const res = await apiGet<CountryResponse[]>('/business/travels/countries');
    return res.data
  },

  // 현재 여행 조회
  getActiveTravel: async (clubId: string): Promise<ActiveTravelResponse | null> => {
    try {
      const res = await apiGet<ActiveTravelResponse>(`/business/travels/active?clubId=${clubId}`)
      return res.data
    } catch (error) {
      return null
    }
  },

  // 여행 삭제
  deleteTravel: async (travelId: string) => {
    return apiDelete(`/travels/${travelId}`)
  },

  // 지난 여행 기록 조회
  getTravelHistory: async (clubId: string): Promise<TravelHistoryResponse[]> => {
    // return Promise.resolve([
    //   {
    //     travelId: "travel-001",
    //     name: "유럽 배낭여행",
    //     startDate: "2024-12-31",
    //     endDate: "2025-01-15",
    //     country: "독일",
    //     currency: "EUR",
    //     adjustmentStatus: "COMPLETED",
    //   },
    //   {
    //     travelId: "travel-002",
    //     name: "일본 온천 여행",
    //     startDate: "2025-02-10",
    //     endDate: "2025-03-14",
    //     country: "일본",
    //     currency: "JPY",
    //     adjustmentStatus: "PENDING",
    //   },
    //   {
    //     travelId: "travel-003",
    //     name: "미국 뉴욕 여행",
    //     startDate: "2025-09-05",
    //     endDate: "2025-09-12",
    //     country: "미국",
    //     currency: "USD",
    //     adjustmentStatus: "COMPLETED",
    //   },
    //   {
    //     travelId: "travel-004",
    //     name: "스위스 알프스 트레킹",
    //     startDate: "2023-06-20",
    //     endDate: "2023-06-30",
    //     country: "스위스",
    //     currency: "CHF",
    //     adjustmentStatus: "CANCELLED",
    //   },
    // ])
    const res = await apiGet<TravelHistoryResponse[]>(`/business/travels/history?clubId=${clubId}`)
    return res.data;
  },
}
