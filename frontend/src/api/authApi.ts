import { apiClient } from './apiClient';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '../types/auth';

export async function loginRequest(payload: LoginRequest) {
  const { data } = await apiClient.post<AuthResponse>('/api/auth/login', payload);
  return data;
}

export async function registerRequest(payload: RegisterRequest) {
  const { data } = await apiClient.post<User>('/api/auth/register', payload);
  return data;
}
