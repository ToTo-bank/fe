import { apiPost } from "@/services/api/client";

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  message: string
  data: {
    accessToken: string
    tokenType: 'Bearer'
    expiresIn: number
  }
}

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  return apiPost<LoginResponse, LoginRequest>("/auth/login", payload)
}
