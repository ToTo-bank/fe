import { apiPost } from "@/services/api/client";

export interface SignUpRequest {
  name: string;
  phoneNumber: string;
  email: string;
  password: string;
}

export interface SignUpResponse {
  success: boolean;
  message: string;
  data: {
    userId: string;
    email: string;
    name: string;
    phoneNumber: string;
    createdAt: string | null;
  };
}

export async function signUp(payload: SignUpRequest): Promise<SignUpResponse> {
  return apiPost<SignUpResponse, SignUpRequest>("/auth/signup", payload);
}
