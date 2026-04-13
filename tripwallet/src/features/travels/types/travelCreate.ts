export interface CountryResponse {
    name: string;
    currency: string;
}

export interface CreateTravelRequest {
    clubId: string;
    name: string;
    country: string;
    participantIds: string[];
    startDate: string; // ISO date string YYYY-MM-DD
    endDate: string; // ISO date string YYYY-MM-DD
}

export interface CreateTravelResponse {
    travelId: string;
}