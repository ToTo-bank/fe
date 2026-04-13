export interface ActiveTravelResponse {
  travelId: string;
  name: string;
  country: string;
  startDate: string;
  endDate: string;
  travelStatus: string;
  isOngoing: boolean;
  dday: number;
  participantIds?: string[];
}
