import { apiGet } from "@/services/api/client";

export interface MeResponse {
  success: boolean;
  message: string;
  data: {
    userId?: string;
    email: string;
    name: string;
    phoneNumber: string;
  };
}

export async function getMe(): Promise<MeResponse> {
  // apiGet returns a Promise<ApiResponse<T>>
  // MeResponse is ApiResponse<UserData>
  // So we use MeResponse['data'] as the generic T
  return await apiGet<MeResponse['data']>("/auth/me");
}
